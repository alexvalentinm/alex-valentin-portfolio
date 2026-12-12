// Upstash Redis over REST. Finds the connection whatever prefix Vercel gave it
// (KV_REST_API_URL, UPSTASH_REDIS_REST_URL, or a custom one like STORAGE_KV_REST_API_URL).
function pick(suffixes) {
  for (const suf of suffixes) {
    if (process.env[suf]) return process.env[suf];
    const k = Object.keys(process.env).find(k => k.endsWith('_' + suf));
    if (k && process.env[k]) return process.env[k];
  }
}
const URL_ = pick(['KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL']);
const TOKEN = pick(['KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN']);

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
