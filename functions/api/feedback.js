// POST /api/feedback: stores one feedback message in the FEEDBACK KV namespace (see wrangler.toml).
// Runs as a Cloudflare Pages Function. Read the messages with `npm run feedback`.

export const MAX_MESSAGE = 2000;
export const MAX_EMAIL = 200;
const MAX_BODY_BYTES = 10_000;

/** Validates a submitted body. Returns { entry } to store, { spam: true } to drop quietly, or { error }. */
export function parseFeedback(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'Invalid request.' };
  // Honeypot: the "website" field is hidden from people, so only bots fill it in.
  if (typeof body.website === 'string' && body.website.trim()) return { spam: true };

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) return { error: 'Please write a message.' };
  if (message.length > MAX_MESSAGE) return { error: `Please keep your message under ${MAX_MESSAGE} characters.` };

  const email = typeof body.email === 'string' ? body.email.trim() : '';
  if (email.length > MAX_EMAIL || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return { error: 'That email address doesn\'t look right. Fix it or leave it blank.' };
  }
  return { entry: { message, email } };
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  // Requiring JSON blocks plain cross-site form posts.
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return json({ error: 'Invalid request.' }, 415);

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: 'That message is too long.' }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: 'Invalid request.' }, 400); }

  const result = parseFeedback(body);
  if (result.error) return json({ error: result.error }, 400);
  if (result.spam) return json({ ok: true }); // look successful so bots don't adapt

  if (!env.FEEDBACK) return json({ error: 'Feedback isn\'t set up yet. Please try again later.' }, 503);
  const at = new Date().toISOString();
  const entry = { ...result.entry, at, userAgent: (request.headers.get('User-Agent') || '').slice(0, 300) };
  // Keys sort by time, so listing them returns the oldest first.
  await env.FEEDBACK.put(`fb:${at}:${crypto.randomUUID().slice(0, 8)}`, JSON.stringify(entry));
  return json({ ok: true });
}

export const onRequest = () => json({ error: 'Method not allowed.' }, 405);
