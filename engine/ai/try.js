// Testing only: runs the script writer on invented resumes with several models. Never deployed.
import { write, clean } from '../../worker/script.js';
export default { async fetch(req, env) {
  const { text, minutes, model } = await req.json(); const t = Date.now();
  try { return Response.json({ out: await write(env, clean(text), minutes, model), ms: Date.now() - t }); } catch (e) { return Response.json({ error: String(e).slice(0, 300) }); }
} };
