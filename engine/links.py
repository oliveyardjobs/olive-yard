# By hand only: opens every outside link on our pages and looks for the facts we take from it. Changes nothing.
import re, glob, html, subprocess, urllib.request, collections, time, http.cookiejar
F = {  # part of the address: words that must still be there
 'job-emploi-eng': ['official (website|phone)|website', 'e-?mail address|web-based|gmail|hotmail', 'Financial agent[^A-Z]{0,20}[A-Z][a-z]+ [^.]{40,300}', '888-495-8501', 'police', 'reportcyberandfraud|Report Cybercrime'],
 'application-flows': ['48 hours', 'technical|software|tech\\b'],
 'articles/job-scams': ['scam.{0,20}review.{0,20}complaint', 'someone you trust|talk about', 'never (ask|have) you to pay|honest employers', 'gift card', 'bounce', 'revers|get your money back|money transfer', 'ReportFraud'],
 'jobs-and-employment-scams': ['website', 'phone number|contact details', 'instant|right away|urgent|quick|pressure', 'passport|identity', 'interview', 'ReportCyber|cyber.gov.au|police', 'bank|card|personal'],
 'fausses-offres': ['v[ée]rifi[^.]{0,120}SIRET|SIRET[^.]{0,80}(v[ée]rif|insee|existe)', 'adresse[^.]{0,60}(gmail|messagerie|gratuit|nom de domaine)', 'messagerie|adresse', 'preuves|conserve', 'banque', '805 805 817', 'internet-signalement|PHAROS'],
 'telegram-messenger': ['Telegram', 'interview'], 'job-offer-text': ['Ignore', 'WhatsApp', 'Telegram'],
 'fraud-tricks-and-scams': ['0300 123 2040', 'Report Fraud', 'outside|abroad|overseas|local police'], '263949': ['088'],
 'report-cybercrime-online': ['France', 'Spain'], 'dev.to': ['33 days|33-day|median'], 'data-usage': ['not[^.]{0,60}train', 'retain|as long as|only for|zero data'],
 'covering-letter': ['name', 'website', 'different|each (job|application)|new', 'example', 'copy', '3 to 5|200', 'faithfully', 'sincerely'],
 'cover-letters.aspx': ['Human Resources', 'title'], 'Chapter-5': ['(no more than|within|after) (one|a|1) week', 'follow.?up (on|with|after|to) (your |an? |the )?(application|resume|employer)|after (you )?(submit|apply|sending)', '(job|posting|application|position)[^.]{0,40}(closes|closing|closed|deadline)|(closing|deadline|closes)[^.]{0,40}(job|posting|application|position)'],
 'thank-you-notes': ['24 hours', 'name'], 'follow-up-after': ['forgot|wish'], 'yt.jobbank': ['two weeks', 'call|phone'],
 'interview-advice/interview-advice': ['website', 'questions', 'practi[sc]e', '5 to 10|10 minutes', 'internet'],
 'top-10-interview': ['typical day', '2 or 3|examples'], 'the-star-method': ['Situation', 'volunteer|home|work'],
 'cv-sections': ['Arial', '11', '2 (sides|pages)|two (sides|pages)', 'gap', 'references', 'date of birth|age', 'tables|text boxes', 'AI\\b', 'STAR', 'spelling'],
 'OBTT_ResumeBasics': ['picture|photo', 'header', 'CRM|acronym', 'Word', 'master|full list', 'age|marital', 'STAR|Situation'],
 'eeoc.gov': ['photograph'], 'solicitud-de-empleo': ['foto', 'reciente|formal|discrimina'], 'LFT.pdf': ['Queda prohibido a los patrones[^;]{0,300}aceptar trabajadores[^;]{0,300}'],
 'photo-de-cv': ['photo', 'communication|technique'], '21555': ['photo[^.]{0,200}(exceptionnel|discrimin|exig)'], 'bewerbungsunterlagen': ['(Bewerbungs)?foto[^.]{0,200}(Pflicht|üblich|professionell|notwendig|muss)'],
 'faq_tips_for_employers': ['photo|picture'], 'formatting.aspx': ['header', 'image|graphic|photo|picture'], 'write-your-resume-for-current': ['(most|many) employers[^.]{0,150}', 'AI\\b|ChatGPT|artificial', 'identical|similar|same|reject'],
 '3687133': ['Qu[eé]bec', '10 percentage'], 'docs.iza': ['10 percentage|percentage points', 'Qu[eé]bec', 'secretar'],
 '6e68f7e0': ['language', 'interview'], 'video-and-telephone': ['quiet', 'light', 'window|behind'], 'InterviewSkills': ['eye level', 'light'],
 'how-to-do-well-in-video': ['quiet|background', 'record|practi[sc]e'], 'answer/7166529': ['Anyone with the link', 'Viewer', 'Restricted'], 'answer/157177': ['Unlisted'],
 'share-outside-dropbox': ['link', 'without|don.t have'], 'available-loom': ['(up to )?25 videos[^.]{0,60}', '(up to )?(5|five)[ -]min[^.]{0,40}(per|video|screen|long)'], 'agents/pricing': ['100', '\\b5\\b'],
 'answer/40608': ['Replace current sheet', 'Import'], 'microsoft-365/excel': ['free'], 'cnil.fr': ['plainte|CNIL'], 'customer-dpa': ['transfer'],
}
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36 OliveYardLinkCheck'
D = collections.defaultdict(set)
for f in glob.glob('site/*.html'):
    for u in re.findall(r'href="(https?://[^"]+)"', open(f).read()): D[html.unescape(u)].add(f[5:-5])
import sys
for u in sorted(D):
    if len(sys.argv) > 1 and not re.search(sys.argv[1], u): continue
    try:
        o = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        r = o.open(urllib.request.Request(u, headers={'User-Agent': UA, 'Accept': 'text/html,application/pdf,*/*', 'Accept-Language': 'en,fr;q=0.8,es;q=0.7,de;q=0.6'}), timeout=60)
        b = r.read(); s = r.status; e = r.geturl()
    except Exception as x: print(f'\n## NOT READ {u} [{",".join(D[u])}] {x}'); continue
    if b[:4] == b'%PDF':
        open('/tmp/x.pdf', 'wb').write(b); t = subprocess.run(['pdftotext', '-layout', '/tmp/x.pdf', '-'], capture_output=True, text=True).stdout; title = 'PDF'
    else:
        t = b.decode('utf-8', 'replace'); title = ''.join(re.findall(r'<title[^>]*>(.*?)</title>', t, re.S)[:1]).strip()
        t = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style)\b.*?</\1>', ' ', t, flags=re.S)))
    t = re.sub(r'\s+', ' ', t)
    print(f'\n## {s} {u} [{",".join(D[u])}] {len(t)} letters | {html.unescape(title)[:90]}' + (f' | moved to {e}' if e.rstrip('/') != u.rstrip('/') else ''))
    if len(sys.argv) > 2:  # read the text around some words
        for m in list(re.finditer(sys.argv[2], t))[:4]: print('   >>', t[max(0, m.start()-150):m.end()+900])
        continue
    for k, W in F.items():
        if k in u:
            for w in W:
                m = re.search(w, t, 0 if 'Financial agent' in w else re.I); print('   ', 'ok     ' if m else 'MISSING', w[:30], '|', t[max(0, m.start()-160):m.end()+200] if m else '')
    time.sleep(1)
