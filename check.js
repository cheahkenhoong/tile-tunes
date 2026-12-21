// Run with: node check.js  — verifies bar lengths and prints tile counts for every difficulty.
require('./songs.js'); require('./chart.js');
const P=[[1.1,1],[1.32,1],[1.54,1],[1.76,1]];
for (const s of SONGS) {
  const row = P.map(([sp,d]) => { const c=Chart.build(s,d,sp);
    const last=[-9,-9,-9,-9]; for(const t of c.tiles) for(const l of t.to==null?[t.l]:[t.l,t.to]){ if(!(l>=0&&l<4)||t.s<last[l]) throw Error('overlap '+s.id+' '+t.s); last[l]=t.s+t.hold+c.tall; }
    return `${String(c.tiles.length).padStart(4)} (${c.nps.toFixed(1)}/s, ${c.tiles.filter(t=>t.hold).length} holds, ${c.tiles.filter(t=>t.to!=null).length} slides, lost ${c.ghosts.length})`; });
  const c=Chart.flatten(s); console.log(s.title.padEnd(26), (c.len*60/s.bpm/4).toFixed(0)+'s', row.join(' | '));
}
