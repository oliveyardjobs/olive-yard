// "Something wrong with this listing?" Keeps the job link, the reason and the day. No names, no addresses, no typed text.
import { DurableObject } from 'cloudflare:workers';
import { script } from './script.js';

const HOSTS = new Set(['himalayas.app', 'jobicy.com', 'remoteok.com', 'oliveyardjobs.com']);
const REASON = { old: "It's old", closed: "It's closed", money: 'It asks for money', wrong: 'The details are wrong', age: 'More than 35 days old?' };
const DETAIL = { title: 'job title', company: 'company', place: 'who can apply', hours: 'full-time or part-time', pay: 'pay', link: 'link', other: 'something else' };
const YES = { yes: 'yes', no: 'no' };
const OPTIONS = { wrong: DETAIL, age: YES };
const PLACES = 1000, YES_TO_HIDE = 3; // Jobs whose age we can't confirm: how many we show, and how many people must say it is old.
const KEEP = 90, PER_DAY = 3000;
const day = (back = 0) => new Date(Date.now() - back * 864e5).toISOString().slice(0, 10);
const answer = (status, body = '', type = 'text/plain') => new Response(body, { status, headers: { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'" } });
const esc = x => String(x).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export class Reports extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS report (day TEXT, job TEXT, reason TEXT, detail TEXT, n INTEGER, PRIMARY KEY (day, job, reason, detail))');
  }
  async add(job, reason, detail) {
    this.sql.exec('DELETE FROM report WHERE day < ?', day(KEEP));
    const full = this.sql.exec('SELECT COUNT(*) AS c FROM report WHERE day = ?', day()).one().c >= PER_DAY;
    if (full) return false;
    this.sql.exec('INSERT INTO report VALUES (?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', day(), job, reason, detail);
    if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(Date.now() + 864e5);
    return true;
  }
  // Once a day while there are reports: delete the old ones.
  async alarm() {
    this.sql.exec('DELETE FROM report WHERE day < ?', day(KEEP));
    if (this.sql.exec('SELECT COUNT(*) AS c FROM report').one().c) await this.ctx.storage.setAlarm(Date.now() + 864e5);
  }
  // Jobs that at least three people marked as more than 35 days old, unless more people said no.
  old() {
    return this.sql.exec("SELECT job, SUM(CASE detail WHEN 'yes' THEN n ELSE 0 END) AS y, SUM(CASE detail WHEN 'no' THEN n ELSE 0 END) AS x FROM report WHERE reason = 'age' AND day >= ? GROUP BY job HAVING y >= ? AND y >= x", day(KEEP), YES_TO_HIDE).toArray().map(r => r.job.replace('https://', ''));
  }
  list() {
    this.sql.exec('DELETE FROM report WHERE day < ?', day(KEEP));
    return this.sql.exec('SELECT job, reason, detail, SUM(n) AS n, MIN(day) AS first, MAX(day) AS last FROM report GROUP BY job, reason, detail ORDER BY last DESC, n DESC LIMIT 5000').toArray();
  }
}

async function save(request, env, url) {
  if (request.headers.get('Origin') !== url.origin || !(request.headers.get('Content-Type') || '').startsWith('application/json')) return answer(403);
  if (env.LIMIT) {
    // The address is only compared for one minute, to stop floods. It is never saved.
    const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || '-' });
    if (!success) return answer(429);
  }
  const raw = await request.text();
  if (raw.length > 1000) return answer(413);
  let x, job;
  try { x = JSON.parse(raw); job = new URL(x.job); } catch { return answer(400); }
  if (job.protocol !== 'https:' || !HOSTS.has(job.hostname) || job.port || job.username || job.pathname.length < 2 || job.pathname.length > 400) return answer(400);
  if (!Object.hasOwn(REASON, x.reason) || (OPTIONS[x.reason] ? !Object.hasOwn(OPTIONS[x.reason], x.detail) : x.detail)) return answer(400);
  const ok = await env.REPORTS.get(env.REPORTS.idFromName('all')).add(`https://${job.hostname}${job.pathname}`, x.reason, x.detail || '');
  return answer(ok ? 204 : 503, null);
}

// What the page hides, and how far down the waiting list it goes to fill the empty places.
async function old(env, url) {
  const [marked, file] = await Promise.all([env.REPORTS.get(env.REPORTS.idFromName('all')).old(), env.ASSETS.fetch(new URL('/data/pool.json', url))]);
  const bad = new Set(marked), pool = file.ok ? await file.json() : [], hide = pool.filter(j => bad.has(j));
  let last = 0, seen = 0;
  while (last < pool.length && seen < PLACES) if (!bad.has(pool[last++])) seen++;
  const res = answer(200, JSON.stringify({ hide, last }), 'application/json');
  res.headers.set('Cache-Control', 'private, max-age=300');
  return res;
}

async function read(request, env, url) {
  // Only on our private address, which the Cloudflare sign-in protects. Never on the public one.
  const local = url.hostname === '127.0.0.1' || url.hostname === 'localhost';
  if (!local && (!url.hostname.endsWith('.workers.dev') || !request.headers.get('Cf-Access-Jwt-Assertion'))) return answer(404, 'Not found');
  const rows = await env.REPORTS.get(env.REPORTS.idFromName('all')).list();
  const what = r => REASON[r.reason] + (r.detail ? `${r.reason === 'age' ? '' : ':'} ${OPTIONS[r.reason][r.detail]}` : '');
  if (url.searchParams.has('file')) {
    const res = answer(200, ['last day\tfirst day\ttimes\treason\tjob', ...rows.map(r => [r.last, r.first, r.n, what(r), r.job].join('\t'))].join('\n'));
    res.headers.set('Content-Disposition', `attachment; filename="olive-yard-reports-${day()}.txt"`);
    return res;
  }
  return answer(200, `<!DOCTYPE html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reports | Olive Yard</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:24px;color:#2a2f14}li{margin:0 0 14px;overflow-wrap:anywhere}ul{padding:0;list-style:none}a{color:inherit}.b{display:inline-block;background:#454c22;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none}</style><h1>Reports from job seekers</h1><p>${rows.length ? `${rows.length} to check. A report is not proof. Only one thing happens by itself: a job whose age we can\'t confirm is hidden after three Yes answers, unless more people said No.` : 'No reports yet.'}</p>${rows.length ? '<p><a class="b" href="?file=1">Download the list</a></p>' : ''}<ul>${rows.map(r => `<li><b>${esc(what(r))}</b>, ${r.n} ${r.n === 1 ? 'time' : 'times'}, last on ${esc(r.last)}<br><a href="${esc(r.job)}" rel="noopener noreferrer" target="_blank">${esc(r.job)}</a></li>`).join('')}</ul></html>`, 'text/html');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/report' && request.method === 'POST') return save(request, env, url);
    if (url.pathname === '/api/script' && request.method === 'POST') return script(request, env, url, answer);
    if (url.pathname === '/api/old' && request.method === 'GET') return old(env, url);
    if (url.pathname === '/api/reports' && request.method === 'GET') return read(request, env, url);
    return answer(404, 'Not found');
  },
};
