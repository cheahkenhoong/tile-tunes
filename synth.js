/* Every instrument is synthesised here into short buffers, so the game ships with no audio files. */
const Synth = (() => {
  let ctx, out, leadBus, backBus, cache = {}, noiseBuf;
  const live = new Set();
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function init() {
    if (ctx) return ctx;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}   // iPhone: play even with the silent switch on
    ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'});
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16;
    out = ctx.createGain(); out.gain.value = .85; out.connect(comp);
    const trim = ctx.createGain(), soft = ctx.createWaveShaper(), curve = new Float32Array(2049);   // keep peaks below clipping
    for (let i = 0; i < 2049; i++) { const x = i/1024 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a < .7 ? a : .7 + .25*Math.tanh((a - .7)/.25)); }
    trim.gain.value = .62; soft.curve = curve; comp.connect(trim); trim.connect(soft); soft.connect(ctx.destination);
    leadBus = ctx.createGain(); backBus = ctx.createGain(); leadBus.connect(out); backBus.connect(out);
    const rate = ctx.sampleRate, ir = ctx.createBuffer(2, rate * 1.4, rate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random()*2-1) * (1 - i/d.length) ** 3; }
    const rev = ctx.createConvolver(), wet = ctx.createGain(); rev.buffer = ir; wet.gain.value = .16;
    leadBus.connect(rev); rev.connect(wet); wet.connect(out);
    return ctx;
  }

  /* add one decaying sine partial, using a cheap recurrence instead of Math.sin per sample */
  function partial(d, rate, f, amp, decay, phase = 0) {
    if (f > rate * .45) return;
    const w = 2*Math.PI*f/rate, k = 2*Math.cos(w), g = Math.exp(-decay/rate);
    let a = Math.sin(phase - w), b = Math.sin(phase - 2*w), e = amp;
    for (let i = 0; i < d.length; i++) { const y = k*a - b; b = a; a = y; d[i] += y*e; e *= g; if (e < 1e-5) break; }
  }
  const edges = (d, rate, att, rel) => { const A = Math.max(1, att*rate|0), R = rel*rate|0;
    for (let i = 0; i < A; i++) d[i] *= i/A; for (let i = 0; i < R; i++) d[d.length-1-i] *= i/R; };
  const level = (d, peak) => { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < d.length; i++) d[i] *= peak/m; };

  const VOICES = {
    piano: [2.6, .6, (d, r, f) => { for (let n = 1; n < 13; n++) { const fn = n*f*Math.sqrt(1 + .0004*n*n);
        partial(d, r, fn, 1/n**1.25 * (n%7 ? 1 : .3), (.9 + .45*n) * (f/262)**.55, n); }
        for (let i = 0; i < r*.02; i++) d[i] += (Math.random()-.5) * .25 * (1 - i/(r*.02)); edges(d, r, .002, .3); }],
    pluck: [1.1, .6, (d, r, f) => { partial(d, r, f, 1, 4.5); partial(d, r, 2*f, .35, 7); partial(d, r, 3.93*f, .3, 16); partial(d, r, 9.2*f, .1, 40); edges(d, r, .002, .1); }],
    bell:  [2.0, .45, (d, r, f) => { [[1,1,2.2],[2,.6,3],[3,.25,4],[4.2,.35,6],[5.4,.2,9],[8.1,.1,16]].forEach(([n,a,k]) => partial(d, r, n*f, a, k, n)); edges(d, r, .002, .2); }],
    lead:  [2.6, .42, (d, r, f) => { for (const det of [.9965, 1.0035]) for (let n = 1; n < 15; n++) partial(d, r, n*f*det, 1/n * Math.exp(-n*f/3800), .35 + n*.22, n*det*3); edges(d, r, .008, .3); }],
    key:   [1.2, .5, (d, r, f) => { for (const det of [.998, 1.002]) for (let n = 1; n < 10; n++) partial(d, r, n*f*det, (n%2 ? 1 : .5)/n, 2.5 + n*1.4, n); edges(d, r, .003, .2); }],
    pad:   [4.2, .4, (d, r, f) => { for (const det of [.994, 1, 1.006]) for (let n = 1; n < 7; n++) partial(d, r, n*f*det, 1/n**1.5, .15, n*det*5); edges(d, r, .09, .8); }],
    cowbell:[.9, .5, (d, r, f) => { for (const q of [1, 1.504]) for (let n = 1; n < 12; n += 2) partial(d, r, n*f*q, (q>1?.7:1)/n**.8, 5 + n*1.5, n); edges(d, r, .001, .1); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i]*1.4); }],
    bass:  [1.6, .75, (d, r, f) => { for (let n = 1; n < 9; n++) partial(d, r, n*f, 1/n**1.3, 1.2 + n*.8, 0); edges(d, r, .003, .2); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i]*1.3); }],
    sub:   [1.4, .95, (d, r, f) => { partial(d, r, f, 1, 1.4); partial(d, r, 2*f, .4, 2); edges(d, r, .002, .3); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i]*4); }],
  };
  const noise = (d, r, amp, decay, hp) => { let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random()*2-1; d[i] += (hp ? w - last : w) * amp * Math.exp(-i/r*decay); last = w; } };
  const DRUMS = {
    k: [.4, .95, (d, r) => { let p = 0; for (let i = 0; i < d.length; i++) { const t = i/r; p += 2*Math.PI*(46 + 130*Math.exp(-t*32))/r; d[i] = Math.sin(p)*Math.exp(-t*9); } }],
    s: [.25, .55, (d, r) => { partial(d, r, 190, .7, 22); partial(d, r, 330, .4, 30); noise(d, r, .7, 18); }],
    c: [.25, .5, (d, r) => { for (const o of [0, .011, .023]) { const s = o*r|0; for (let i = s; i < d.length; i++) d[i] += (Math.random()*2-1)*Math.exp(-(i-s)/r*(o > .02 ? 20 : 160)); } }],
    h: [.06, .32, (d, r) => noise(d, r, .6, 70, 1)],
    o: [.22, .32, (d, r) => noise(d, r, .5, 16, 1)],
    j: [.14, .35, (d, r) => { noise(d, r, .4, 30, 1); [5200, 6700, 8100].forEach(f => partial(d, r, f, .3, 28)); }],
    r: [.07, .4, (d, r) => { partial(d, r, 820, .8, 60); partial(d, r, 1730, .5, 80); }],
  };

  function buffer(i, m) {
    const drum = DRUMS[i], base = drum ? 0 : Math.round(m/3)*3, id = i + base;
    if (!cache[id]) {
      const [len, peak, fn] = drum || VOICES[i], b = ctx.createBuffer(1, len*ctx.sampleRate|0, ctx.sampleRate), d = b.getChannelData(0);
      fn(d, ctx.sampleRate, hz(base)); level(d, peak); cache[id] = b;
    }
    return [cache[id], drum ? 1 : 2 ** ((m - base)/12)];
  }

  /* render every sound a song needs, yielding so the progress bar can move */
  async function load(list, progress) {
    const need = [...new Map(list.map(([i, m]) => [i + (DRUMS[i] ? 0 : Math.round(m/3)*3), [i, m]])).values()];
    let last = performance.now();
    for (let n = 0; n < need.length; n++) {
      buffer(...need[n]);
      if (performance.now() - last > 24) { progress((n+1)/need.length); await new Promise(r => setTimeout(r)); last = performance.now(); }
    }
    progress(1);
  }

  function play(i, m, when, dur, vel, lead) {
    const [buf, rate] = buffer(i, m), src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.playbackRate.value = rate; src.connect(g); g.connect(lead ? leadBus : backBus);
    when = Math.max(when, ctx.currentTime);
    g.gain.setValueAtTime(vel, when);
    const node = {stop(t) { t = Math.max(t, ctx.currentTime); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .05); try { src.stop(t + .35); } catch {} }};
    src.start(when);
    if (!DRUMS[i]) node.stop(when + dur);
    live.add(node); src.onended = () => { live.delete(node); g.disconnect(); };
    return node;
  }
  const hush = () => live.forEach(n => n.stop(0));
  /* tape-stop style thud when a tile is missed */
  function thud() { play('k', 0, 0, .3, .5); }
  return {init, load, play, hush, thud, get ctx() { return ctx; }};
})();
