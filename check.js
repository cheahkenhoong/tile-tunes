// Run with: node check.js  — verifies bar lengths and prints tile counts for every difficulty.
require('./songs.js'); require('./chart.js');
const P=[[.85,0],[1,1],[1.12,2],[1.25,3]];
for (const s of SONGS) {
  const row = P.map(([sp,d]) => { const st=60/(s.bpm*sp)/4, c=Chart.build(s,d,st);
    const last=[-9,-9,-9,-9]; for(const t of c.tiles){ if(t.s<last[t.l]) throw Error('overlap '+s.id+' '+t.s); last[t.l]=t.s+t.hold+.5; }
    return `${String(c.tiles.length).padStart(4)} (${c.nps.toFixed(1)}/s, ${c.tiles.filter(t=>t.hold).length} holds, lost ${c.ghosts.length})`; });
  const c=Chart.flatten(s); console.log(s.title.padEnd(26), (c.len*60/s.bpm/4).toFixed(0)+'s', row.join(' | '));
}
