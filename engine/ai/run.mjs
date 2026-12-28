// Testing only: the real script writer, on invented resumes, through Cloudflare's AI address.
import { readFileSync } from 'node:fs';
import { write, clean } from '../../worker/script.js';
const A = process.env.CLOUDFLARE_ACCOUNT_ID, T = process.env.CLOUDFLARE_API_TOKEN;
const env = { AI: { async run(model, body) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${A}/ai/run/${model}`, { method: 'POST', headers: { Authorization: `Bearer ${T}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!j.success) throw Error(r.status + ' ' + JSON.stringify(j.errors).replaceAll(A, '***').slice(0, 300));
  return j.result;
} } };
const CV = JSON.parse(readFileSync(new URL('resumes.json', import.meta.url)));
const W = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, eighty: 80, hundred: 100 };
const nums = t => new Set((t.toLowerCase().match(/\d+|[a-z]+/g) || []).filter(x => /\d/.test(x) || x in W).map(x => String(W[x] ?? x)));
let bad = 0;
for (const model of process.argv.slice(2)) for (const [k, cv] of Object.entries(CV)) for (const m of k === 'store' ? [2, 1] : [2]) {
  const t = Date.now();
  try { const o = await write(env, clean(cv), m, model), n = nums(cv);
    console.log(`\n=== ${model} | ${k} | ${m} min | ${o.split(/\s+/).length} words | ${Date.now() - t} ms | numbers not in resume: ${[...nums(o)].filter(x => !n.has(x) && x !== '1')}\n${o}`);
  } catch (e) { bad++; console.log(`\n=== ${model} | ${k} | FAILED ${e.message}`); }
}
process.exit(bad ? 1 : 0);
