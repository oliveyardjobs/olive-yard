"""Olive Yard daily update. Reads the job sources, updates our own first-seen
record, and writes the page's data files. Standard library only.

  python engine/update.py --history history.json.gz --out site/data [--first-run]

If a main source fails or far fewer jobs come back than last time, it stops with
an error and writes nothing, so yesterday's page and record stay as they were.
"""
import argparse, collections, gzip, hashlib, html, json, os, re, shutil, sys, time
import urllib.error, urllib.parse, urllib.request
from datetime import datetime, timezone

DAY = 86400
MAX_AGE = 35          # days a listing stays on the page
PLACES = 1000         # most jobs on the page whose age we can't confirm, from all sources together
SPARE = 500           # jobs waiting: one takes the place of a job that people mark as old
REPOST_GAP = 3        # a new listing id counts as a repost after this many days
START = 20813         # Dec 26, 2026, the first day of our record
FORGET = 90           # drop a record this many days after we last saw the job
CHUNK = 8000          # jobs per data file
MAX_IDS = 40
UA = 'OliveYardJobs/1.0 (+https://oliveyardjobs.com)'
HOSTS = {'H': 'himalayas.app', 'J': 'jobicy.com', 'R': 'remoteok.com'}
NAMES = {'H': 'Himalayas', 'J': 'Jobicy', 'R': 'Remote OK', 'C': 'Sent by companies'}

EUR = 'AL AD AT BY BE BA BG HR CY CZ DK EE FO FI FR DE GI GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO SM RS SK SI ES SE CH UA GB'.split()
MEA = 'DZ AO BH BJ BW BF BI CM CV CF TD KM CD CG CI DJ EG GQ ER SZ ET GA GM GH GN GW IR IQ IL JO KE KW LB LS LR LY MG MW ML MR MU MA MZ NA NE NG OM PS QA RW SA SN SC SL SO ZA SS SD SY TZ TG TN TR UG AE YE ZM ZW'.split()
AFR = [c for c in MEA if c not in 'BH IR IQ IL JO KW LB OM PS QA SA SY TR AE YE'.split()]
LAT = 'AR BO BR CL CO CR CU DO EC SV GT HN MX NI PA PY PE PR UY VE'.split()
APA = 'AF AU BD BT BN KH CN FJ HK IN ID JP KZ KG LA MO MY MV MN MM NP NZ PK PG PH SG KR LK TW TJ TH TL TM UZ VN'.split()
ZONES = {'usa': ['US'], 'us': ['US'], 'united states': ['US'], 'uk': ['GB'], 'europe': EUR,
         'emea': EUR + MEA, 'africa': AFR, 'middle east': [c for c in MEA if c not in AFR],
         'latam': LAT, 'latin america': LAT, 'south america': 'AR BO BR CL CO EC GY PY PE SR UY VE'.split(),
         'apac': APA, 'asia': [c for c in APA if c not in ('AU', 'NZ', 'FJ', 'PG')], 'north america': ['US', 'CA', 'MX']}
WORLD = {'anywhere', 'worldwide', 'global'}


class Stop(Exception):
    pass


def fetch(url, key=None, tries=8):
    for n in range(tries):
        h = {'User-Agent': UA, 'Accept': 'application/json'}
        if key:
            h['Authorization'] = 'Bearer ' + key
        wait = min(120, 5 * 2 ** n)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=60) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404):
                raise Stop(f'{urllib.parse.urlsplit(url).netloc} answered {e.code}')
            if e.code == 429 and (e.headers.get('Retry-After') or '').isdigit():
                wait = int(e.headers['Retry-After']) + 1
                if wait > 1800:
                    raise Stop('daily request limit reached')
        except (OSError, ValueError):
            pass
        time.sleep(wait)
    raise Stop(f'no answer from {urllib.parse.urlsplit(url).netloc} after {tries} tries')


def text(h):
    h = re.sub(r'<(br|/p|/li|/h\d|/div)[^>]*>', '. ', h or '', flags=re.I)
    return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', h))).strip()


def english(b):
    return len(re.findall(r'\b(the|and|you|with|our)\b', b, re.I)) > 25


