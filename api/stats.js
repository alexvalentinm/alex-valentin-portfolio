// Private: returns the stored events only with the right key.
const crypto = require('crypto');
const { redis, ready } = require('./_store');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  const key = process.env.STATS_KEY;
  if (!key) return res.status(500).json({ error: 'Add STATS_KEY in Vercel → Settings → Environment Variables, then redeploy.' });
  const given = String(req.headers['x-key'] || '');
  const a = crypto.createHash('sha256').update(given).digest(), b = crypto.createHash('sha256').update(key).digest();
  if (!crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Wrong key' });
  if (!ready()) return res.status(500).json({ error: 'Storage not connected. Vercel → Storage → add Upstash for Redis to this project, then redeploy.' });
  try {
    const out = await redis([['LRANGE', 'ev', 0, 19999]]);
    const list = (out[0] && out[0].result) || [];
    res.status(200).json({ events: list.map(s => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean) });
  } catch (e) { res.status(502).json({ error: 'Could not read storage' }); }
};
