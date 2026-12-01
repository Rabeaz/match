// Visitor counter: unique visitors today (Riyadh day, HyperLogLog of an anonymous browser id) and total visits.
// POST counts one visit (sent once per browser session); GET only reads.
const crypto = require('crypto');
const { redis, send, readJson } = require('./_lib');

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(new Date());

module.exports = async (req, res) => {
  try {
    const key = 'v:u:' + today();
    if (req.method === 'POST') {
      let id = '';
      try { const b = await readJson(req); id = String((b && b.id) || ''); } catch {}
      if (!/^[\w-]{8,64}$/.test(id)) {
        // No usable id: fall back to a one-way hash so no raw address is stored.
        const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
        id = 'h' + crypto.createHash('sha256').update(ip + key).digest('hex').slice(0, 24);
      }
      await redis(['INCR', 'v:total']);
      await redis(['PFADD', key, id]);
      await redis(['EXPIRE', key, 172800]);
    } else if (req.method !== 'GET') {
      return send(res, 405, { error: 'method' });
    }
    const total = Number((await redis(['GET', 'v:total'])) || 0);
    const todayCount = Number((await redis(['PFCOUNT', key])) || 0);
    return send(res, 200, { today: todayCount, total });
  } catch (e) {
    if (e.code === 'NOSTORE') return send(res, 503, { error: 'storage not connected' });
    return send(res, 500, { error: 'server error' });
  }
};