NO = re.compile(r"\b(no|not|never|without|don'?t|doesn'?t|won'?t|will not|free of|waive[ds]?|scams?|scammers?|fraud\w*|beware|legitimate|reimburse\w*|cover(s|ed)?|we pay|paid by (us|the company))\b|n’t", re.I)
FEE = re.compile(r'\b(pay|payment of|requires?|submit|deposit|purchase)\b[^.]{0,40}\b(training|registration|application|starter kit|onboarding|enrol?lment) (fee|deposit)\b|\bnon-?refundable (training|registration|application|starter kit|onboarding|enrol?lment)? ?(fee|deposit)\b', re.I)
CHAT = re.compile(r'\b(apply|contact|message|interviews?|reach)\b[^.]{0,60}\b(only|exclusively)\b[^.]{0,20}\b(whatsapp)\b|\b(whatsapp) only\b', re.I)
VIDEO = re.compile(r'\b(record|submit|send|include|attach|upload|provide)\b[^.]{0,50}\b(video introduction|intro(ductory)? video|loom( video)?|video cover letter|short video|video resume|video of yourself)\b', re.I)


# A video that is only one of several choices, or only asked of some people later, gets no note.
CHOICE = re.compile(r"\b(audio|voice|call recording) or\b|\bor (a |an )?(links? to|call recording|loom|audio|voice)\b|\b(selected|qualified|shortlisted) candidates\b|\bshortlisted\b|\bcandidates who meet\b|\bmay be (contacted|asked)\b|\[", re.I)
# Sentences that come close to the fee and WhatsApp rules but get no note. Kept for our own review, without company names.
NEAR = re.compile(r"\b(training|registration|application|starter kit|onboarding|enrol?lment|processing|visa) (fees?|deposit)\b|\b(apply|applications?|contact|message|cv|resume|recruiter)\b[^.]{0,80}\b(whatsapp|telegram)\b|\b(whatsapp|telegram)\b[^.]{0,80}\b(apply|applications?|cv|resume|recruiter)\b", re.I)
# Wording about the applicant's own costs. Only for our own review, never a note.
COSTS = re.compile(r"\b(you|candidates?|applicants?|contractors?)\b[^.]{0,40}\b(pay|cover|purchase|buy|responsible for|at your own (cost|expense))\b[^.]{0,50}\b(background checks?|equipment|laptop|software|certifications?|training|starter kit|visa|licen[cs]es?|registration|uniform)\b|\b(security|refundable) deposit\b", re.I)
FEE2 = re.compile(r'(?:[$€£]\s?\d[\d,.]*|\b\d[\d,.]* ?(?:dollars|euros|usd|eur|pounds))[^.]{0,20}\b(training|registration|application|starter kit|onboarding|enrol?lment|background check) (fee|deposit)\b|\b(training|registration|application|starter kit|onboarding|enrol?lment|background check) (fee|deposit) of [^.]{0,6}\d', re.I)
OTHERS = re.compile(r'\b(customers?|clients?|tenants?|residents?|students?|patients?|users?|community|players|leads|members|properties|collect\w*|commission|scholarship)\b', re.I)
DEPOSIT = re.compile(r'(?:[$€£]\s?\d[\d,.]*|\b\d[\d,.]* ?(?:dollars|euros|usd|eur|pounds))\s+(refundable|non-?refundable|security) deposit\b', re.I)
RENT = re.compile(r'\b(tenants?|residents?|rent\w*|leas\w*|move-(in|out)|bookings?|customers?|clients?|properties|property|guests?|collect\w*)\b', re.I)
HIRING = re.compile(r'\b(recruit\w*|hiring|applicants?|candidates?|applications?|apply|interviews?|resume|cv)\b', re.I)
TG_ONLY = re.compile(r'\b(apply|contact\w*|communicat\w*|message|interviews?|reach)\b[^.]{0,60}\b(only|exclusively|solely)\b[^.]{0,30}\btelegram\b|\btelegram only\b', re.I)
TG_MAIN = re.compile(r'\b(primarily|mainly|mostly)\b[^.]{0,40}\btelegram\b', re.I)
MONTHS = 'january february march april may june july august september october november december'.split()
MON = r'(?P<m>jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?'
DATE = re.compile(rf'\b(?:{MON} (?P<d>\d{{1,2}})(?:st|nd|rd|th)?|(?P<d2>\d{{1,2}})(?:st|nd|rd|th)?(?: of)? {MON.replace("<m>", "<m2>")})\b(?:,? (?P<y>20\d\d)\b)?', re.I)
UNTIL = re.compile(r'\b(apply|applications?|cv|resume|deadline to apply|application deadline)\b[^.]{0,120}\b(by|before|until|no later than|deadline( is)?:?|clos(es?|ing)( date)?( on| is)?:?|due)\s+(the |end of |midnight |(mon|tues|wednes|thurs|fri|satur|sun)day,? )*$|\b(application deadline|deadline to apply|deadline for applications|closing date( for applications)?|apply by|apply before)( is)?:?\s*(the |(mon|tues|wednes|thurs|fri|satur|sun)day,? )*$', re.I)
SOFT = re.compile(r'\b(priority|preference|prioriti[sz]ed?|review(ed|ing)?|rolling|after|extended|start(s|ing)?|cohort|semester|benefits?|enrol\w*|taxe?s?|clients?|customers?|students?|grants?|visa|or until|until filled|graduat\w*|not before|anticipated|at least|may (change|be extended)|subject to change|intended|expected|initial|consideration)\b', re.I)


