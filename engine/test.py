"""Checks the page rules with made-up jobs and made-up days. Run: python engine/test.py"""
import copy
import update as U
D = U.DAY; T0 = 20000 * D + 3600
W = 'the and you with our ' * 8
def J(id, day, src='H', t='Office Assistant', z=(('FR', 'France'),), c='Acme', x=0, body='', pay=''):
    return U.job(src, id, t, c, T0 + day * D, f'https://{U.HOSTS[src]}/{id}', list(z), 'Full Time', pay, W + body, T0 + x * D if x else 0)
def run(H, day, jobs, first=False):
    g = U.record([j for j in jobs if j], H, T0 + day * D, first)
    o = U.build(g, H, T0 + day * D)[0]; o.pop('pool'); return o
new = lambda: dict(keys={}, counts={})
ok = lambda c, m: print(('ok    ' if c else 'FAILED ') + m) or c or bad.append(m)
bad = []

H = new(); ok('FR' not in run(H, 0, [J('a', 0)], True), 'first day: a Himalayas job without pay is not shown')
r = run(H, 1, [J('a', 1), J('b', 1, t='Bookkeeper')])['FR']
ok([(x[0], x[2], x[3]) for x in r] == [('Bookkeeper', 20001, 2)], 'later days: the job we saw appear is new on our page, age not confirmed')
ok('FR' not in run(H, 20, [J('a', 20)]), 'updating an old listing does not bring it in')
ok(len(run(H, 36, [J('b', 36, t='Bookkeeper')])['FR']) == 1, 'day 35: still shown')
ok('FR' not in run(H, 37, [J('b', 37, t='Bookkeeper')]), 'day 36: gone, even if its date was refreshed')
r = run(H, 38, [J('z', 38)])['FR'][0]
ok(r[10] == 1 and r[11] == 20000 and r[2] == 20038 and r[3] == 0, 'reposted under a new id: shown, labeled, original first-seen date kept')
r = run(H, 39, [J('z', 39)])['FR'][0]
ok(r[10] == 1, 'the same repost is counted once')
ok('FR' not in run(H, 74, [J('z', 74)]), 'a repost also leaves after 35 days')
H = new(); r = run(H, 0, [J('q', -5, 'J')], True)['FR'][0]; ok(r[3] == 1 and r[2] == 19995, 'Jobicy and Remote OK give the posting date: shown from the first day')
ok('FR' not in run(new(), 0, [J('a', -1), J('q', 0, 'J')], True), 'a job already on Himalayas on our first day is not shown because another site has it')
H = new(); run(H, 0, [], True); ok('FR' not in run(H, 1, [J('a', -3)]), 'a job we missed on the first day does not come in as new')
ok('FR' not in run(dict(keys={}, counts={}, start=U.START), 0, [J('a', 0)]), 'our real record keeps its real first day')
H = new(); run(H, 0, [], True); run(H, 1, [J('a', 1)]); r = run(H, 5, [J('a', 1), J('q', 5, 'J')])['FR']
ok(len(r) == 1 and r[0][10] == 0, 'the same job on a second site: one row, not a repost')
H = new(); run(H, 0, [], True); r = run(H, 0, [J('a', 0), J('b', 0), J('c', 0, c='ACME, Inc.')])['FR']
ok(len(r) == 1, 'duplicates on one site: one row')
r = run(H, 1, [J('a', 0), J('b', 0), J('c', 0), J('d', 1)])['FR'][0]
ok(r[10] == 0, 'a second copy within 3 days is not called a repost')
H = new(); run(H, 0, [], True); o = run(H, 0, [J('a', 0, z=()), J('b', 0)])
ok(len(o['WW']) == 1 and 'FR' not in o, 'worldwide and country copies: one row')
ok('FR' not in run(new(), 0, [J('a', 0, x=-1)], True), 'expired: not shown')
ok('FR' not in run(new(), 0, [J('a', -36, pay='x')], True), 'already over 35 days on the first day: not shown')
H = new(); run(H, 0, [J('a', -40)], True); ok('FR' not in run(H, 1, [J('a', 1)]), 'an old listing refreshed later does not come back as new')
H = new(); run(H, 0, [J('a', 0)], True); run(H, 91, [J('b', 91, t='X')]); ok(len(H['keys']) == 1, 'records are forgotten 90 days after we last saw the job')
P = lambda i, day=0, **k: J(f'p{i}', day, t=f'Clerk number {i}', c=k.pop('c', f'Firm {i}'), pay='EUR 10', **k)
r = run(new(), 0, [P(1), P(2, -8), P(3, body='You must pay a $50 training fee before starting.'), J('n', 0)], True)['FR']
ok([(x[0], x[3]) for x in r] == [('Clerk number 1', 2)], 'listed before our first day: only if updated in 7 days, with pay and without notes')
ok(len(run(new(), 0, [P(i, c='Same Ltd') for i in range(9)], True)['FR']) == 3, 'listed before: at most three per company')
H = new(); many = [P(i) for i in range(1600)]; r = run(H, 0, many, True)['FR']
ok(sorted(x[13] for x in r) == list(range(1, 1501)), '1,000 places and 500 waiting')
was = list(H['pool']); r = run(H, 1, many[5:] + [J(f's{i}', 1, t=f'Role {i}') for i in range(50)] + [J('q', -3, 'J', t='Real date')])['FR']
gone = [k for k in was if k not in H['pool']]
ok(H['pool'][:len(was) - len(gone)] == [k for k in was if k in H['pool']], 'the others keep their order when a job closes')
ok(0 < len(gone) <= 5 and len(H['pool']) == 1500 and sum(x[0].startswith('Role') for x in r) == len(gone), 'a job that closes gives its place to one we saw appear; new jobs push nobody out')
ok(r[0][3] == 1 and all(x[3] == 2 for x in r[1:]), 'jobs with a date come first')
ok('FR' not in run(H, 36, many[5:]), 'after 35 days they leave, even if nobody marked them')
CO = [dict(id='c1', title='Office Assistant', company='Acme', published='2024-10-02', places=['France'], type='Full Time', pay='', apply='jobs@acme.example', text=W), dict(id='c2', title='Old', company='Acme', published='2024-08-01', places=[], apply='https://acme.example/x', text=W), dict(id='c3', title='Bad', company='Acme', published='2024-10-02', places=['Narnia'], apply='https://acme.example/x', text=W), dict(id='c4', title='Bad', company='Acme', published='2024-10-02', places=[], apply='javascript:alert(1)', text=W)]
__import__('json').dump(CO, open('/tmp/oy-co.json', 'w')); C = list(U.company({'france': 'FR'}, '/tmp/oy-co.json')); ok([c['id'] for c in C] == ['c1', 'c2'], 'company jobs: unknown country or unsafe link left out')
H = new(); run(H, 0, [], True); o = run(H, 0, C + [J('a', 0)]); r = o['FR']
ok(len(r) == 1 and r[0][8] == 'C' and r[0][3] == 1 and r[0][5] == 'mailto:jobs@acme.example' and r[0][13] == 'c1' and 'WW' not in o, 'the company\'s own job wins over the copy on a job site, with its date; older than 35 days is not shown')
def co(pub, conf, day):
    __import__('json').dump([dict(CO[0], published=pub, confirmed=conf)], open('/tmp/oy-co.json', 'w')); H = new(); run(H, 0, [], True); return run(H, day, list(U.company({'france': 'FR'}, '/tmp/oy-co.json'))).get('FR')
