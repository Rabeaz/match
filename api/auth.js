const { passwordOk, tooManyFails, recordFail, send } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  if (!process.env.OWNER_PASSWORD) return send(res, 503, { error: 'OWNER_PASSWORD not set' });
  if (await tooManyFails(req)) return send(res, 429, { error: 'too many attempts' });
  if (!passwordOk(req)) { await recordFail(req); return send(res, 401, { error: 'wrong password' }); }
  return send(res, 200, { ok: true });
};
