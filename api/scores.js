/* Shared leaderboard. One sorted set per song and level in Upstash Redis; a player's best score is kept.
   Needs the database's REST address and token in the environment (Vercel adds them when the store is connected). */
const { createHash } = require('crypto');
require('../songs.js'); require('../chart.js');

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const SPEEDS = [1.1, 1.32, 1.54, 1.76], TILES = [1, 1, 1, 1];                                     // same order as LEVELS in game.js
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 20);

async function redis(...cmds) {
  const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify(cmds) });
  if (!r.ok) throw Error('database ' + r.status);
  return (await r.json()).map(x => { if (x.error) throw Error(x.error); return x.result; });
}

/* no real game can beat this, so made-up scores above it are refused */
const ceiling = {};
function maxScore(song, level) {
  const s = SONGS.find(x => x.id === song), key = song + level, chart = ceiling[key] ? null : Chart.build(s, TILES[level], SPEEDS[level]);
  return ceiling[key] ??= Math.ceil(4 * chart.tiles.reduce((a, t) => a + 24 + 8 + (t.hold ? 20 + 24 * (t.hold + chart.tall) * 60 / s.bpm / 4 / SPEEDS[level] : 0), 100));
}

async function board(song, level, me) {
  const key = `tt:lb3:${song}:${level}`;
  const [flat, count, rank, mine] = await redis(['ZRANGE', key, 0, 19, 'REV', 'WITHSCORES'], ['ZCARD', key], ['ZREVRANK', key, me || '-'], ['ZSCORE', key, me || '-']);
  const ids = flat.filter((_, i) => i % 2 === 0);
  const [names, marks] = ids.length ? await redis(['HMGET', 'tt:names', ...ids], ['HMGET', 'tt:marks:' + key, ...ids]) : [[], []];
  return { count, me: rank === null ? null : { rank: rank + 1, score: +mine },
    top: ids.map((id, i) => { const [stars, crowns] = String(marks[i] || '0,0').split(',').map(Number); return { name: names[i] || 'Player', score: +flat[i*2 + 1], stars, crowns, me: id === me }; }) };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const no = (code, error) => res.status(code).json({ error });
  if (!URL_ || !TOKEN) return no(503, 'Leaderboard is not set up yet');
  try {
    if (req.method === 'DELETE') {                                       // a player removes their own name and every score
      const id = String(req.headers['x-player'] || ''); if (!/^[\w-]{16,64}$/.test(id)) return no(400, 'Unknown player'); const me = hash(id);
      const keys = SONGS.flatMap(s => [0,1,2,3].flatMap(l => [`tt:lb:${s.id}:${l}`, `tt:lb2:${s.id}:${l}`, `tt:lb3:${s.id}:${l}`]));   // lb and lb2 = scores from before the songs and levels changed
      await redis(['HDEL', 'tt:names', me], ...keys.flatMap(k => [['ZREM', k, me], ['HDEL', 'tt:marks:' + k, me]]));
      return res.status(200).json({ removed: true });
    }
    const post = req.method === 'POST'; if (!post && req.method !== 'GET') return no(405, 'Not allowed');
    let q = post ? req.body : req.query; if (typeof q === 'string') q = JSON.parse(q); q ||= {};
    const song = String(q.song), level = Number(q.level), secret = String((post ? q.player : req.headers['x-player']) || '');
    if (!SONGS.some(s => s.id === song) || ![0,1,2,3].includes(level)) return no(400, 'Unknown song or level');
    const me = /^[\w-]{16,64}$/.test(secret) ? hash(secret) : '';         // the secret stays private; only its hash is stored
    if (post) {
      const name = String(q.name || '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim(), score = Math.floor(Number(q.score));
      const letters = [...name]; if (!me || !letters.length || letters.length > 16) return no(400, 'Please choose a name of 1 to 16 letters');
      if (!(score > 0) || score > maxScore(song, level)) return no(400, 'That score is not possible');
      const part = v => Math.max(0, Math.min(3, Math.floor(Number(v)) || 0));
      const slot = 'tt:rate:' + hash(String(req.headers['x-forwarded-for'] || '').split(',')[0]) + ':' + Math.floor(Date.now() / 60000);
      const [n] = await redis(['INCR', slot], ['EXPIRE', slot, 120]); if (n > 40) return no(429, 'Too many scores at once. Try again in a minute');
      const key = `tt:lb3:${song}:${level}`;
      const [changed] = await redis(['ZADD', key, 'GT', 'CH', score, me], ['HSET', 'tt:names', me, name]);
      if (changed) await redis(['HSET', 'tt:marks:' + key, me, part(q.stars) + ',' + part(q.crowns)]);
    }
    res.status(200).json(await board(song, level, me));
  } catch (e) { console.error(e); no(500, 'The leaderboard is not answering'); }
};
