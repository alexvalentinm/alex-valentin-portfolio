// Receives anonymous events from the portfolio. No cookies, no IP stored:
// a visitor is a daily-rotating hash of IP + browser, so the same person
// counts once a day and can't be followed across days.
const crypto = require('crypto');
const { redis } = require('./_store');
const MAX = 20000;
const TYPES = new Set(['view', 'case', 'click', 'leave']);

function clean(v, n) { return typeof v === 'string' ? v.slice(0, n) : undefined; }

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || !TYPES.has(b.t)) return res.status(400).end();
  const ua = String(req.headers['user-agent'] || '');
  if (/bot|crawl|spider|preview|facebookexternalhit|linkedinbot|slurp|headless/i.test(ua)) return res.status(204).end();
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const day = new Date().toISOString().slice(0, 10);
  const salt = process.env.STATS_KEY || 'av';
  const v = crypto.createHash('sha256').update(day + ip + ua + salt).digest('hex').slice(0, 12);
  const h = req.headers;
  const dec = s => { try { return decodeURIComponent(s || ''); } catch { return s || ''; } };
  const ev = {
    t: b.t, ts: Date.now(), v,
    s: clean(b.s, 16),
    country: clean(h['x-vercel-ip-country'], 4),
    city: clean(dec(h['x-vercel-ip-city']), 60),
    ref: clean(b.ref, 200), utm: clean(b.utm, 80),
    dev: clean(b.dev, 12), br: clean(b.br, 16), os: clean(b.os, 16), w: typeof b.w === 'number' ? b.w : undefined,
    k: clean(b.k, 40), d: typeof b.d === 'number' ? Math.min(b.d, 86400) : undefined,
    sc: typeof b.sc === 'number' ? Math.min(b.sc, 100) : undefined, cases: Array.isArray(b.cases) ? b.cases.slice(0, 10).map(x => clean(x, 40)) : undefined
  };
  try { await redis([['LPUSH', 'ev', JSON.stringify(ev)], ['LTRIM', 'ev', 0, MAX - 1]]); }
  catch (e) { return res.status(503).end(); }
  res.status(204).end();
};
