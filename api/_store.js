// Upstash Redis over REST. Works with the env vars Vercel adds when you connect
// "Upstash for Redis" (KV_REST_API_URL / KV_REST_API_TOKEN) or Upstash's own names.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(cmds) {
  if (!URL_ || !TOKEN) throw new Error('storage-missing');
  const r = await fetch(URL_ + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds)
  });
  if (!r.ok) throw new Error('storage-' + r.status);
  return r.json();
}
module.exports = { redis, ready: () => !!(URL_ && TOKEN) };
