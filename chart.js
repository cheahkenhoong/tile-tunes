/* Turns song data into (1) backing-track events and (2) playable tiles for a chosen density. */
const Chart = (() => {
  const PC = {C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const pitch = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); if (!m) throw Error('bad note ' + s);
    return 12*(+m[3]+1) + PC[m[1]] + (m[2]==='#') - (m[2]==='b'); };
  const Q = {'':[0,4,7], m:[0,3,7], '7':[0,4,7,10], m7:[0,3,7,10], maj7:[0,4,7,11]};
  const chord = s => { const m = /^([A-G])([#b]?)(.*)$/.exec(s); if (!m || !Q[m[3]]) throw Error('bad chord ' + s);
    return {root: PC[m[1]] + (m[2]==='#') - (m[2]==='b'), q: Q[m[3]]}; };
  const near = (pc, around) => { let m = around - 6; while (((m - pc) % 12 + 12) % 12) m++; return m; };

  /* Drum rows: k kick, s snare, c clap, h hat, o open hat, j sleigh bell, r rim. One 16-step string each. */
  const KITS = {
    trop:  [{r:'...x..x....x..x.'},{k:'x...x...x...x...',h:'..x...x...x...x.',r:'...x..x....x..x.'},{k:'x...x...x...x...',c:'....x.......x...',h:'x.x.x.x.x.x.x.x.',o:'..x...x...x...x.',r:'...x..x....x..x.'}],
    disco: [{k:'x...x...x...x...'},{k:'x...x...x...x...',c:'....x.......x...',o:'..x...x...x...x.'},{k:'x...x...x...x...',c:'....x.......x...',o:'..x...x...x...x.',h:'x.xxx.xxx.xxx.xx'}],
    pop:   [{c:'....x.......x...',h:'x...x...x...x...'},{k:'x......x..x.....',c:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},{k:'x...x...x...x..x',s:'....x.......x...',c:'....x.......x...',h:'x.x.x.x.x.x.x.x.',o:'......x.......x.'}],
    rock:  [{k:'x.......x.......',c:'....x.......x...'},{k:'x...x...x...x...',c:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},{k:'x.....x.x.....x.',s:'....x.......x...',c:'....x.......x...',o:'x...x...x...x...',h:'..x...x...x...x.'}],
    phonk: [{k:'x...............',h:'x.x.x.x.x.x.x.x.'},{k:'x..x..x.x..x..x.',c:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},{k:'x..x..x.x..x..x.',s:'....x.......x..x',c:'....x.......x...',h:'x.xxx.xxx.xxx.xx',o:'..x.......x.....'}],
    polka: [{h:'..x...x...x...x.'},{k:'x...x...x...x...',h:'..x...x...x...x.'},{k:'x...x...x...x...',s:'..x...x...x...x.',h:'x.x.x.x.x.x.x.x.'}],
    ballad:[{},{k:'x.........x.....',r:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},{k:'x.....x.x.x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'}],
    jingle:[{j:'x...x...x...x...'},{k:'x.......x.......',j:'x...x...x...x...'},{k:'x.......x.......',s:'....x.......x...',j:'x.x.x.x.x.x.x.x.'}],
    none:  [{},{},{}],
  };

  function flatten(song) {
    const mel = [], ev = [], bars = []; let at = 0;
    const B = song.bar;
    song.order.forEach(ref => {
      const [name, tr] = ref.split('+'), sec = song.sections[name], up = +(tr||0);
      sec.m.forEach((str, i) => {
        let s = at;
        for (const tok of str.trim().split(/\s+/)) {
          const k = tok.lastIndexOf('.'), n = tok.slice(0, k), d = +tok.slice(k+1);
          if (n !== 'r') mel.push({s, d, m: pitch(n) + up, hot: sec.d === 2});
          s += d;
        }
        if (s - at !== B) throw Error(`${song.id} ${name} bar ${i+1}: ${s-at} steps, want ${B}`);
        const cs = sec.c[i].split(' ').map(chord), span = B / cs.length;
        cs.forEach((c, j) => { const b = {s: at + j*span, len: span, c, d: sec.d}; bars.push(b); backing(song, b, ev); });
        drums(song, sec, at, i === sec.m.length - 1, ev);
        at += B;
      });
    });
    ev.sort((a, b) => a.s - b.s);
    return {mel, ev, bars, len: at};
  }

  function backing(song, {s, len, c, d}, ev) {
    const bass = near(c.root, 40), tones = c.q.map(q => near((c.root + q) % 12, 62));
    const B = (o, dur, up=0, v=.8) => o < len && ev.push({s: s+o, i: song.bass==='phonk' ? 'sub' : 'bass', m: bass+up, d: dur, v});
    const C = (o, dur, v, i) => o < len && tones.forEach(m => ev.push({s: s+o, i, m, d: dur, v}));
    if (d || song.bass === 'long' || song.bass === 'root4') switch (song.bass) {
      case 'octave': for (let o=0;o<len;o+=2) B(o, 1.6, o%4 ? 12 : 0); break;
      case 'root8':  for (let o=0;o<len;o+=2) B(o, 1.8); break;
      case 'sync':   B(0,3); B(3,2.5); B(6,1.8,12,.6); B(8,2.5); B(11,2.5); B(14,1.8,7,.7); break;
      case 'root4':  for (let o=0;o<len;o+=8) { B(o,3); B(o+4,3,c.q[2]-12); } break;
      case 'phonk':  B(0,3,0,1); B(3,2.5,0,.9); B(6,1.8,0,.9); B(8,3,0,1); B(11,2.5,0,.9); B(14,1.8,0,.9); break;
      case 'long':   B(0, len*.95, 0, .7); break;
    } else B(0, len*.9, 0, .7);
    switch (song.comp) {
      case 'offbeat': if (d) for (let o=2;o<len;o+=4) C(o,1.4,.3,'pluck'); else C(0,len,.2,'pad'); break;
      case 'funk':    if (d) { C(0,1,.26,'key'); C(3,1,.2,'key'); C(6,2,.28,'key'); C(11,1,.2,'key'); C(14,1,.24,'key'); } else C(0,len,.22,'pad'); if (d===2) C(0,len,.11,'pad'); break;
      case 'block':   for (let o=0;o<len;o+=4) C(o,3,d===2?.26:.2,'key'); if (d===2) C(0,len,.12,'pad'); break;
      case 'stride':  for (let o=2;o<len;o+=4) C(o,1.5,.22,'piano'); if (d===2) C(0,len,.08,'pad'); break;
      case 'pad':     C(0,len,.17,'pad'); for (let o=0;o<len;o+=2) ev.push({s:s+o,i:'piano',m:tones[[0,1,2,1][(o/2)%4]]-(o%8?0:12),d:3,v:.2}); break;
      case 'arp':     [[0,-12],[1,c.q[2]-12],[2,0]].forEach(([o,u]) => ev.push({s:s+o,i:'piano',m:near(c.root,57)+u,d:4,v:.3})); break;
    }
  }

  function drums(song, sec, at, last, ev) {
    const rows = KITS[song.kit][sec.d];
    for (const r in rows) for (let o=0;o<song.bar;o++) if (rows[r][o]==='x' && !(last && sec.d && o>=12 && 'sc'.includes(r)))
      ev.push({s: at+o, i: r, m: 0, d: 1, v: r==='h' ? (o%4 ? .22 : .32) : r==='o' ? .3 : r==='j' ? .35 : r==='r' ? .4 : .85});
    if (last && sec.d && song.kit !== 'none') for (let o=12;o<16;o++) ev.push({s: at+o, i:'s', m:0, d:1, v:.35+.12*(o-12)});
  }

  /* density 0..3 → smallest gap between tiles, in seconds at the song's own tempo. Levels differ mainly in speed; only Easy is thinner:
     difficulty comes from speed, which quickens both the music and the fall. */
  const GAP = [1, .66, .4, .2], EXTRA = .3, CLOSE = [.5, .34];
  /* seconds a tile takes to reach the line, and tile height as a share of the screen (LINE = where the line sits) */
  const LINE = .8, look = speed => 1.45 / speed ** 1.3;
  const height = speed => Math.min(.4, .229 + Math.max(0, 1 - speed) * .75);

  function build(song, density, speed) {
    const stepSec = 60 / (song.bpm * speed) / 4, tall = height(speed) * look(speed) / LINE / stepSec;   // tile height in steps
    const f = flatten(song), half = song.bar === 6 ? 3 : 8, beat = song.bar === 6 ? 3 : 4; let gap = GAP[density] / (stepSec * speed);
    let seed = 7 + density; for (const ch of song.id) seed = (seed*31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => (seed = (seed*1664525 + 1013904223) >>> 0) / 4294967296;
    const rank = n => (n.s % song.bar === 0 ? 5 : n.s % half === 0 ? 4 : n.s % beat === 0 ? 3 : n.s % 2 === 0 ? 1.5 : 0) + Math.min(n.d, 8) * .15;

    // 1. keep the most important melody notes that fit the density
    const kept = [], used = new Uint8Array(f.len + 1), order = [...f.mel].sort((a, b) => rank(b) - rank(a) || a.s - b.s);
    const add = (n, g) => { if (used[n.s] || kept.some(k => Math.abs(k.s - n.s) < g - .05)) return; kept.push({...n}); used[n.s] = 1; };
    order.forEach(n => add(n, gap));
    if (density < 2) {                                                   // then a few more in between, spread evenly through the song
      const close = CLOSE[density] / (stepSec * speed), more = Math.round(kept.length * EXTRA), base = kept.length, room = order.filter(n => !used[n.s] && kept.every(k => Math.abs(k.s - n.s) >= close - .05)).sort((a, b) => a.s - b.s);
      for (let i = 0; i < more; i++) add(room[Math.floor((i + .5) * room.length / more)] ?? kept[0], close);
      for (const n of room) if (kept.length < base + more) add(n, close);
      gap = close;
    }
    const ghosts = f.mel.filter(n => !used[n.s]);
    kept.sort((a, b) => a.s - b.s);

    // 2. long notes become holds: the whole tile, head included, is as long as the note
    kept.forEach((n, i) => {
      const next = kept[i+1] ? kept[i+1].s : f.len, long = steps => steps * stepSec * speed >= .79, own = long(Math.min(n.d, next - n.s)), pick = rnd() < .3 && long(next - n.s), r1 = rnd(), r2 = rnd();   // the same notes on every level
      const len = (own ? Math.min(n.d, next - n.s) : pick ? Math.min(next - n.s, 1.3 / (stepSec * speed)) : 0) - .06/stepSec - tall;   // now and then a tile is held on through notes the backing plays
      n.hold = len >= tall * .1 ? Math.min(len, tall * .25 / height(speed)) : 0;   // never more than a quarter of the screen longer than a normal tile
      if (n.hold && r1 < .6) {               // some holds lean into the next lane: slide to follow them
        n.lean = kept[i+1] && kept[i+1].m < n.m ? -1 : 1;
        const end = n.s + n.hold + tall;                          // with room after it, two lean side by side
        n.twin = (density >= 2 || speed > 1.1) && end <= next && end <= f.len && r2 < .5;
      }
    });

    // 3. harder charts fill the space with chord notes
    const tiles = [...kept];
    const chordAt = s => f.bars.find(b => s >= b.s && s < b.s + b.len);
    if (density >= 2) {
      const every = Math.max(density === 3 || stepSec > .14 ? 2 : 4, Math.ceil(gap));
      kept.forEach((n, i) => {
        const next = kept[i+1] ? kept[i+1].s : f.len, from = density === 2 ? n.s + n.d : n.s;
        for (let s = Math.ceil((from+.01)/every)*every, k = 0; s + gap <= next + .01; s += every, k++) {
          if (s - n.s < gap) continue;
          const b = chordAt(s), q = b.c.q; tiles.push({s, d: 2, m: near((b.c.root + q[k % q.length]) % 12, n.m - 5), hold: 0, fill: 1, hot: n.hot});
        }
      });
    }
      // 4. two tiles at once: side-by-side slides, and in busy charts the big beats
      kept.forEach(n => {
        const strong = density === 3 ? (n.s % half === 0 || (n.hot && n.s % beat === 0)) : n.hot && n.s % song.bar === 0;
        if (n.twin) { const b = chordAt(n.s); tiles.push({s: n.s, d: n.d, m: near((b.c.root + b.c.q[1]) % 12, n.m - 7), hold: n.hold, lean: n.lean, fill: 1, pair: 1, twinOf: n}); return; }
        if (density < 2 || !strong || song.bar === 6 && density < 3) return;
        const b = chordAt(n.s), q = b.c.q; tiles.push({s: n.s, d: n.d, m: near((b.c.root + q[(n.s/half|0) % q.length]) % 12, n.m - 7), hold: 0, fill: 1, pair: 1});
      });
      tiles.sort((a, b) => a.s - b.s || (a.pair||0) - (b.pair||0));

    // 5. lanes follow the tune: up = right, down = left, no quick repeats in one lane
    const busy = [-9,-9,-9,-9], start = []; let prev = 1, pm = null, ps = -99;
    tiles.forEach(t => {
      let want = prev;
      if (pm !== null && !t.pair) { const dv = t.m - pm; want += dv === 0 ? (rnd() < .5 ? -1 : 1) : Math.sign(dv) * (Math.abs(dv) > 4 ? 2 : 1); }
      if (t.pair) want = (prev + 2) % 4;
      if (want < 0) want = -want; if (want > 3) want = 6 - want;
      const near2 = !t.pair && (t.s - ps) * stepSec < .4;
      let best = -1, cost = 99;
      const free = l => l >= 0 && l < 4 && busy[l] <= t.s - .01 && t.s + t.hold + tall <= f.len + (start[l] ?? 1e9);
      const take = (l, to) => { t.l = l; t.to = to; const end = t.s + (t.hold ? t.hold + tall * 1.01 : Math.max(gap, tall * 1.06)); for (const q of to == null ? [l] : [l, to]) { busy[q] = end; start[q] ??= t.s; } };
      if (t.twinOf) { if (t.twinOf.side == null) { t.drop = 1; return; } return take(t.twinOf.side + 2, t.twinOf.side + 2 + t.lean); }
      if (t.twin && [0,1,2,3].every(free)) { t.side = t.lean > 0 ? 0 : 1; take(t.side, t.side + t.lean); prev = t.to; pm = t.m; ps = t.s; return; }
      for (let l=0;l<4;l++) {
        if (busy[l] > t.s - .01 || (t.s === ps && l === prev)) continue;
        const c = Math.abs(l - want) + (near2 && l === prev ? 5 : 0) + (t.s + t.hold + tall > f.len + (start[l] ?? 1e9) ? 40 : 0) + rnd()*.3;
        if (c < cost) { cost = c; best = l; }
      }
      if (best < 0 || cost >= 40) { t.drop = 1; return; }
      const to = !t.lean ? null : free(best + t.lean) ? best + t.lean : free(best - t.lean) ? best - t.lean : null;
      take(best, to);
      if (!t.pair) { prev = to ?? best; pm = t.m; ps = t.s; }
    });
    const out = tiles.filter(t => !t.drop);
    tiles.filter(t => t.drop && !t.fill).forEach(t => ghosts.push(t));
    return {tiles: out, ghosts: ghosts.sort((a,b)=>a.s-b.s), ev: f.ev, len: f.len, tall, nps: out.length / (f.len * stepSec)};
  }
  return {build, flatten, look, height, LINE};
})();
globalThis.Chart = Chart;
