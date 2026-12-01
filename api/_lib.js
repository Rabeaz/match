// Shared helpers: Upstash Redis over REST (added from Vercel → Storage), owner password check.
const crypto = require('crypto');
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(cmd) {
  if (!RURL || !RTOK) throw Object.assign(new Error('no storage'), { code: 'NOSTORE' });
  const r = await fetch(RURL, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + RTOK, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
}

function passwordOk(req) {
  const real = process.env.OWNER_PASSWORD || '';
  const given = String(req.headers['x-owner-password'] || '');
  if (!real || given.length !== real.length) return false;
  return crypto.timingSafeEqual(Buffer.from(given), Buffer.from(real));
}

function ip(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'x').split(',')[0].trim();
}

// At most 10 wrong passwords per IP per 15 minutes.
async function tooManyFails(req) {
  try { return Number(await redis(['GET', 'fail:' + ip(req)])) >= 10; } catch { return false; }
}
async function recordFail(req) {
  try { const k = 'fail:' + ip(req); await redis(['INCR', k]); await redis(['EXPIRE', k, 900]); } catch {}
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 1e6) throw new Error('too big'); chunks.push(c); }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null');
}

module.exports = { redis, passwordOk, tooManyFails, recordFail, send, readJson };