def deadline(s, now):
    """A date to apply by that the listing itself gives and that has passed: 'D20260815', or 'd0815' when it gives no year."""
    ds = list(DATE.finditer(s))
    if len(ds) != 1 or not UNTIL.search(s[:ds[0].start()]) or SOFT.search(s):
        return None
    m = ds[0]
    mon = [i for i, x in enumerate(MONTHS, 1) if x.startswith((m['m'] or m['m2']).lower()[:3])][0]
    today, day = datetime.fromtimestamp(now, timezone.utc).date(), int(m['d'] or m['d2'])
    try:
        if m['y']:
            when = today.replace(year=int(m['y']), month=mon, day=day)
            return f'D{when:%Y%m%d}' if when < today else None
        when = today.replace(day=1, month=mon).replace(day=day)
        if when >= today: when = when.replace(year=when.year - 1)
    except ValueError:
        return None
    # No year given: a date more than half a year back is more likely the next one, so no note.
    return f'd{when:%m%d}' if 0 < (today - when).days <= 180 else None


near = collections.Counter()


def notes(b, now=None):
    """Facts found in the whole listing text, each with the sentence that proves it."""
    out, now = [], now or time.time()
    every = re.split(r'(?<=[.!?])\s+', b)
    for s in every:
        if len(s) > 600:
            continue
        if (FEE.search(s) or FEE2.search(s)) and not NO.search(s) and not OTHERS.search(s): out.append(('F', s))
        if DEPOSIT.search(s) and not NO.search(s) and not RENT.search(s): out.append(('P', s))
        if CHAT.search(s) and not NO.search(s): out.append(('W', s))
        if 'elegram' in s and not NO.search(s) and not OTHERS.search(s):
            if TG_ONLY.search(s): out.append(('U', s))
            elif TG_MAIN.search(s) and HIRING.search(s): out.append(('T', s))
        d = deadline(s, now)
        if d: out.append((d, s))
        if VIDEO.search(s) and not CHOICE.search(s) and re.search(r'\b(apply|applying|application|candidates?|cv|resume|shortlist\w*|cover letter)\b', s, re.I) and not re.search(r"\b(optional|rather|instead|or an?|alternatively|not required|if you('d)? (like|want)|bonus|nice to have|customers?|clients?|students?|social media)\b", s, re.I): out.append(('V', s))
    if not any(k in 'FPWTU' for k, _ in out):
        for s in every:
            m = NEAR.search(s) or COSTS.search(s)
            if m: near[(s if len(s) <= 600 else s[max(0, m.start() - 150):m.end() + 150])[:300]] += 1
    seen = {}
    for k, s in out:
        seen.setdefault(k, s[:400])
    return seen


