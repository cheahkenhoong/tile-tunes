{
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LEVELS = [
  {name:'Easy', speed:1.1, tiles:1}, {name:'Normal', speed:1.32, tiles:1},
  {name:'Hard', speed:1.54, tiles:1}, {name:'Extreme', speed:1.76, tiles:1}];
const TILE_WORDS = ['Fewest','Few','Some','Many'], LIVES = 3, LAPS = 4, LAP_UP = 1.08, FEVER = 7;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- saved settings and records ---------- */
const store = {get(k, d) { try { return JSON.parse(localStorage.getItem('tiletunes-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('tiletunes-' + k, JSON.stringify(v)); } catch {} }};
const set = Object.assign({speed:1.32, tiles:1, safe:false, auto:false, offset:0}, store.get('settings', {}));
if (set.v !== 4) { const i = store.get('settings') ? ({2: [.85, 1, 1.2, 1.4], 3: [1, 1.2, 1.4, 1.6]}[set.v] || [.85, 1, 1.12, 1.25]).indexOf(set.speed) : 1; Object.assign(set, {v: 4, tiles: 1}, LEVELS[i] && {speed: LEVELS[i].speed}); }   // settings from before levels changed
let best = store.get('best3', {});
const levelOf = () => LEVELS.findIndex(l => l.speed === set.speed && l.tiles === set.tiles);
const levelName = () => LEVELS[levelOf()]?.name ?? 'Custom';
const bestKey = id => id + ':' + (levelOf() < 0 ? `c${set.speed}-${set.tiles}` : levelOf());

/* ---------- looks ---------- */
const PALS = [['#19b5fe','#0a4fd6'],['#ff9f1c','#e0245e'],['#ffd23f','#ee7b06'],['#ff5d6c','#a3123f'],['#2ee6a8','#0b5c8a'],['#ff86c8','#d0246b'],['#5ed3f3','#23479f']];
const ART = {
  sandal:'<rect width="100" height="100" fill="#35c4ee"/><circle cx="74" cy="26" r="13" fill="#ffe14d"/><path d="M0 60q25-8 50 0t50 0v40H0z" fill="#0b7fc4"/><path d="M0 76q30-14 100-2v26H0z" fill="#ffdf9e"/><g transform="rotate(-18 45 68)"><rect x="32" y="42" width="24" height="52" rx="12" fill="#ff4d6d"/><path d="M34 70q10-18 10-14t10 14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>',
  caramel:'<rect width="100" height="100" fill="#3a1c71"/><g fill="#fff"><circle cx="12" cy="20" r="2"/><circle cx="88" cy="14" r="2.5"/><circle cx="90" cy="82" r="2"/><circle cx="10" cy="76" r="2.5"/></g><circle cx="50" cy="52" r="35" fill="#ffe9a8"/><circle cx="38" cy="72" r="5" fill="#f3cf74"/><circle cx="64" cy="76" r="3.5" fill="#f3cf74"/><path d="M15 50a35 35 0 0 1 70 0v5q0 6-5 6t-5-6q0-5-5-5t-5 5v11q0 6-5 6t-5-6V56q0-5-5-5t-5 5v3q0 5-5 5t-5-5v-4q0-5-5-5t-5 5q0 5-5 5t-5-5z" fill="#e0861a"/><path d="M27 40q6-13 19-15" fill="none" stroke="#ffcf86" stroke-width="5" stroke-linecap="round"/>',
  glitter:'<rect width="100" height="100" fill="#d81e5b"/><path d="M50 40L-10 110h40zM50 40l20 70h45z" fill="#ff9f1c" opacity=".75"/><path d="M50 0v18" stroke="#fff" stroke-width="3"/><circle cx="50" cy="44" r="27" fill="#f4f1ff"/><path d="M25 34h50M23 46h54M27 58h46M50 17q-22 27 0 54M50 17q22 27 0 54M50 17v54" stroke="#7a6cf0" stroke-width="2.5" fill="none"/><path d="M34 30l8-5" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  toast:'<rect width="100" height="100" fill="#ffc93c"/><path d="M22 40q-8-20 14-22h28q22 2 14 22v38q0 6-6 6H28q-6 0-6-6z" fill="#a85a1c"/><path d="M29 40q-6-14 9-15h24q15 1 9 15v34q0 4-4 4H33q-4 0-4-4z" fill="#f6b45e"/><path d="M37 44l26-6 5 16q2 14-6 13-4 0-5 7-3 5-5-1-1-9-10-7z" fill="#fff2a8"/>',
  knock:'<rect width="100" height="100" fill="#ff5d6c"/><rect x="24" y="12" width="52" height="88" fill="#7d1130"/><rect x="30" y="18" width="40" height="82" fill="#ffd23f"/><rect x="36" y="25" width="28" height="22" fill="#eda900"/><rect x="36" y="54" width="28" height="30" fill="#eda900"/><circle cx="64" cy="62" r="4" fill="#7d1130"/><path d="M8 26l9 7M5 42h11M92 26l-9 7M95 42H84" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  cowbell:'<rect width="100" height="100" fill="#0b2e4a"/><path d="M0 78h100M0 90h100M50 66L20 100M50 66l30 34M50 66v34" stroke="#2ee6a8" stroke-width="2"/><path d="M35 30h30l12 42H23z" fill="#2ee6a8"/><path d="M35 30h12l-6 42H23z" fill="#a5ffe1"/><path d="M40 30v-8q10-8 20 0v8" fill="none" stroke="#ff4fa3" stroke-width="6"/><circle cx="50" cy="78" r="7" fill="#ff4fa3"/>',
  coffee:'<rect width="100" height="100" fill="#ff86c8"/><g fill="#fff"><rect x="0" y="72" width="100" height="28"/></g><g fill="#191218"><rect x="10" y="72" width="10" height="17"/><rect x="28" y="72" width="10" height="17"/><rect x="62" y="72" width="10" height="17"/><rect x="80" y="72" width="10" height="17"/></g><path d="M26 34h42v20q0 16-16 16H42q-16 0-16-16z" fill="#fff"/><path d="M68 40q14-2 12 9t-14 10" fill="none" stroke="#fff" stroke-width="6"/><ellipse cx="47" cy="35" rx="21" ry="5" fill="#5b2a18"/><path d="M38 26q-6-7 0-13M52 26q-6-7 0-13" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>',
  lantern:'<rect width="100" height="100" fill="#23479f"/><circle cx="22" cy="20" r="9" fill="#ffeeb0"/><path d="M0 84q25-14 50-4t50-6v26H0z" fill="#142a66"/><path d="M58 0v20" stroke="#ffd98a" stroke-width="2"/><ellipse cx="58" cy="42" rx="22" ry="20" fill="#ff6b4a"/><ellipse cx="58" cy="42" rx="9" ry="20" fill="#ffb066"/><rect x="48" y="19" width="20" height="5" fill="#ffd98a"/><rect x="48" y="60" width="20" height="5" fill="#ffd98a"/><path d="M58 65v18" stroke="#ffd98a" stroke-width="3"/>',
  jingle:'<rect width="100" height="100" fill="#d3203f"/><g fill="#fff" opacity=".85"><circle cx="14" cy="18" r="3"/><circle cx="86" cy="30" r="3"/><circle cx="20" cy="62" r="3"/><circle cx="82" cy="78" r="3"/></g><circle cx="50" cy="56" r="27" fill="#ffd23f"/><path d="M30 38a27 27 0 0 1 18-9" stroke="#fff6c9" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 60v22" stroke="#7a4a00" stroke-width="5"/><circle cx="50" cy="60" r="6" fill="#7a4a00"/><path d="M50 30L28 16l-2 18zM50 30l22-14 2 18z" fill="#1c8f55"/>',
  elise:'<rect width="100" height="100" fill="#ffe6a3"/><path d="M50 50q4 26-4 50" stroke="#2f7a45" stroke-width="5" fill="none"/><path d="M50 78q20-14 26 0-14 8-26 0z" fill="#2f7a45"/><circle cx="50" cy="38" r="25" fill="#e0245e"/><path d="M33 36q16-18 34 0-4 20-18 20T33 36z" fill="#ff5d8a"/><path d="M42 38q8-10 16 0-2 10-8 10t-8-10z" fill="#a81245"/>',
  joy:'<rect width="100" height="100" fill="#ff9ccf"/><path d="M50 78L-20 40v-60zM50 78L30-20h40zM50 78l70-38v-60z" fill="#ffc1e2"/><circle cx="50" cy="78" r="30" fill="#ffd23f"/><path d="M0 78h100v22H0z" fill="#d0246b"/><path d="M40 68v4M60 68v4" stroke="#7a2a00" stroke-width="5" stroke-linecap="round"/>',
  king:'<rect width="100" height="100" fill="#123a5c"/><circle cx="76" cy="22" r="9" fill="#d9fff1"/><path d="M-4 100L36 26l40 74z" fill="#1f8f86"/><path d="M36 26l12 22-10-4-8 8-6-4z" fill="#eafff8"/><path d="M44 100l30-46 34 46z" fill="#0b5c6a"/><path d="M26 100V84q10-14 20 0v16z" fill="#06202f"/><circle cx="32" cy="88" r="2.5" fill="#ffd23f"/><circle cx="40" cy="88" r="2.5" fill="#ffd23f"/>',
  turkish:'<rect width="100" height="100" fill="#1a7be0"/><path d="M18 40h64v34q-32 16-64 0z" fill="#e0245e"/><path d="M18 44l16 34M34 46l16 38M50 46L34 78M66 46L50 84M82 44L66 78M50 46l16 32" stroke="#ffe14d" stroke-width="3"/><ellipse cx="50" cy="40" rx="32" ry="10" fill="#fff"/><path d="M20 10l24 26M80 10L56 36" stroke="#7a4214" stroke-width="5" stroke-linecap="round"/><circle cx="44" cy="36" r="4" fill="#7a4214"/><circle cx="56" cy="36" r="4" fill="#7a4214"/>',
  canon:'<rect width="100" height="100" fill="#ff9f1c"/><path d="M0 74q25-8 50 0t50 0v26H0z" fill="#c9421f"/><path d="M26 66q-2-18 22-14-14-10-10-26 6-14 18-6 6 6-2 10-8-4-8 4 2 12 18 14 18 4 18 18-10 12-30 12T26 66z" fill="#fff"/><path d="M57 25l13 3-12 4z" fill="#d81e5b"/><circle cx="51" cy="25" r="2" fill="#191218"/>',
};
const art = s => `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[s.id]}</svg>`;

/* ---------- one play-through ---------- */
class Run {
  constructor(song, {bot = false, silent = false, speed = set.speed, tiles = set.tiles} = {}) {
    Object.assign(this, {song, bot, silent, density: tiles, combo: 0, maxCombo: 0, score: 0, count: {Perfect:0, Great:0, Good:0, Miss:0}, stars: 0, crowns: 0, earned: [], markHit: 0, markMiss: 0, parts: [], floats: [], flash: [0,0,0,0], pop: null, safeUntil: 0, hurt: 0});
    this.step = 60 / (song.bpm * speed) / 4;
    this.chart = Chart.build(song, tiles, speed);
    this.len = this.chart.len; this.lead = song.bar === 6 ? 12 : 16;
    this.lives = this.maxLives = LIVES;
    this.starts = [0]; for (let k = 0; k < LAPS; k++) this.starts.push(this.starts[k] + this.len * this.step / LAP_UP ** k);
    this.tiles = [];
    for (let k = 0; k < LAPS; k++) for (const t of this.chart.tiles) this.tiles.push({...t, s: t.s + k*this.len, state: 0, fill01: 0});
    this.tiles.forEach(t => { t.at = this.timeOf(t.s); t.end = this.timeOf(t.s + t.hold + (t.hold && this.chart.tall)); });
    this.back = [];
    for (let k = 0; k < LAPS; k++) { const o = k*this.len;
      const evs = [...this.chart.ev.map(e => ({...e, s: e.s + o})), ...this.chart.ghosts.map(n => ({s: n.s + o, i: song.lead, m: n.m, d: n.d, v: .6, lead: 1}))].sort((a, b) => a.s - b.s);
      for (const e of evs) this.back.push(e); }
    this.look = Chart.look(speed); this.tall = Chart.height(speed);
    this.late = this.look * (1 - LINE + this.tall * .6) / LINE;          // seconds after the line until a tile has left the screen
    this.special(); this.feverEnd = -Infinity;
    this.first = 0; this.sched = 0; this.botI = 0; this.t = -this.lead * this.step; this.on = false;
  }
  /* bonus tiles, placed differently in every round: gold = points, rainbow = double points for a while, heart = a life back */
  special() {
    let seed = 99; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let k = 0; k < LAPS; k++) {
      const free = this.tiles.filter(n => n.s >= k*this.len && n.s < (k+1)*this.len && !n.hold && !n.pair), N = free.length;
      const put = (i, kind) => { while (i < N && free[i].kind) i++; if (free[i]) free[i].kind = kind; };
      put(Math.floor(N*(.2 + rnd()*.2)), 'rainbow'); put(Math.floor(N*(.55 + rnd()*.2)), 'heart');
      for (let i = 2 + Math.floor(rnd()*3); i < N; i += 5 + Math.floor(rnd()*4)) put(i, 'gold');
    }
  }
  get tier() { return Math.min(3, Math.floor(this.combo / 15)); }         // streak level: 1×, 2×, 3×, 4× points
  get fever() { return this.t < this.feverEnd; }
  bonus(n) {
    const plus = n.kind === 'gold' ? 20 : n.kind === 'rainbow' ? 10 : this.lives < this.maxLives && !set.safe ? 0 : 15; let label = '+' + plus * (this.fever ? 2 : 1);
    this.score += plus * (this.fever ? 2 : 1);
    if (n.kind === 'heart' && !plus) { this.lives++; label = '+1 heart'; }
    if (n.kind === 'rainbow') { this.feverEnd = this.t + FEVER; this.say('Rainbow! Double points', this.t); }
    this.floats.push({text: label, l: n.l + .5, y: clamp(LINE + (this.pos - n.s) * this.step / this.look * LINE, .2, .92), t: this.t, kind: n.kind});
    if (!this.silent) [12, 19, 24].forEach((up, i) => Synth.play('bell', n.m + up, Synth.ctx.currentTime + i*.06, .5, .28, 1));
  }
  lapOf(s) { return clamp(Math.floor(s / this.len), 0, LAPS - 1); }
  timeOf(s) { if (s < 0) return s * this.step; const k = this.lapOf(s); return this.starts[k] + (s - k*this.len) * this.step / LAP_UP ** k; }
  stepAt(t) { if (t < 0) return t / this.step; let k = 0; while (k < LAPS - 1 && t >= this.starts[k+1]) k++; return k*this.len + (t - this.starts[k]) * LAP_UP ** k / this.step; }
  stepSec(s) { return this.step / LAP_UP ** this.lapOf(s); }

  begin() {
    const c = Synth.ctx; this.lat = Math.min(.3, c.outputLatency || c.baseLatency || 0);
    this.auto = set.auto || this.lat > .08;                            // Bluetooth is too slow for notes on taps: play them on the beat
    this.t0 = c.currentTime + .15 + this.lead * this.step; this.est = c.currentTime; this.last = performance.now(); this.on = true;
    const beat = this.song.bar === 6 ? 6 : 4;
    for (let s = -this.lead; s < 0; s += beat) Synth.play('r', 0, this.t0 + s*this.step, .1, .6);
    this.timer = setInterval(() => this.feed(), 30); this.feed();
  }
  feed() {                                                             // schedule the backing a little ahead of time
    if (!this.on) return; const until = Synth.ctx.currentTime + .25;
    for (let e; (e = this.back[this.sched]) && this.t0 + this.timeOf(e.s) < until; this.sched++)
      Synth.play(e.i, e.m, this.t0 + this.timeOf(e.s), e.d * this.stepSec(e.s), e.v, e.lead);
    if (this.auto || this.bot) for (let n; (n = this.tiles[this.botI]) && this.t0 + n.at < until; this.botI++) this.sound(n, this.t0 + n.at);
  }
  sound(n, when) { return Synth.play(this.song.lead, n.m, when, Math.max(n.d * this.stepSec(n.s), .16), n.fill ? .5 : .85, 1); }
  tick(dt) {
    if (this.silent) this.t += dt;
    else { const now = performance.now(), raw = Synth.ctx.currentTime;                // smooth the audio clock for steady scrolling
      this.est += (now - this.last) / 1000; this.last = now; const off = raw - this.est;
      this.est = Math.abs(off) > .06 ? raw : this.est + off * .08; this.t = this.est - this.t0 - this.lat - set.offset / 1000; }
    const t = this.t; this.pos = this.stepAt(t);
    const unit = geom(this, 1);
    for (let i = this.first; i < this.tiles.length; i++) { const n = this.tiles[i]; if (n.at > t + this.look * 1.5) break;
      if (n.state === 0) { if (this.bot && t >= n.at) this.hit(n, 0); else if (t > this.late + (n.hold ? n.end - this.look*this.tall/LINE : n.at)) this.miss(n); }
      if (n.state === 2 && n.to != null && n.touch) {              // the finger must slide along with a leaning tile
        const f = n.touch, [y0, y1] = tileY(this, n, f.H, geom(this, f.H)); n.away = Math.abs(f.x / (f.W/4) - .5 - tileX(n, f.y, y0, y1)); n.off = n.away > .95 ? n.off + dt : 0;
        if (n.off > .15) { this.drop(n); this.pop = {word: 'Slide!', t}; } }
      if (n.state === 2) {                                                // a hold fills up to the finger and is done when the tile's far end gets there
        const [y0, y1] = tileY(this, n, 1, unit), f = clamp((n.cy - y1) / (y0 - y1), 0, 1); n.from ??= f;
        { const p = Math.max(0, f - n.from) * 12 * (n.end - n.at) * (this.fever ? 2 : 1); n.from = Math.max(f, n.from); this.score += p; n.got = (n.got || 0) + p; } n.fill01 = f;
        if (f >= 1) { n.state = 3; const slid = n.to != null && n.touch && n.away < .5;          // standing still is fine, sliding along pays extra
        this.finishHold(n, slid ? 10 : 5, slid ? 'Slide ' : ''); this.burst(n.to ?? n.l, n); } } }
    while (this.first < this.tiles.length && this.tiles[this.first].end < t - 2) this.first++;
    /* six marks along the way: three stars in round one, then a crown per round. Each needs half the tiles since the last mark */
    const lap = this.pos / this.len, reached = clamp(lap < 1 ? Math.floor(lap * 3) : 2 + Math.floor(lap), 0, 6);
    while (this.earned.length < reached) { const c = this.count, hit = c.Perfect + c.Great + c.Good, h = hit - this.markHit, m = c.Miss - this.markMiss, got = h > 0 && h >= m, star = this.earned.length < 3;
      this.markHit = hit; this.markMiss = c.Miss; this.earned.push(got); if (!got) continue;
      if (star) { this.stars++; this.say(this.stars === 3 ? 'Three stars! Faster!' : 'Star!', t); } else { this.crowns++; this.say('Crown!', t); } }
    if (this.pos >= this.len * LAPS + 4) this.finish?.(true);
  }
  say(big, t) { this.shout = {text: big, t}; }
  /* touch = {x, y, W, H} in pixels, or null for a key press.
     Any tile you can see can be played by touching it, with a thin margin for fingertips. Everywhere else is a wrong tap. */
  press(lane, touch) {
    const t = this.t, k = touch && geom(this, touch.H), lw = touch && touch.W/4, mx = lw*.1, below = 14, above = touch && 14 + touch.H * LINE / this.look * .06;   // tiles keep falling while a finger lands, so allow more above them
    let pick = null, near = 1e9, close = false;
    for (let i = this.first; i < this.tiles.length; i++) { const n = this.tiles[i]; if (n.at > t + this.look * 1.5) break;
      let gap = 1e9;                                                     // 0 = finger on the tile, else distance to it
      if (touch) { const [y0, y1] = tileY(this, n, touch.H, k), tx = tileX(n, touch.y, y0, y1), dx = Math.max(tx*lw - touch.x, touch.x - (tx+1)*lw, 0), dy = Math.max((y0 - touch.y) * below / above, touch.y - y1, 0);
        if (dx <= mx && dy <= below) gap = dx + dy; }
      const inLane = !touch && n.l === lane && n.at < t + .45;             // keys have no position: the right lane at about the right time
      if (n.state === 0) { const d = gap < 1e9 ? gap : inLane ? 1e6 + n.at : 1e9; if (d < near) { near = d; pick = n; } }
      else if (n.state !== 5 && (n.hold ? gap === 0 || (!touch && n.l === lane && t < n.end + .2) : t - n.when < .2 && (gap < 1e9 || (!touch && n.l === lane)))) close = true;   // a finger bouncing on a tile just played, or back on a long one
    }
    this.flash[pick ? pick.l : lane] = 1;
    if (pick) { pick.touch = touch; pick.off = 0; pick.cy = touch ? clamp(touch.y / touch.H, .1, .95) : LINE; this.hit(pick, t - pick.at); return pick; }
    if (t <= 0 || close) return;                                         // the count-in and bounces are free
    this.combo = this.topTier = 0; this.wrong = {lane, t}; this.pop = {word: 'Wrong', t}; if (!this.silent) Synth.thud();
    if (set.safe || t < this.safeUntil) return; this.safeUntil = t + .15;   // one slip with two fingers costs one heart
    this.hurt = 1; if (--this.lives <= 0) this.finish?.(false);
  }
  hit(n, off) {
    this.pos = this.stepAt(this.t); const a = Math.abs(off), word = a < .09 ? 'Perfect' : a < .18 ? 'Great' : 'Good';
    this.count[word]++; this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.score += {Perfect:3, Great:2, Good:1}[word] * (1 + this.tier) * (this.fever ? 2 : 1); const up = this.tier;
    if (up > (this.topTier || 0)) this.say(`${up + 1}× points!`, this.t); this.topTier = up; if (n.kind) this.bonus(n);
    this.pop = {word, t: this.t}; n.state = n.hold ? 2 : 3; n.cy ??= LINE; n.from = null; n.when = this.t; this.flash[n.l] = 1; this.burst(n.l, n);
    if (!this.silent && !this.auto && !this.bot) n.voice = this.sound(n, this.t0 + n.at);
  }
  /* letting go early costs nothing: a hold simply earns points for as long as it was held, plus a bonus at the end */
  release(n) { if (n.state !== 2) return; if (n.fill01 > .9) { n.state = 3; this.finishHold(n, 5, ''); } else this.drop(n); }
  drop(n) { n.state = 4; n.voice?.stop(0); this.finishHold(n, 0, ''); }
  finishHold(n, extra, word) {
    extra *= this.fever ? 2 : 1; this.score += extra; const got = Math.round((n.got || 0) + extra);
    if (got) this.floats.push({text: `${word}+${got}`, l: (n.to ?? n.l) + .5, y: LINE - .04, t: this.t});
  }
  miss(n) {
    n.state = 5; n.when = this.t; this.combo = this.topTier = 0; this.count.Miss++; this.pop = {word: 'Miss', t: this.t};
  }                                                                      // a missed tile only ends the streak; it never costs a heart
  burst(l, n) { if (calm) return; const y = Math.min(0, (this.pos - n.s) * this.step / this.look) * LINE / .4; for (let i = 0; i < 9; i++) this.parts.push({l: l + .5 + (Math.random()-.5)*.6, y, vx: (Math.random()-.5)*1.6, vy: -.2 - Math.random()*.7, a: 1, r: 2 + Math.random()*5, c: n.kind || this.fever ? PARTY[i % PARTY.length] : '#fff'}); if (this.parts.length > 140) this.parts.splice(0, 40); }
  end() { this.on = false; clearInterval(this.timer); Synth.hush(); }
}

/* ---------- drawing ---------- */
const backs = {};
function backdrop(k, W, H) {
  const id = `${k}|${W}|${H}`; if (backs[id]) return backs[id];
  if (Object.keys(backs).length > 12) for (const b in backs) delete backs[b];
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), [a, b] = PALS[k % PALS.length];
  const f = g.createLinearGradient(0, 0, W*.3, H); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.fillRect(0, 0, W, H);
  let s = 11 + k*7; const R = () => (s = (s*16807) % 2147483647) / 2147483647; R(); R();
  for (let i = 0; i < 13; i++) { const x = R()*W, y = R()*H, r = (.2 + R()*.4) * H*.6, q = R()*6.3; g.beginPath();
    for (let j = 0; j < 3; j++) g.lineTo(x + Math.cos(q + j*2.1 + R()*.6)*r, y + Math.sin(q + j*2.1 + R()*.6)*r);
    g.fillStyle = i % 3 ? `rgba(255,255,255,${.04 + R()*.08})` : 'rgba(0,0,30,.07)'; g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(R()*W, R()*H, 1 + R()*W*.005, 0, 7); g.fill(); }
  return backs[id] = c;
}
const starPath = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI/2 + i*Math.PI/5, k = i % 2 ? r*.46 : r; g.lineTo(x + Math.cos(q)*k, y + Math.sin(q)*k); } g.closePath(); };
const crownPath = (g, x, y, r) => { g.beginPath(); [[-1,.75],[-1,-.45],[-.45,.1],[0,-.85],[.45,.1],[1,-.45],[1,.75]].forEach(([a, b]) => g.lineTo(x + a*r, y + b*r)); g.closePath(); };
const heart = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y + r*.9); g.bezierCurveTo(x - r*1.7, y - r*.2, x - r*.7, y - r*1.3, x, y - r*.35); g.bezierCurveTo(x + r*.7, y - r*1.3, x + r*1.7, y - r*.2, x, y + r*.9); };
const LINE = Chart.LINE;
const geom = (run, H) => { const px = H*LINE / run.look * run.step; return {px, th: H * run.tall}; };
/* left edge, in lanes, of a tile at height y; only leaning tiles change with height */
const tileX = (n, y, y0, y1) => n.to == null ? n.l : n.l + (n.to - n.l) * clamp((y1 - y) / (y1 - y0), 0, 1);
const tileY = (run, n, H, g) => { const bottom = H*LINE + g.th*.4 + (run.pos - n.s) * g.px; return [bottom - g.th - n.hold*g.px, bottom]; };