ok(co('2024-10-04', '', 36) is None and co('2024-10-04', '2024-11-08', 36)[0][2::9] == [20035, 20000], 'after 35 days, a company job stays only if the company confirmed it; both dates are kept')
ok(co('2024-10-04', '2024-11-08', 70) and co('2024-10-04', '2024-12-10', 71) is None, 'one extension: never more than 70 days')
NOW = __import__('datetime').datetime(2026, 12, 28, 12, tzinfo=__import__('datetime').timezone.utc).timestamp()
for t, w in (('You must pay a $50 training fee before starting.', 'F'), ('We never ask you to pay a training fee.', ''), ('We cover the application fee.', ''),
             ('Contact us only on WhatsApp.', 'W'), ('Support customers by chat, email and WhatsApp.', ''), ('Please record a short video to apply.', 'V'), ('If you would rather skip the cover letter, send a Loom about your work.', ''), ('You will record a short video for customers each week.', ''), ('Submit your CV and an audio or video introduction, or a short video of yourself.', ''), ('Submit your resume along with a short note (or loom) about a campaign.', ''),
             ('Selected candidates record a short video introduction.', ''), ('Please apply with your resume and include your Loom or YouTube video link in your application.', 'V'), ('A video introduction is optional, send it if you like.', ''),
             ('A $30 application fee applies.', 'F'), ('There is a one-time training fee of 40 euros, due before you start.', 'F'), ('Collect the $50 application fee from new tenants.', ''), ('Membership is a six-month commitment and includes a $100 refundable deposit, returned after six months.', 'P'), ('Return the $500 security deposit to tenants.', ''), ('We never ask for a $50 refundable deposit.', ''), ('Explain our $20 registration fee to customers.', ''),
             ('Our recruitment team communicates primarily through Telegram, using the mobile number on your application and resume.', 'T'), ('Contact us only on Telegram.', 'U'), ('We will never contact you through Telegram only.', ''), ('Answer players, mainly on Telegram.', ''), ('We run a community mainly on Telegram.', ''),
             ('Send your CV, salary expectations and a short video on why this role caught your eye through our recruitment portal no later than August 15th.', 'Vd0815'), ('Apply by December 5, 2026.', 'D20261205'), ('Application deadline: 5 December 2025.', 'D20251205'), ('Applications close on 1st December.', 'd1201'),
             ('Apply by January 15.', ''), ('Apply by February 3, 2027.', ''), ('Applications received before August 15 will be reviewed first.', ''), ('Apply now and start by December 1.', ''), ('Apply by December 1 or until filled.', ''), ('Help students apply for visas by December 1.', ''), ('Apply by December 28, 2026.', ''),
             ('Applications for this role are intended to be accepted until December 26, 2026, but may change based on business needs.', ''), ('The application window for this position is expected to close on November 30, 2026, subject to change.', ''), ('Applications for this position will be accepted until October 18, 2026.', 'D20261018')):
    ok(''.join(sorted(U.notes(t, NOW))) == w, f'note check: {t}')
ok(U.region('Europe', {})[1].count('FR') == 1 and U.region('Narnia', {}) is None, 'regions become countries; unknown places are left out')
ok(J('a', 0, src='H') and U.job('H', 1, 'a', 'b', 0, 'https://evil.example/x', [], '', '', W) is None, 'links must go to the source site')
print('ALL PASSED' if not bad else f'{len(bad)} FAILED'); raise SystemExit(bool(bad))