def money(j):
    v = []
    for x in (j.get('minSalary'), j.get('maxSalary')):
        try:
            x = float(x or 0)
        except (TypeError, ValueError):
            continue
        s = f'{x:,.2f}'.rstrip('0').rstrip('.') if x < 1000 else f'{x:,.0f}'
        if x > 0 and s not in v:
            v.append(s)
    if not v or not j.get('currency'):
        return ''
    p = {'annual': 'a year', 'hourly': 'an hour', 'monthly': 'a month', 'fortnightly': 'every two weeks', 'weekly': 'a week', 'daily': 'a day'}.get(j.get('salaryPeriod'), '')
    return f"{j['currency']} {' to '.join(v)} {p}".strip()


def job(src, jid, title, company, when, url, places, etype, pay, body, expires=0):
    """places: [(code, name)], or [] for worldwide, or (label, [codes]) for a region."""
    title, company = text(title), text(company)
    if not title or not company or not english(body):
        return None
    u = urllib.parse.urlsplit(url.strip())
    host = u.netloc.lower().removeprefix('www.')
    if u.scheme != 'https' or host != HOSTS[src]:
        return None
    if isinstance(places, tuple):
        label, codes = places
    else:
        codes = sorted({c for c, _ in places})
        label = 'Worldwide' if not codes else ', '.join(sorted(n for _, n in places)) if len(codes) < 4 else f'{len(codes)} countries'
    return dict(s=src, id=str(jid), t=title[:160], c=company[:90], d=int(when), u=urllib.parse.urlunsplit(u._replace(netloc=host)),
                w=label, z=codes, e=etype, p=pay, x=int(expires or 0), n=notes(body))


def himalayas(key, codes, limit=None, pace=1.02):
    cur, n, total = None, 0, None
    while True:
        t = time.time()
        d = fetch('https://himalayas.app/jobs/api?limit=20' + (f'&cursor={urllib.parse.quote(cur)}' if cur else ''), key)
        total = total or d.get('totalCount')
        for j in d['jobs']:
            pl = []
            for l in j.get('locationRestrictions') or []:
                if isinstance(l, dict):
                    codes[l['name'].lower()] = l['alpha2']; pl.append((l['alpha2'], l['name']))
                else:
                    pl.append((codes.get(l.lower()), l))
            if any(c is None for c, _ in pl):
                raise Stop('Himalayas sent a country name we do not know: ' + str([x for c, x in pl if not c]))
            yield job('H', j['guid'], j['title'], j['companyName'], j['pubDate'], j['applicationLink'], pl, j.get('employmentType') or '', money(j), text(j['description']), j.get('expiryDate'))
        n += 1
        cur = d.get('nextCursor')
        if n % 500 == 0:
            print(f'  Himalayas: {n * 20:,} of {total:,}', flush=True)
        if not cur or (limit and n >= limit):
            break
        time.sleep(max(0, pace - (time.time() - t)))
    if not limit and total and n * 20 < total * .9:
        raise Stop(f'Himalayas ended early: {n * 20:,} of {total:,}')


def region(s, codes):
    z, world = [], False
    s = re.sub(r'\s+', ' ', s.replace(' Only', '')).strip()
    for p in re.split(r',| or | and |/', s):
        p = p.strip().lower()
        if p in WORLD: world = True
        elif p in ZONES: z += ZONES[p]
        elif p in codes: z.append(codes[p])
        elif p: return None          # unknown place: leave the job out, never guess
    return [] if world else (s, sorted(set(z))) if z else None


def jobicy(codes):
    cur, old = None, time.time() - (MAX_AGE + 1) * DAY
    for _ in range(100):
        d = fetch('https://jobicy.com/api/jobs?count=100' + (f'&cursor={urllib.parse.quote(cur)}' if cur else ''))
        for j in d['jobs']:
            w, r = datetime.fromisoformat(j['pubDate']).timestamp(), region(j['jobGeo'], codes)
            if r is not None and w > old:
                yield job('J', j['id'], j['jobTitle'], j['companyName'], w, j['url'], r, ', '.join(j['jobType']).replace('-Time', ' Time'), '', text(j['jobDescription']), datetime.fromisoformat(j['expiryDate']).timestamp() if j.get('expiryDate') else 0)
        cur = d.get('nextCursor')
        if not cur or not d.get('hasMore'): break
        time.sleep(1.2)