/* a hold that leans into the next lane */
function slide(g, run, n, y0, y1, lw, th, u, party) {
  const X = y => tileX(n, y, y0, y1)*lw, slab = (a, b) => { g.beginPath(); g.moveTo(X(b) + u, b); g.lineTo(X(a) + u, a); g.lineTo(X(a) + lw - u, a); g.lineTo(X(b) + lw - u, b); g.closePath(); };
  slab(y0, y1);
  if (n.state === 5) { g.fillStyle = 'rgba(70,70,90,.7)'; return g.fill(); }
  const f = g.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, '#c026b8'); f.addColorStop(1, '#5b35e0');
  g.globalAlpha = n.state === 0 ? 1 : n.state === 2 ? .75 : .3; g.fillStyle = party && n.state === 0 ? party : f; g.fill(); g.globalAlpha = 1;
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2*u; if (n.state === 0) g.stroke();
  if (n.state === 2 || n.state === 3) { const top = Math.max(y0, y1 - n.fill01*(y1 - y0)); slab(top, y1); g.fillStyle = n.state === 2 ? 'rgba(255,214,255,.85)' : 'rgba(255,214,255,.35)'; g.fill();
    if (n.state === 2) { g.beginPath(); g.ellipse(X(top) + lw/2, top, lw*.42, lw*.2, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); } }
  if (n.state > 2) return;
  const mid = y => X(y) + lw/2, a = y0 + 16*u, b = y1 - th*.45; g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3*u; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(mid(b), b); g.lineTo(mid(a), a); g.stroke();
  const tilt = Math.atan2(X(y0) - X(y1), y1 - y0);                         // arrows point the way to slide
  for (let y = b, i = 0; y > a; y -= 52*u, i++) { g.save(); g.translate(mid(y), y); g.rotate(tilt); g.beginPath(); const s = (i ? 5 : 11)*u; g.moveTo(-s, s); g.lineTo(0, -s*.6); g.lineTo(s, s); i ? g.fill() : g.stroke(); g.restore(); }
}
const PARTY = ['#ff4d6d','#ff9f1c','#ffe14d','#3ddc84','#35c4ee','#b77bff'];
const TIER = [['#0b0b13','#0b0b13'],['#4a22c9','#1d0b66'],['#c4168f','#5c0650'],['#ff5a1f','#a3110a']];   // tile colour for each streak level
const rainbow = (g, y0, y1, shift) => { const f = g.createLinearGradient(0, y0, 0, y1); for (let i = 0; i <= 6; i++) f.addColorStop(i/6, `hsl(${(i*60 + shift) % 360},95%,58%)`); return f; };
function paint(g, W, H, run, dt, hud, top = 0) {
  const lap = run.lapOf(Math.max(0, run.pos)), lw = W/4, k = geom(run, H), line = H*LINE, u = Math.min(W, H*.62) / 400;
  g.drawImage(backdrop(run.song.pal + lap, W, H), 0, 0);
  for (let l = 0; l < 4; l++) { if (run.flash[l] > .02) { g.fillStyle = `rgba(255,255,255,${run.flash[l]*.3})`; g.fillRect(l*lw, 0, lw, H); run.flash[l] *= Math.exp(-dt*9); } }
  if (run.wrong && run.t - run.wrong.t < .4) { g.fillStyle = 'rgba(232,23,63,.8)'; g.fillRect(run.wrong.lane*lw, 0, lw, H); }
  g.fillStyle = 'rgba(255,255,255,.5)'; for (let l = 1; l < 4; l++) g.fillRect(l*lw - 1*u, 0, 2*u, H);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, line - 1.5*u, W, 3*u);

  const spin = calm ? 0 : (run.t + 99) * 150, party = run.fever ? rainbow(g, 0, H, spin) : null, [c0, c1] = TIER[run.tier];
  if (party) { g.globalAlpha = .28; g.fillStyle = party; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  for (let i = run.first; i < run.tiles.length; i++) {
    const n = run.tiles[i], [y0, y1] = tileY(run, n, H, k); if (y1 < 0) break; if (y0 > H) continue;
    const x = n.l*lw, h = y1 - y0;
    if (n.to != null) { slide(g, run, n, y0, y1, lw, k.th, u, party); continue; }
    if (n.state === 0 || n.state === 5) {
      if (n.hold) { const f = g.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, '#2aa8ff'); f.addColorStop(.75, '#0b2a63'); f.addColorStop(1, '#0a0a12'); g.fillStyle = f; }
      else { const f = n.kind === 'rainbow' ? rainbow(g, y0, y1, spin) : g.createLinearGradient(0, y0, 0, y1);
        if (n.kind !== 'rainbow') { const [a, b] = n.kind === 'gold' ? ['#fff2a1','#ffab00'] : n.kind === 'heart' ? ['#ff9ac0','#ff2d6f'] : [c0, c1]; f.addColorStop(0, a); f.addColorStop(1, b); }
        g.fillStyle = f; }
      if (party && !n.kind) g.fillStyle = party;
      if (n.state === 5) g.fillStyle = 'rgba(70,70,90,.7)';
      g.fillRect(x + u, y0, lw - 2*u, h - 2*u);
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x + u, y0, lw - 2*u, 3*u);
      if (n.state === 0 && (n.kind || party || run.tier)) { g.strokeStyle = '#fff'; g.lineWidth = (n.kind ? 4 : 2)*u; g.strokeRect(x + 3*u, y0 + 2*u, lw - 6*u, h - 5*u); }
      if (n.kind && n.state === 0) { const cx = x + lw/2, cy = (y0 + y1)/2, r = lw*.26*(calm ? 1 : 1 + .08*Math.sin(run.t*9));
        (n.kind === 'heart' ? heart : starPath)(g, cx, cy, n.kind === 'heart' ? r*.8 : r); g.lineJoin = 'round'; g.lineWidth = 5*u; g.strokeStyle = 'rgba(40,10,40,.75)'; g.stroke(); g.fillStyle = '#fff'; g.fill(); }
      if (n.hold) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x + lw/2 - 1.5*u, y0 + 14*u, 3*u, h - k.th*.6 - 14*u); g.beginPath(); g.arc(x + lw/2, y1 - k.th*.5, lw*.13, 0, 7); g.fill(); }
    } else if (n.hold && n.state !== 5) {                                // held: a bright dome rises up the tile
      g.fillStyle = n.state === 4 ? 'rgba(10,10,25,.35)' : 'rgba(10,30,90,.55)'; g.fillRect(x + u, y0, lw - 2*u, h);
      const top = Math.max(y0 + lw*.3, y1 - n.fill01*h); g.fillStyle = n.state === 4 ? 'rgba(255,255,255,.25)' : 'rgba(150,235,255,.9)';
      g.beginPath(); g.moveTo(x + u, y1); g.lineTo(x + u, top); g.ellipse(x + lw/2, top, lw/2 - u, Math.min(lw*.3, top - y0 + 1), 0, Math.PI, 0); g.lineTo(x + lw - u, y1); g.fill();
    } else { const a = clamp(1 - (run.t - n.when)*3.2, 0, 1); if (a) { g.fillStyle = `rgba(255,255,255,${a*.75})`; const s = (1-a)*lw*.12; g.fillRect(x + s, y0 + s, lw - 2*s, h - 2*s); } }
  }
  for (const p of run.parts) { p.l += p.vx*dt; p.y += p.vy*dt; p.vy += 1.5*dt; p.a -= dt*2; if (p.a > 0) { g.globalAlpha = p.a; g.fillStyle = p.c; g.beginPath(); g.arc(p.l*lw, line + p.y*H*.4, p.r*u, 0, 7); g.fill(); } }
  g.globalAlpha = 1; run.parts = run.parts.filter(p => p.a > 0);
  if (hud && !set.safe && !run.bot && run.lives === 1 && run.maxLives > 1) { const e = g.createLinearGradient(0, 0, W, 0), a = calm ? .5 : .4 + .2*Math.sin(run.t*6); [[0,a],[.16,0],[.84,0],[1,a]].forEach(([p, q]) => e.addColorStop(p, `rgba(232,23,63,${q})`)); g.fillStyle = e; g.fillRect(0, 0, W, H); }   // last heart
  if (run.hurt > .02) { g.fillStyle = `rgba(232,23,63,${run.hurt*.45})`; g.fillRect(0, 0, W, H); run.hurt *= Math.exp(-dt*5); }
  if (!hud) return;

  /* progress: three stars for the first round, then a crown for each faster round */
  const y = top + 26*u, x0 = 62*u, x1 = W - 62*u, prog = clamp(run.pos / run.len, 0, LAPS);
  const f = prog <= 1 ? prog*.5 : .5 + (prog - 1)/6;
  g.fillStyle = 'rgba(0,0,30,.3)'; g.fillRect(x0, y - 3*u, x1 - x0, 6*u); g.fillStyle = '#ffe14d'; g.fillRect(x0, y - 3*u, (x1 - x0)*f, 6*u);
  for (let i = 1; i < 7; i++) { const on = run.earned[i-1], x = x0 + (x1 - x0)*i/6; (i <= 3 ? starPath : crownPath)(g, x, y, (i <= 3 ? 12 : 9)*u);
    g.fillStyle = on ? '#ffe14d' : '#dfe6f5'; g.strokeStyle = 'rgba(0,0,40,.55)'; g.lineWidth = 2.5*u; g.stroke(); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const text = (s, x, y, size, fill = '#fff') => { g.font = `${size}px "Lilita One", "Arial Black", sans-serif`; g.lineWidth = size*.16; g.strokeStyle = 'rgba(8,10,40,.75)'; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); };
  text(Math.floor(run.score), W/2, top + 82*u, 50*u);
  if (run.bot) text('Demo', W/2, top + 122*u, 20*u, '#ffe14d');
  else if (!set.safe) for (let i = 0; i < run.maxLives; i++) { heart(g, W/2 + (i - (run.maxLives-1)/2)*24*u, top + 122*u, 9*u); g.fillStyle = i < run.lives ? '#ff3d6e' : 'rgba(0,0,30,.35)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5*u; g.stroke(); }
  if (run.pop && run.t - run.pop.t < .5) { const a = run.t - run.pop.t, s = calm ? 1 : 1 + .3*Math.exp(-a*18); g.globalAlpha = clamp((.5 - a)*5, 0, 1);
    text(run.pop.word, W/2, top + 172*u, 36*u*s, {Perfect:'#ffe14d', Great:'#7dffce', Good:'#fff', Miss:'#dfe6f5', Wrong:'#fff'}[run.pop.word]); if (run.combo > 4) text(`${run.combo} in a row`, W/2, top + 206*u, 21*u); g.globalAlpha = 1; }
  const times = (1 + run.tier) * (run.fever ? 2 : 1); if (times > 1) text(times + '×', W - 34*u, top + 82*u, 30*u, '#ffe14d');
  if (party) { g.fillStyle = 'rgba(0,0,30,.35)'; g.fillRect(x0, top + 44*u, x1 - x0, 7*u); g.fillStyle = rainbow(g, 0, H, spin*3); g.fillRect(x0, top + 44*u, (x1 - x0) * clamp((run.feverEnd - run.t)/FEVER, 0, 1), 7*u); }
  run.floats = run.floats.filter(f => run.t - f.t < .9);
  for (const f of run.floats) { const a = run.t - f.t; g.globalAlpha = clamp((.9 - a)*3, 0, 1); text(f.text, clamp(f.l*lw, 60*u, W - 60*u), f.y*H - (calm ? 0 : a*70*u) , 30*u, f.kind === 'heart' ? '#ffb3cf' : '#ffe14d'); g.globalAlpha = 1; }
  if (run.shout && run.t - run.shout.t < 1.3) text(run.shout.text, W/2, top + 242*u, 27*u, '#ffe14d');
  if (run.t < 0 && run.on) { const n = Math.ceil(-run.pos / (run.song.bar === 6 ? 6 : 4)); if (n > 0) text(n, W/2, H*.45, 110*u); }
}

