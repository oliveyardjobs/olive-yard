"""Checks the page rules with made-up jobs and made-up days. Run: python engine/test.py"""
import copy
import update as U
D = U.DAY; T0 = 20000 * D + 3600
W = 'the and you with our ' * 8
def J(id, day, src='H', t='Office Assistant', z=(('FR', 'France'),), c='Acme', x=0, body=''):
    return U.job(src, id, t, c, T0 + day * D, f'https://{U.HOSTS[src]}/{id}', list(z), 'Full Time', '', W + body, T0 + x * D if x else 0)
def run(H, day, jobs, first=False):
    g = U.record([j for j in jobs if j], H, T0 + day * D, first)
    return U.build(g, H, T0 + day * D)[0]
new = lambda: dict(keys={}, counts={})
ok = lambda c, m: print(('ok    ' if c else 'FAILED ') + m) or c or bad.append(m)
bad = []

H = new(); r = run(H, 0, [J('a', 0)], True)['FR'][0]
ok(r[3] == 0, 'first day: a Himalayas age is marked as not exact')
r = run(H, 1, [J('a', 1), J('b', 1, t='Bookkeeper')])['FR']
ok([x[3] for x in r if x[0] == 'Bookkeeper'] == [1], 'later days: a new job has an exact age')
ok([x[2] for x in r if x[0] != 'Bookkeeper'] == [20000], 'updating a listing does not make it newer')
ok(len(run(H, 30, [J('a', 30)])['FR']) == 1, 'day 30: still shown')
ok('FR' not in run(H, 31, [J('a', 31)]), 'day 31: gone, even if its date was refreshed')
r = run(H, 32, [J('z', 32)])['FR'][0]
ok(r[10] == 1 and r[11] == 20000 and r[2] == 20032, 'reposted under a new id: shown, labeled, original first-seen date kept')
r = run(H, 33, [J('z', 33)])['FR'][0]
ok(r[10] == 1, 'the same repost is counted once')
ok('FR' not in run(H, 63, [J('z', 63)]), 'a repost also leaves after 30 days')
H = new(); run(H, 0, [J('a', 0)], True); r = run(H, 5, [J('a', 0), J('q', 5, 'J')])['FR']
ok(len(r) == 1 and r[0][10] == 0, 'the same job on a second site: one row, not a repost')
H = new(); r = run(H, 0, [J('a', 0), J('b', 0), J('c', 0, c='ACME, Inc.')], True)['FR']
ok(len(r) == 1, 'duplicates on one site: one row')
r = run(H, 1, [J('a', 0), J('b', 0), J('c', 0), J('d', 1)])['FR'][0]
ok(r[10] == 0, 'a second copy within 3 days is not called a repost')
H = new(); o = run(H, 0, [J('a', 0, z=()), J('b', 0)], True)
ok(len(o['WW']) == 1 and 'FR' not in o, 'worldwide and country copies: one row')
ok('FR' not in run(new(), 0, [J('a', 0, x=-1)], True), 'expired: not shown')
ok('FR' not in run(new(), 0, [J('a', -31)], True), 'already over 30 days on the first day: not shown')
H = new(); run(H, 0, [J('a', -40)], True); ok('FR' not in run(H, 1, [J('a', 1)]), 'an old listing refreshed later does not come back as new')
H = new(); run(H, 0, [J('a', 0)], True); run(H, 91, [J('b', 91, t='X')]); ok(len(H['keys']) == 1, 'records are forgotten 90 days after we last saw the job')
for t, w in (('You must pay a $50 training fee before starting.', 'F'), ('We never ask you to pay a training fee.', ''), ('We cover the application fee.', ''),
             ('Contact us only on WhatsApp.', 'W'), ('Support customers by chat, email and WhatsApp.', ''), ('Please record a short video to apply.', 'V'), ('If you would rather skip the cover letter, send a Loom about your work.', ''), ('You will record a short video for customers each week.', ''), ('Submit your CV and an audio or video introduction, or a short video of yourself.', ''), ('Submit your resume along with a short note (or loom) about a campaign.', ''),
             ('Selected candidates record a short video introduction.', ''), ('Please apply with your resume and include your Loom or YouTube video link in your application.', 'V'), ('A video introduction is optional, send it if you like.', '')):
    ok(''.join(sorted(U.notes(t))) == w, f'note check: {t}')
ok(U.region('Europe', {})[1].count('FR') == 1 and U.region('Narnia', {}) is None, 'regions become countries; unknown places are left out')
ok(J('a', 0, src='H') and U.job('H', 1, 'a', 'b', 0, 'https://evil.example/x', [], '', '', W) is None, 'links must go to the source site')
print('ALL PASSED' if not bad else f'{len(bad)} FAILED'); raise SystemExit(bool(bad))