def remoteok(codes):
    for j in fetch('https://remoteok.com/api')[1:]:
        r = region(j.get('location') or '', codes)
        if r is not None:
            yield job('R', j['id'], j['position'], j['company'], int(j['epoch']), j['url'], r, '', '', text(j['description']))


def company(codes, file=os.path.join(os.path.dirname(__file__), 'company_jobs.json')):
    """Jobs that companies sent us, added by hand after we checked who sent them.
    {id, title, company, published: YYYY-MM-DD, places: [country names, or empty for worldwide], type, pay, apply: https link or email, text,
    confirmed: YYYY-MM-DD, only if the company told us it is still open: 35 more days, once}"""
    with open(file, encoding='utf-8') as f: rows = json.load(f)
    for x in rows:
        try:
            a, body = x['apply'].strip(), text(x['text'])
            mail = re.fullmatch(r'[\w.+-]+@[\w-]+(\.[\w-]+)+', a)
            if not mail and urllib.parse.urlsplit(a).scheme != 'https': raise ValueError('the way to apply must be an https link or an email')
            if not english(body): raise ValueError('the text must be in English')
            pl = sorted({(codes[p.lower()], p) for p in x['places']})
            day = lambda v: int(datetime.fromisoformat(v).replace(tzinfo=timezone.utc).timestamp())
            f = day(x['published']); d = max(f, day(x['confirmed'])) if x.get('confirmed') else f
            yield dict(s='C', id=re.sub(r'[^a-z0-9-]', '', x['id'].lower()), t=text(x['title'])[:160], c=text(x['company'])[:90], d=d, f=f,
                       u='mailto:' + a if mail else a, w='Worldwide' if not pl else ', '.join(sorted(n for _, n in pl)) if len(pl) < 4 else f'{len(pl)} countries', z=sorted(c for c, _ in pl),
                       e=x.get('type', ''), p=x.get('pay', ''), x=0, n=notes(body), b=x['text'].strip()[:6000] if mail else '')
        except (KeyError, ValueError) as e:
            print(f"::warning::A company job was left out ({x.get('id')}): {e}")


def norm(x):
    return ' '.join(re.findall(r'\w+', re.sub(r'\b(inc|llc|ltd|gmbh)\b\.?', '', x.lower())))


def digest(x, n=14):
    return hashlib.sha256(x.encode()).hexdigest()[:n]