/* ---------- canvases ---------- */
function fit(c) { const d = Math.min(devicePixelRatio || 1, 2), r = c.getBoundingClientRect(), w = Math.round(r.width*d), h = Math.round(r.height*d); if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } return c.getContext('2d', {alpha: false}); }
const stage = $('stage'), show = $('show'); let run = null, demo = null, paused = false, last = 0, safeTop = 0;
const newDemo = () => { demo = new Run(SONGS[0], {bot: true, silent: true, speed: 1, tiles: 1}); demo.t = 5; };
newDemo();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (run) { const g = fit(stage); if (run.on && !paused) run.tick(dt); if (run) paint(g, stage.width, stage.height, run, paused ? 0 : dt, $('done').hidden, safeTop); }
  else if (!calm || !demo.shown) { const g = fit(show); demo.tick(calm ? .01 : dt); paint(g, show.width, show.height, demo, dt, false); demo.shown = 1; if (demo.pos > demo.len) newDemo(); }
  requestAnimationFrame(frame);
}

/* ---------- starting, pausing, finishing ---------- */
const panel = (id) => ['ready','pause','done'].forEach(p => $(p).hidden = p !== id);
let song = null, bot = false, token = 0;
function open(s, asDemo = false) {
  song = s; bot = asDemo; $('game').hidden = false; document.documentElement.classList.add('playing'); safeTop = (parseFloat(getComputedStyle($('safe')).height) || 0) * Math.min(devicePixelRatio || 1, 2); prepare();
}
async function prepare() {
  const my = ++token; run?.end(); paused = false; Synth.init(); Synth.ctx.resume();
  run = new Run(song, {bot}); run.finish = finish; run.pos = run.stepAt(run.t);
  $('rTitle').textContent = song.title; $('rInfo').textContent = info(run); $('start').disabled = true; levels($('rLevels')); panel('ready');
  $('rLevels').hidden = bot;
  const bells = run.tiles.filter(n => n.kind).flatMap(n => [12, 19, 24].map(up => ['bell', n.m + up]));
  const list = [...bells, ['r',0],['k',0],['s',0], ...run.back.map(e => [e.i, e.m]), ...run.chart.tiles.map(n => [song.lead, n.m])];
  await Synth.load(list, p => { if (my === token) $('start').textContent = p < 1 ? `Tuning ${Math.round(p*100)}%` : 'Start'; });
  if (my === token) { $('start').disabled = false; $('start').textContent = bot ? 'Listen' : 'Start'; $('start').focus({preventScroll: true}); }
}
const info = r => `${levelName()} · ${r.chart.tiles.length} tiles a round, about ${r.chart.nps.toFixed(1)} a second`;
$('start').onclick = async () => { panel(); await Synth.ctx.resume(); run.begin(); };
function pause() { if (!run?.on || paused) return; paused = true; Synth.ctx.suspend(); letGo(); panel('pause'); $('resume').focus(); }
$('resume').onclick = async () => { panel(); await Synth.ctx.resume(); run.last = performance.now(); paused = false; };
const again = () => { Synth.ctx.resume(); prepare(); };
$('restart').onclick = $('again').onclick = again;
function quit() { token++; run?.end(); Synth.ctx?.resume(); run = null; paused = false; $('game').hidden = true; document.documentElement.classList.remove('playing'); list(); }
document.querySelectorAll('.quit').forEach(b => b.onclick = quit);
$('pauseBtn').onclick = () => run?.on ? pause() : quit();
document.addEventListener('visibilitychange', () => document.hidden && pause());

