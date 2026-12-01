const { redis, passwordOk, tooManyFails, recordFail, send, readJson } = require('./_lib');
const KEY = 'schedule';

function valid(d) {
  return d && typeof d === 'object' && d.settings && typeof d.settings.title === 'string' &&
    Array.isArray(d.matches) && d.matches.length <= 2000 &&
    d.matches.every(m => Array.isArray(m) && m.length === 6 && /^\d{4}-\d{2}-\d{2}$/.test(m[0]) && /^\d{2}:\d{2}$/.test(m[1]));
}

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      let v = null;
      try { v = await redis(['GET', KEY]); } catch (e) { if (e.code !== 'NOSTORE') throw e; }
      return send(res, 200, v ? JSON.parse(v) : null); // null → the page keeps its built-in data
    }
    if (req.method === 'PUT') {
      if (await tooManyFails(req)) return send(res, 429, { error: 'too many attempts' });
      if (!passwordOk(req)) { await recordFail(req); return send(res, 401, { error: 'wrong password' }); }
      const d = await readJson(req);
      if (!valid(d)) return send(res, 400, { error: 'invalid data' });
      const prev = await redis(['GET', KEY]);
      if (prev) await redis(['SET', KEY + ':prev', prev]); // one-step backup
      await redis(['SET', KEY, JSON.stringify(d)]);
      return send(res, 200, { ok: true, count: d.matches.length });
    }
    return send(res, 405, { error: 'method' });
  } catch (e) {
    if (e.code === 'NOSTORE') return send(res, 503, { error: 'storage not connected' });
    return send(res, 500, { error: 'server error' });
  }
};