def record(jobs, H, now, first_run):
    """Update our own record. Entry: [first day, last seen, exact?, reposts, last repost day, {source: [last new id day, [ids]]}]"""
    today, K = int(now // DAY), H['keys']
    H.setdefault('start', today if first_run else START)
    groups = collections.defaultdict(list)
    for j in jobs:
        groups[digest(norm(j['c']) + '|' + norm(j['t']) + '|' + ','.join(j['z']))].append(j)
    for k, g in groups.items():
        # A Himalayas date is its last update, so it only proves "at least this old".
        first = min(int(j['d'] // DAY) for j in g)
        e = K.get(k)
        if e is None:
            exact = int(not first_run or any(j['s'] != 'H' for j in g))
            e = K[k] = [min(first, today), today, exact, 0, 0, {}]
        e[0], e[1] = min(e[0], first), today
        for s in {j['s'] for j in g}:
            ids = sorted({digest(j['id'], 8) for j in g if j['s'] == s})
            m = e[5].get(s)
            if m is None:
                e[5][s] = [today, ids[:MAX_IDS]]
                continue
            new = [i for i in ids if i not in m[1]]
            if new and len(m[1]) < MAX_IDS:
                if today - m[0] >= REPOST_GAP:
                    e[3] += 1; e[4] = today
                m[0] = today; m[1] = (m[1] + new)[:MAX_IDS]
    H['keys'] = {k: e for k, e in K.items() if today - e[1] <= FORGET}
    H['day'], H['runs'] = today, H.get('runs', 0) + 1
    return groups


def dated(e):
    """Does a source give the posting date? Himalayas only gives the last update."""
    return 'H' not in e[5]


def appeared(e, start):
    """A Himalayas job we saw appear after our first day. It is new to us, but it can still be an old job that came back."""
    return bool(e[2] and e[0] >= start)


def build(groups, H, now):
    """One row per job. Fourth value: 1 = exact date, 0 = "or earlier", 2 = age not confirmed (then the last value is its place). Returns {country code or 'WW': [rows, newest first]} and the evidence for every note."""
    today, out, seen, evidence = int(now // DAY), collections.defaultdict(list), collections.defaultdict(set), []
    order = {'C': -1, 'H': 0, 'J': 1, 'R': 2}
    cards, maybe, new, older, had = [], {}, [], [], set(H.get('pool', []))
    for k, g in groups.items():
        first, _, exact, reposts, last, _ = H['keys'][k]
        g = [j for j in g if not j['x'] or j['x'] > now]
        own = [j for j in g if j['s'] == 'C']
        if own: own = [max(own, key=lambda j: j['d'])]; first, exact, reposts = int(own[0]['d'] // DAY), 1, 0      # the company gave us the date
        if own and today - own[0]['f'] // DAY > 2 * MAX_AGE: continue
        if not g or not (today - first <= MAX_AGE or (reposts and today - last <= MAX_AGE)):
            continue
        j = min(g, key=lambda j: (order[j['s']], -j['d']))
        found = {}
        for x in g: found.update(x['n'])
        unsure = not own and not reposts and not dated(H['keys'][k])
        row = [j['t'], j['c'], last if reposts else first, 2 if unsure else exact, j['w'], j['u'] if own else j['u'].split('/', 3)[3], j['e'], j['p'], j['s'], j['x'] // DAY, reposts, first, ''.join(sorted(found))]
        if own: row[11] = int(j['f'] // DAY); row += [j['id'], j['b']]
        if not unsure:
            cards.append((j, row, found))
            continue
        maybe[k] = (j, row, found)
        if k in had: continue
        if appeared(H['keys'][k], H['start']): new.append(k)
        elif not found and j['p'] and today - max(int(x['d'] // DAY) for x in g) <= 7: older.append(k)
    # Jobs whose age we can't confirm keep their place until they leave. Then others take the empty places.
    pool = [k for k in H.get('pool', []) if k in maybe]
    order = lambda k: (-maybe[k][1][2], -maybe[k][0]['d'], maybe[k][1][1], maybe[k][1][0])
    stay, firm, late = len(pool), collections.Counter(), set(older)
    for k in sorted(new, key=order) + sorted(older, key=order):
        if len(pool) >= PLACES + SPARE: break
        if k in late:       # at most three from the same company
            firm[norm(maybe[k][1][1])] += 1
            if firm[norm(maybe[k][1][1])] > 3: continue
        pool.append(k)
    H['pool'] = pool
    if len(H['keys']) > 99: print(f'Age: {len(cards):,} with a date; age not confirmed: {min(len(pool), PLACES):,} places used, {max(0, len(pool) - PLACES):,} waiting ({stay:,} stayed, {len(pool) - stay:,} came in)')
    for n, k in enumerate(pool, 1): maybe[k][1].append(n); cards.append(maybe[k])
    for j, row, found in cards:
        for n, s in found.items(): evidence.append(dict(note=n, sentence=s, job=j['t'], company=j['c'], link=j['u'], day=today))
    cards.sort(key=lambda c: (c[1][3] == 2, -c[1][2], -c[0]['d'], c[1][1], c[1][0]))
    cards = [c[:2] for c in cards]
    out['pool'] = [[urllib.parse.urlsplit(maybe[k][0]['u']).netloc + urllib.parse.urlsplit(maybe[k][0]['u']).path for k in pool]]
    for world in (True, False):
        for j, row in cards:
            if (not j['z']) != world: continue
            same = norm(j['c']) + '|' + norm(j['t'])
            if same in seen['WW']: continue
            for c in j['z'] or ['WW']:
                if same not in seen[c]:
                    seen[c].add(same); out[c].append(row)
    return out, evidence


def write(out, folder, now, counts, trial=False):
    tmp = folder + '.new'
    shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
    idx = dict(updated=int(now), places={}, sources=counts, trial=bool(trial))
    with open(f'{tmp}/pool.json', 'w') as f: json.dump(out.pop('pool', [[]])[0], f, separators=(',', ':'))
    for c, rows in out.items():
        parts = [rows[i:i + CHUNK] for i in range(0, len(rows), CHUNK)]
        idx['places'][c] = [len(rows), len(parts)]
        for i, p in enumerate(parts):
            with open(f'{tmp}/{c}-{i}.json', 'w', encoding='utf-8') as f:
                json.dump(p, f, ensure_ascii=False, separators=(',', ':'))
    with open(f'{tmp}/index.json', 'w') as f:
        json.dump(idx, f, separators=(',', ':'))
    big = max(os.path.getsize(f'{tmp}/{f}') for f in os.listdir(tmp))
    if big > 20e6: raise Stop(f'a data file is too large: {big:,}')
    shutil.rmtree(folder, ignore_errors=True); os.replace(tmp, folder)


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--history', required=True); a.add_argument('--out', required=True)
    a.add_argument('--evidence', default='evidence.json'); a.add_argument('--first-run', action='store_true')
    a.add_argument('--trial-pages', type=int, help='read only this many Himalayas pages (testing)')
    a.add_argument('--all-notes', action='store_true', help='also print the notes of jobs that are not shown (testing)')
    o = a.parse_args()
    if os.path.exists(o.history):
        with gzip.open(o.history, 'rt') as f: H = json.load(f)
        first = False
    elif o.first_run:
        H, first = dict(keys={}, counts={}), True
    else:
        raise Stop('our record is missing. Not starting a new one by accident.')
    codes = json.load(open(os.path.join(os.path.dirname(__file__), 'countries.json')))
    now, jobs, counts = time.time(), [], {}
    for s, src in (('H', himalayas(os.environ.get('HIMALAYAS_KEY'), codes, o.trial_pages)), ('J', jobicy(codes)), ('R', remoteok(codes)), ('C', company(codes))):
        got = []
        try:
            for j in src:
                if j: got.append(j)
        except Stop as e:
            if s == 'H': raise
            print(f'::warning::{NAMES[s]} skipped today: {e}'); got = []
        jobs += got; counts[s] = len(got)
        print(f'{NAMES[s]}: {len(got):,} jobs', flush=True)
    was = H.get('counts', {}).get('H', 0)
    if counts['H'] < was * .6 and not o.trial_pages:
        raise Stop(f"only {counts['H']:,} Himalayas jobs, last time {was:,}")
    groups = record(jobs, H, now, first)
    if o.all_notes:
        for (n, x), c in collections.Counter((n, x) for j in jobs for n, x in j['n'].items() if n != 'V').most_common(300): print(f'ALL {n} x{c} | {x}')
    H['counts'] = counts
    out, ev = build(groups, H, now)
    write(out, o.out, now, counts, o.trial_pages)
    with gzip.open(o.history + '.tmp', 'wt') as f: json.dump(H, f, separators=(',', ':'))
    os.replace(o.history + '.tmp', o.history)
    json.dump(dict(notes=ev, near=near.most_common(400)), open(o.evidence, 'w'), ensure_ascii=False, indent=1)
    kinds = collections.Counter(re.sub(r'\d', '', x['note']).upper() for x in ev); print('Notes by kind:', dict(kinds))
    for (n, s), c in collections.Counter((x['note'], x['sentence']) for x in ev if x['note'] != 'V').most_common(300): print(f'NOTE {n} x{c} | {s}')
    for s, c in near.most_common(500): print(f'NEAR x{c} | {s}')
    print('Jobs by place:', {c: len(out.get(c, [])) + (len(out.get('WW', [])) if c != 'WW' else 0) for c in ('WW', 'US', 'GB', 'CA', 'FR', 'ES', 'DE', 'MX', 'IN', 'PH')})
    print(f"{len({r[5] for v in out.values() for r in v}):,} jobs on the page, {len(out)} places, {len(ev)} notes, record holds {len(H['keys']):,} jobs")


if __name__ == '__main__':
    try:
        main()
    except Stop as e:
        print(f'::error::Update stopped, nothing was changed: {e}'); sys.exit(1)