function finish(won) {
  const r = run; r.end(); letGo(); const c = r.count, total = c.Perfect + c.Great + c.Good + c.Miss, score = Math.floor(r.score), key = bestKey(song.id), old = best[key];
  const record = !r.bot && !set.safe && score > (old?.score || 0);
  if (record) best[key] = {score, stars: Math.max(r.stars, old?.stars || 0), crowns: Math.max(r.crowns, old?.crowns || 0)};
  else if (!r.bot && !set.safe && old) best[key] = {...old, stars: Math.max(r.stars, old.stars), crowns: Math.max(r.crowns, old.crowns)};
  store.set('best3', best);
  $('dTitle').textContent = won ? 'All rounds cleared' : r.stars === 3 ? 'Song finished' : r.stars ? 'So close' : 'Out of hearts';
  $('dMarks').innerHTML = marks(r.stars, r.crowns); $('dScore').textContent = score.toLocaleString();
  $('dBest').textContent = r.bot ? 'That was the demo. Your turn.' : set.safe ? 'Practice mode: scores are not saved' : record ? 'New best score' : `Best ${(old?.score || 0).toLocaleString()}`;
  $('dStats').innerHTML = [['Perfect', c.Perfect], ['Great', c.Great], ['Good', c.Good], ['Missed', c.Miss], ['Best streak', r.maxCombo], ['Tiles hit', total ? Math.round((total - c.Miss)/total*100) + '%' : '–']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  offerScore(!r.bot && !set.safe && levelOf() >= 0 && score > 0 ? {song: song.id, level: levelOf(), score, stars: r.stars, crowns: r.crowns} : null, r.bot);
  bot = false; setTimeout(() => { if (run === r) { panel('done'); $('again').focus({preventScroll: true}); } }, won ? 600 : 700);
}

/* ---------- shared leaderboard ---------- */
const player = store.get('player', null) || (() => { const id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); store.set('player', id); return id; })();
let myName = store.get('name', ''), pending = null, asked = 0;
async function api(opts, query = '') {
  let r, d; try { r = await fetch('api/scores' + query, {...opts, signal: AbortSignal.timeout?.(12000)}); d = await r.json(); } catch { throw Error('Could not reach the leaderboard'); }
  if (!r.ok) throw Error(d.error || 'Could not reach the leaderboard'); return d;
}
/* names come from other people: always written as text, never as HTML */
function drawBoard(el, d, max) {
  el.replaceChildren(...d.top.slice(0, max).map((p, i) => { const li = document.createElement('li'); if (p.me) li.className = 'me';
    [['b', i + 1], ['span', p.name + (p.me ? ' (you)' : '')], ['strong', p.score.toLocaleString()]].forEach(([t, v]) => { const x = document.createElement(t); x.textContent = v; li.append(x); });
    li.children[1].insertAdjacentHTML('beforeend', marks(p.stars, p.crowns)); return li; }));
}
function offerScore(entry, demo) {
  pending = entry; asked++; $('dBoard').replaceChildren(); $('nameForm').hidden = !entry || !!myName; $('rename').hidden = true; $('retry').hidden = true; $('playerName').value = myName;
  $('dRank').textContent = entry ? (myName ? 'Saving your score…' : 'Add your score to the leaderboard') : demo ? '' : set.safe ? '' : 'Custom speed or tiles: not on the leaderboard';
  if (entry && myName) send();
}
async function send() {
  const my = asked, e = pending; $('nameForm').hidden = true; $('retry').hidden = true; $('dRank').textContent = 'Saving your score…';
  try { const d = await api({method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({...e, name: myName, player})}); if (my !== asked) return;
    drawBoard($('dBoard'), d, 5); $('dRank').textContent = `${myName}, you are number ${d.me.rank} of ${d.count} on ${levelName()}` + (d.me.score > e.score ? `, with your best of ${d.me.score.toLocaleString()}` : ''); $('rename').hidden = false;
  } catch (x) { if (my === asked) { $('dRank').textContent = x.message; $('retry').hidden = false; if (/name/.test(x.message)) $('nameForm').hidden = false; } }
}
$('nameForm').onsubmit = e => { e.preventDefault(); const v = $('playerName').value.trim(); if (!v || !pending) return; myName = v; store.set('name', v); $('playerName').blur(); send(); };
$('retry').onclick = send;
$('rename').onclick = () => { $('nameForm').hidden = false; $('rename').hidden = true; $('playerName').focus(); };

