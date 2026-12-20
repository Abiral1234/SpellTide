import { describe, it, expect } from 'vitest';
import { parseFeedback, onRequestPost, MAX_MESSAGE } from '../functions/api/feedback.js';

describe('parseFeedback', () => {
  it('accepts a message and trims it', () => {
    expect(parseFeedback({ message: '  Love it  ' })).toEqual({ entry: { message: 'Love it', email: '' } });
  });
  it('keeps an optional valid email', () => {
    expect(parseFeedback({ message: 'Hi', email: ' a@b.co ' }).entry.email).toBe('a@b.co');
  });
  it('rejects empty, oversized or malformed input', () => {
    expect(parseFeedback({ message: '   ' }).error).toBeTruthy();
    expect(parseFeedback({ message: 'x'.repeat(MAX_MESSAGE + 1) }).error).toBeTruthy();
    expect(parseFeedback({ message: 'Hi', email: 'nope' }).error).toBeTruthy();
    expect(parseFeedback(null).error).toBeTruthy();
    expect(parseFeedback({ message: 42 }).error).toBeTruthy();
  });
  it('flags a filled honeypot as spam', () => {
    expect(parseFeedback({ message: 'Buy now', website: 'http://spam.example' })).toEqual({ spam: true });
  });
});

describe('POST /api/feedback', () => {
  const post = (body, headers = { 'Content-Type': 'application/json' }) =>
    new Request('https://example.test/api/feedback', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) });
  const fakeKv = () => { const store = new Map(); return { store, put: async (k, v) => { store.set(k, v); } }; };

  it('stores a valid message', async () => {
    const kv = fakeKv();
    const res = await onRequestPost({ request: post({ message: 'Great game', email: 'a@b.co' }), env: { FEEDBACK: kv } });
    expect(res.status).toBe(200);
    expect(kv.store.size).toBe(1);
    const [[key, value]] = [...kv.store];
    expect(key).toMatch(/^fb:\d{4}-/);
    expect(JSON.parse(value)).toMatchObject({ message: 'Great game', email: 'a@b.co' });
  });
  it('pretends to accept spam without storing it', async () => {
    const kv = fakeKv();
    const res = await onRequestPost({ request: post({ message: 'x', website: 'spam' }), env: { FEEDBACK: kv } });
    expect(res.status).toBe(200);
    expect(kv.store.size).toBe(0);
  });
  it('rejects bad requests', async () => {
    const kv = fakeKv();
    expect((await onRequestPost({ request: post({ message: '' }), env: { FEEDBACK: kv } })).status).toBe(400);
    expect((await onRequestPost({ request: post('not json'), env: { FEEDBACK: kv } })).status).toBe(400);
    expect((await onRequestPost({ request: post('message=hi', { 'Content-Type': 'application/x-www-form-urlencoded' }), env: { FEEDBACK: kv } })).status).toBe(415);
    expect((await onRequestPost({ request: post({ message: 'x'.repeat(20000) }), env: { FEEDBACK: kv } })).status).toBe(413);
    expect(kv.store.size).toBe(0);
  });
  it('reports when storage is not configured', async () => {
    expect((await onRequestPost({ request: post({ message: 'Hi' }), env: {} })).status).toBe(503);
  });
});