const view = {song: SONGS[0].id, level: 1}; let looked = 0;
$('bSong').innerHTML = SONGS.map(s => `<option value="${s.id}">${s.title}</option>`).join('');
async function look() {
  const my = ++looked; $('bSong').value = view.song; $('bLevels').innerHTML = LEVELS.map((l, i) => `<button type="button" data-i="${i}" aria-pressed="${i === view.level}">${l.name}</button>`).join('');
  $('bNote').textContent = 'Loading scores…'; $('bList').replaceChildren(); $('forget').hidden = !myName; $('forget').textContent = 'Remove all my scores';
  try { const d = await api({headers: {'x-player': player}}, `?song=${view.song}&level=${view.level}`); if (my !== looked) return; drawBoard($('bList'), d, 20);
    $('bNote').textContent = !d.count ? 'No scores yet. Be the first.' : d.me && d.me.rank > 20 ? `You are number ${d.me.rank} of ${d.count}, with ${d.me.score.toLocaleString()}` : `${d.count} ${d.count === 1 ? 'player' : 'players'}`;
  } catch (x) { if (my === looked) $('bNote').textContent = x.message; }
}
function openBoard(s) { if (s) view.song = s; if (levelOf() >= 0) view.level = levelOf(); $('board').showModal(); look(); }
$('bSong').onchange = e => { view.song = e.target.value; look(); };
$('bLevels').onclick = e => { if (e.target.dataset.i) { view.level = +e.target.dataset.i; look(); $('bLevels').children[view.level].focus(); } };
$('forget').onclick = async () => { const b = $('forget'); if (b.textContent !== 'Tap again to remove them') return b.textContent = 'Tap again to remove them';
  try { await api({method: 'DELETE', headers: {'x-player': player}}); myName = ''; store.set('name', ''); look(); } catch (x) { $('bNote').textContent = x.message; } };
$('bClose').onclick = () => $('board').close(); $('scores').onclick = () => openBoard();
$('board').onclick = e => { if (e.target === $('board')) $('board').close(); };
$('invite').onclick = async () => { const url = location.origin + location.pathname, text = 'Can you beat my score on Tile Tunes?';
  try { if (navigator.share) return await navigator.share({title: 'Tile Tunes', text, url}); await navigator.clipboard.writeText(url); $('invite').textContent = 'Link copied'; setTimeout(() => $('invite').textContent = 'Invite a friend', 2000); } catch {} };

/* ---------- touch and keys ---------- */
const fingers = new Map();
const letGo = () => { fingers.forEach(n => n && run?.release(n)); fingers.clear(); };
stage.addEventListener('pointerdown', e => {
  e.preventDefault(); if (!run?.on || paused || run.bot) return;
  const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  fingers.set(e.pointerId, run.press(clamp(Math.floor(x / r.width * 4), 0, 3), {x, y, W: r.width, H: r.height}));
});
stage.addEventListener('pointermove', e => { const n = fingers.get(e.pointerId); if (!n?.touch) return; const r = stage.getBoundingClientRect(); n.touch.x = e.clientX - r.left; n.touch.y = e.clientY - r.top; });
const up = id => { const n = fingers.get(id); fingers.delete(id); if (n) run?.release(n); };
['pointerup','pointercancel'].forEach(t => addEventListener(t, e => up(e.pointerId)));
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('touchstart', e => e.preventDefault(), {passive: false});
const KEYS = {KeyD:0, KeyF:1, KeyJ:2, KeyK:3, Digit1:0, Digit2:1, Digit3:2, Digit4:3};
addEventListener('keydown', e => { if (!run) return;
  if (e.code === 'Escape' || (e.code === 'Space' && run.on && !paused)) { e.preventDefault(); return paused ? $('resume').click() : run.on ? pause() : quit(); }
  if (e.code in KEYS && !e.repeat && run.on && !paused && !run.bot) fingers.set(e.code, run.press(KEYS[e.code], null)); });
addEventListener('keyup', e => up(e.code));

/* ---------- menu ---------- */
const STAR = '<svg viewBox="-13 -13 26 26"><path d="M0-12 3.4-4.2 11.8-3.6 5.4 1.9 7.4 10 0 5.6-7.4 10-5.4 1.9-11.8-3.6-3.4-4.2z"/></svg>', CROWN = '<svg viewBox="-13 -13 26 26"><path d="M-11 8V-5L-5 1 0-10 5 1 11-5V8z"/></svg>';
const marks = (s, c) => `<span class="marks" role="img" aria-label="${s} of 3 stars, ${c} of 3 crowns">${[1,2,3].map(i => `<i class="${s >= i ? 'on' : ''}">${STAR}</i>`).join('')}${[1,2,3].map(i => `<i class="${c >= i ? 'on' : ''}">${CROWN}</i>`).join('')}</span>`;
function levels(el) {
  el.innerHTML = LEVELS.map((l, i) => `<button type="button" data-i="${i}" aria-pressed="${i === levelOf()}">${l.name}</button>`).join('');
  el.onclick = e => { const i = e.target.dataset.i; if (i == null) return; Object.assign(set, {speed: LEVELS[i].speed, tiles: LEVELS[i].tiles}); save(); if (run) prepare(); el.querySelector(`[data-i="${i}"]`)?.focus(); };
}
function save() { store.set('settings', set); sync(); }
function sync() {
  levels($('mLevels')); $('speed').value = set.speed; $('tiles').value = set.tiles; $('offset').value = set.offset; $('safeMode').checked = set.safe; $('autoMode').checked = set.auto;
  $('speedOut').textContent = set.speed.toFixed(2) + '×'; $('tilesOut').textContent = TILE_WORDS[set.tiles]; $('offsetOut').textContent = (set.offset > 0 ? '+' : '') + set.offset + ' ms';
  $('levelNote').textContent = `${levelName()}: ${set.safe ? 'unlimited hearts' : LIVES + ' hearts. Only a tap outside the tiles costs a heart'}`; list();
}
$('speed').oninput = e => { set.speed = +e.target.value; save(); };
$('tiles').oninput = e => { set.tiles = +e.target.value; save(); };
$('offset').oninput = e => { set.offset = +e.target.value; save(); };
$('safeMode').onchange = e => { set.safe = e.target.checked; save(); };
$('autoMode').onchange = e => { set.auto = e.target.checked; save(); };
function list() {
  for (const kind of ['original','classic']) $(kind).innerHTML = SONGS.filter(s => s.kind === kind).map(s => { const b = best[bestKey(s.id)], c = Chart.build(s, set.tiles, set.speed);
    return `<li>${art(s)}<div><h3>${s.title}</h3><p>${s.tag}${s.by ? `<br>${s.by}` : ''}</p><p class="rate"><b>${c.nps.toFixed(1)}</b> tiles a second</p>${marks(b?.stars || 0, b?.crowns || 0)}</div><div class="go"><button type="button" class="play" data-id="${s.id}">Play</button><button type="button" class="hear" data-id="${s.id}" data-demo="1" aria-label="Listen to ${s.title}">Listen</button><button type="button" class="hear" data-board="${s.id}" aria-label="Scores for ${s.title}">Scores</button></div></li>`; }).join('');
}
document.querySelector('main').addEventListener('click', e => { const top = e.target.closest('[data-board]'); if (top) return openBoard(top.dataset.board); const b = e.target.closest('[data-id]'); if (b) open(SONGS.find(s => s.id === b.dataset.id), !!b.dataset.demo); });
$('quick').onclick = () => open(SONGS[0]);
sync(); requestAnimationFrame(frame);
window.TT = {get run() { return run; }, open, SONGS, geom, tileY};
}
