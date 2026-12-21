/* Song data. Notes are "pitch.length" with length in 16th steps; r = rest.
   Every string is one bar and must add up to song.bar steps (check.js verifies it).
   'original' songs were written for this game. 'classic' songs are public-domain compositions, newly arranged. */
const SONGS = [
{ id:'sandal', kind:'original', title:'Sandal Season', tag:'Tropical pop', bpm:102, bar:16, lead:'pluck', comp:'offbeat', bass:'sync', kit:'trop', pal:0,
  sections:{
    A:{c:['C','D','Em','G'], m:['E5.3 D5.3 E5.2 G5.3 E5.3 r.2','F#5.3 E5.3 D5.2 A4.4 r.4','B4.3 D5.3 E5.2 G5.3 F#5.3 E5.2','D5.6 B4.2 D5.4 r.4'], d:1},
    A2:{c:['C','D','Em','G'], m:['E5.3 D5.3 E5.2 G5.3 E5.3 r.2','F#5.3 E5.3 D5.2 A4.4 r.4','G5.3 F#5.3 E5.2 B5.3 A5.3 G5.2','A5.2 G5.2 E5.2 D5.2 B4.8'], d:1},
    B:{c:['C','D','Em','G','C','D','Em','Em'], m:['G5.2 G5.2 r.2 E5.2 G5.2 A5.2 r.2 B5.2','A5.2 A5.2 r.2 F#5.2 A5.4 D5.4','G5.2 G5.2 r.2 E5.2 G5.2 B5.2 r.2 D6.2','B5.6 A5.2 G5.8','E5.2 G5.2 r.2 C6.2 B5.2 A5.2 r.2 G5.2','F#5.2 A5.2 r.2 D6.2 A5.8','B5.3 B5.3 A5.2 G5.3 G5.3 F#5.2','E5.12 r.4'], d:2},
    C:{c:['Am','Em','Am','B7'], m:['C6.8 B5.4 A5.4','B5.8 G5.8','C6.8 D6.4 E6.4','D#6.8 B5.4 r.4'], d:0} },
  order:['A','B'] },

{ id:'caramel', kind:'original', title:'Caramel Moonwalk', tag:'Smooth dance-pop', bpm:112, bar:16, lead:'lead', comp:'funk', bass:'sync', kit:'disco', pal:2,
  sections:{
    A:{c:['Dmaj7','C#m7','F#m7','E'], m:['r.2 F#5.2 E5.2 C#5.2 D5.3 E5.3 F#5.2','E5.3 C#5.3 B4.2 G#4.4 r.4','r.2 A4.2 C#5.2 E5.2 F#5.3 E5.3 C#5.2','B4.6 C#5.2 E5.4 r.4'], d:1},
    B:{c:['F#m','D','A','E','F#m','D','Bm7','C#7'], m:['A5.6 G#5.2 F#5.4 C#5.4','F#5.3 A5.3 F#5.2 D5.8','E5.2 E5.2 A5.4 C#6.6 B5.2','B5.8 G#5.4 E5.4','A5.6 G#5.2 F#5.4 A5.4','D6.3 C#6.3 A5.2 F#5.8','D6.4 C#6.2 B5.2 A5.4 F#5.4','G#5.4 F5.4 G#5.4 B5.4'], d:2} },
  order:['A','B'] },

{ id:'glitter', kind:'original', title:'Glitter Elevator', tag:'Disco pop', bpm:116, bar:16, lead:'lead', comp:'funk', bass:'octave', kit:'disco', pal:1,
  sections:{
    A:{c:['Dm7','G7','Cmaj7','Am7'], m:['A4.2 C5.2 D5.2 F5.2 r.2 D5.2 C5.2 A4.2','B4.2 D5.2 r.2 D5.2 F5.3 E5.3 D5.2','E5.4 r.2 G4.2 C5.2 D5.2 E5.2 G5.2','E5.2 D5.2 C5.2 A4.2 C5.4 r.4'], d:1},
    A2:{c:['Dm7','G7','Cmaj7','Am7'], m:['A4.2 C5.2 D5.2 F5.2 r.2 D5.2 C5.2 A4.2','B4.2 D5.2 r.2 D5.2 F5.3 E5.3 D5.2','G5.4 E5.2 C5.2 r.2 G5.2 A5.2 G5.2','E5.6 D5.2 C5.8'], d:1},
    B:{c:['Dm7','G7','Cmaj7','Am7','Dm7','G7','Cmaj7','Cmaj7'], m:['F5.4 F5.2 A5.4 F5.2 D5.4','G5.4 G5.2 B5.4 A5.2 G5.4','C6.4 B5.2 G5.4 E5.2 G5.4','A5.10 r.2 G5.2 A5.2','C6.4 A5.2 F5.4 A5.2 C6.4','B5.4 G5.2 D5.4 F5.2 B5.4','C6.2 C6.2 B5.2 G5.2 A5.2 G5.2 E5.2 G5.2','C6.12 r.4'], d:2},
    C:{c:['F','G','Em','Am'], m:['A4.2 C5.2 F5.2 A5.2 G5.4 F5.4','B4.2 D5.2 G5.2 B5.2 A5.4 G5.4','G5.3 E5.3 B4.2 E5.3 G5.3 B5.2','A5.8 C6.8'], d:0} },
  order:['A','B'] },

{ id:'toast', kind:'original', title:'Velvet Toast', tag:'Funky synth-pop', bpm:108, bar:16, lead:'lead', comp:'funk', bass:'sync', kit:'pop', pal:2,
  sections:{
    A:{c:['Gm7','C7','Gm7','C7'], m:['r.2 G4.2 Bb4.2 C5.2 D5.3 C5.3 Bb4.2','C5.2 Bb4.2 r.2 G4.2 E5.4 r.4','r.2 D5.2 F5.2 D5.2 G5.3 F5.3 D5.2','E5.2 D5.2 C5.2 Bb4.2 G4.6 r.2'], d:1},
    A2:{c:['Gm7','C7','Gm7','C7'], m:['r.2 G4.2 Bb4.2 C5.2 D5.3 C5.3 Bb4.2','C5.2 Bb4.2 r.2 G4.2 E5.4 r.4','r.2 D5.2 F5.2 D5.2 G5.3 F5.3 D5.2','E5.2 F5.2 G5.2 Bb5.2 A5.4 G5.4'], d:1},
    B:{c:['Eb','F','Gm','Dm','Eb','F','Gm','Gm'], m:['G5.6 Bb5.2 G5.4 Eb5.4','A5.6 C6.2 A5.4 F5.4','Bb5.3 A5.3 G5.2 D5.4 G5.4','F5.6 D5.2 A5.8','G5.6 Bb5.2 D6.4 C6.4','C6.3 A5.3 F5.2 A5.4 C6.4','D6.2 C6.2 Bb5.2 A5.2 G5.2 F5.2 D5.2 F5.2','G5.12 r.4'], d:2},
    C:{c:['Cm','D7','Gm','D7'], m:['C5.2 r.2 Eb5.2 r.2 G5.4 F5.4','F#5.2 r.2 A5.2 r.2 C6.8','Bb5.2 r.2 G5.2 r.2 D5.4 Eb5.4','D5.4 F#5.4 A5.8'], d:0} },
  order:['A','B'] },

{ id:'knock', kind:'original', title:'Knock Twice, Hey!', tag:'Chant pop-rock', bpm:148, bar:16, lead:'lead', comp:'block', bass:'root8', kit:'rock', pal:3,
  sections:{
    A:{c:['G','D','Em','C'], m:['G4.2 G4.2 B4.4 G4.2 G4.2 D5.4','A4.2 A4.2 D5.4 A4.4 r.4','G4.2 G4.2 B4.4 E5.2 D5.2 B4.4','C5.4 B4.4 G4.8'], d:1},
    A2:{c:['G','D','Em','C'], m:['G4.2 G4.2 B4.4 G4.2 G4.2 D5.4','A4.2 A4.2 D5.4 A4.4 r.4','G4.2 G4.2 B4.4 E5.2 D5.2 B4.4','E5.4 D5.4 C5.4 D5.4'], d:1},
    B:{c:['G','D','Em','C','G','D','Em','D G'], m:['B5.8 A5.4 G5.4','A5.4 F#5.4 D5.8','G5.4 A5.4 B5.4 D6.4','C6.4 B5.4 G5.8','B5.6 B5.2 A5.4 G5.4','A5.4 D6.4 A5.8','B5.4 G5.4 E5.4 G5.4','A5.4 F#5.4 G5.8'], d:2},
    C:{c:['Em','C','Am','D'], m:['E5.2 r.2 E5.2 r.2 G5.2 G5.2 E5.4','E5.2 r.2 E5.2 r.2 A5.2 G5.2 E5.4','C5.2 D5.2 E5.2 G5.2 A5.4 B5.4','A5.2 A5.2 A5.2 A5.2 D6.8'], d:0} },
  order:['A2','C','B'] },

{ id:'cowbell', kind:'original', title:'Neon Cowbell', tag:'Brazilian-style phonk', bpm:130, bar:16, lead:'cowbell', comp:'none', bass:'phonk', kit:'phonk', pal:4,
  sections:{
    A:{c:['Cm','Cm','Db','Cm'], m:['C5.3 C5.3 Eb5.2 C5.3 G5.3 F5.2','Eb5.3 C5.3 Eb5.2 F5.4 r.4','Db5.3 Db5.3 F5.2 Db5.3 Ab5.3 G5.2','F5.3 Eb5.3 Db5.2 C5.8'], d:1},
    B:{c:['Cm','Ab','Db','Cm'], m:['C6.2 G5.1 G5.1 Eb5.2 G5.2 C6.2 G5.2 Bb5.2 G5.2','Ab5.2 Eb5.1 Eb5.1 C5.2 Eb5.2 Ab5.2 Eb5.2 G5.2 Eb5.2','F5.2 Db5.1 Db5.1 Ab4.2 Db5.2 F5.2 Ab5.2 F5.2 Db5.2','G5.3 F5.3 Eb5.2 Db5.4 C5.4'], d:2},
    B2:{c:['Cm','Ab','Db','Cm'], m:['C6.2 G5.1 G5.1 Eb5.2 G5.2 C6.2 G5.2 Bb5.2 G5.2','Ab5.2 Eb5.1 Eb5.1 C5.2 Eb5.2 Ab5.2 C6.2 Bb5.2 Ab5.2','F5.2 Ab5.1 Ab5.1 C6.2 Ab5.2 F5.2 Ab5.2 F5.2 Db5.2','C6.4 G5.4 C5.8'], d:2},
    C:{c:['Cm','Db','Cm','Db'], m:['C5.1 C5.1 r.2 C5.1 C5.1 r.2 Eb5.2 Db5.2 C5.4','Db5.1 Db5.1 r.2 Db5.1 Db5.1 r.2 F5.2 Eb5.2 Db5.4','G5.8 F5.4 Eb5.4','F5.8 Db5.8'], d:0} },
  order:['A','B','C','B2'] },

{ id:'coffee', kind:'original', title:'Too Much Coffee', tag:'Frantic piano', bpm:150, bar:16, lead:'piano', comp:'stride', bass:'root4', kit:'polka', pal:5,
  sections:{
    A:{c:['Dm','A7','Dm','A7'], m:['D5.2 F5.2 A5.2 F5.2 E5.2 F5.2 D5.4','C#5.2 E5.2 A5.2 E5.2 G5.2 F5.2 E5.4','A5.2 D6.2 C#6.2 D6.2 Bb5.2 A5.2 F5.4','G5.2 F5.2 E5.2 C#5.2 D5.8'], d:1},
    B:{c:['Dm','Gm','A7','Dm'], m:['D5.1 E5.1 F5.1 A5.1 D6.2 A5.2 F5.1 A5.1 F5.1 D5.1 A4.4','G5.1 A5.1 Bb5.1 D6.1 G6.2 D6.2 Bb5.1 D6.1 Bb5.1 G5.1 D5.4','A5.1 G5.1 E5.1 C#5.1 A5.1 G5.1 E5.1 C#5.1 E5.2 G5.2 Bb5.4','A5.1 G#5.1 A5.1 G#5.1 A5.2 F5.2 D5.8'], d:2},
    B2:{c:['Bb','C','A7','Dm'], m:['D6.1 C6.1 Bb5.1 F5.1 D6.2 Bb5.2 F6.2 D6.2 Bb5.4','E6.1 D6.1 C6.1 G5.1 E6.2 C6.2 G6.2 E6.2 C6.4','C#6.1 D6.1 E6.1 C#6.1 A5.2 C#6.2 E6.2 G6.2 E6.4','F6.2 E6.2 D6.2 A5.2 D6.8'], d:2},
    C:{c:['Dm','Gm','Dm','A7'], m:['D5.1 D5.1 D5.1 D5.1 A5.4 D5.1 D5.1 D5.1 D5.1 Bb5.4','G5.1 G5.1 G5.1 G5.1 D6.4 G5.1 G5.1 G5.1 G5.1 Bb5.4','F5.8 A5.8','C#6.8 E6.8'], d:0} },
  order:['A','B','C','B2'] },

{ id:'lantern', kind:'original', title:'Paper Lanterns', tag:'Slow K-drama ballad', bpm:78, bar:16, lead:'piano', comp:'pad', bass:'long', kit:'ballad', pal:6,
  sections:{
    A:{c:['F','G','Em','Am'], m:['A4.4 C5.4 E5.6 D5.2','D5.8 B4.4 G4.4','G4.4 B4.4 D5.6 C5.2','C5.12 r.4'], d:0},
    A2:{c:['F','G','Em','Am'], m:['A4.4 C5.4 E5.4 G5.4','F5.6 E5.2 D5.8','G4.4 B4.4 D5.4 E5.4','C5.6 B4.2 A4.8'], d:1},
    B:{c:['F','G','Em','Am','F','G','C','C'], m:['A5.6 G5.2 F5.4 E5.4','G5.8 D5.8','E5.4 G5.4 B5.6 A5.2','A5.12 r.4','C6.6 B5.2 A5.4 G5.4','B5.6 A5.2 G5.4 D5.4','E5.4 D5.4 C5.4 G4.4','C5.12 r.4'], d:2} },
  order:['A2','B'] },

{ id:'jingle', kind:'classic', title:'Jingle Bells', by:'James Pierpont, 1857', tag:'Christmas', bpm:176, bar:16, lead:'bell', comp:'block', bass:'root4', kit:'jingle', pal:3,
  sections:{
    V:{c:['G','G','G','C','C','D','D7','G','G','G','G','C','C','D','D7','G D'], m:['D5.4 B5.4 A5.4 G5.4','D5.12 D5.2 D5.2','D5.4 B5.4 A5.4 G5.4','E5.12 r.4','E5.4 C6.4 B5.4 A5.4','F#5.12 r.4','D6.4 D6.4 C6.4 A5.4','B5.12 r.4','D5.4 B5.4 A5.4 G5.4','D5.12 D5.2 D5.2','D5.4 B5.4 A5.4 G5.4','E5.12 E5.4','E5.4 C6.4 B5.4 A5.4','D6.4 D6.4 D6.4 D6.4','E6.4 D6.4 C6.4 A5.4','G5.8 D6.8'], d:1},
    J:{c:['G','G','G','G','C','G','A7','D','G','G','G','G','C','G','D7','G'], m:['B5.4 B5.4 B5.8','B5.4 B5.4 B5.8','B5.4 D6.4 G5.6 A5.2','B5.12 r.4','C6.4 C6.4 C6.6 C6.2','C6.4 B5.4 B5.4 B5.2 B5.2','B5.4 A5.4 A5.4 B5.4','A5.8 D6.8','B5.4 B5.4 B5.8','B5.4 B5.4 B5.8','B5.4 D6.4 G5.6 A5.2','B5.12 r.4','C6.4 C6.4 C6.6 C6.2','C6.4 B5.4 B5.4 B5.2 B5.2','D6.4 D6.4 C6.4 A5.4','G5.12 r.4'], d:2} },
  order:['J'] },

{ id:'elise', kind:'classic', title:'Für Elise', by:'Beethoven, 1810', tag:'Piano', bpm:72, bar:6, lead:'piano', comp:'arp', bass:'long', kit:'none', pal:2,
  sections:{
    P:{c:['Am'], m:['r.4 E5.1 D#5.1'], d:0},
    A:{c:['Am','Am','E','Am','Am','Am','E','Am'], m:['E5.1 D#5.1 E5.1 B4.1 D5.1 C5.1','A4.2 r.1 C4.1 E4.1 A4.1','B4.2 r.1 E4.1 G#4.1 B4.1','C5.2 r.1 E4.1 E5.1 D#5.1','E5.1 D#5.1 E5.1 B4.1 D5.1 C5.1','A4.2 r.1 C4.1 E4.1 A4.1','B4.2 r.1 E4.1 C5.1 B4.1','A4.4 E5.1 D#5.1'], d:0},
    A2:{c:['Am','Am','E','Am','Am','Am','E','Am'], m:['E5.1 D#5.1 E5.1 B4.1 D5.1 C5.1','A4.2 r.1 C4.1 E4.1 A4.1','B4.2 r.1 E4.1 G#4.1 B4.1','C5.2 r.1 E4.1 E5.1 D#5.1','E5.1 D#5.1 E5.1 B4.1 D5.1 C5.1','A4.2 r.1 C4.1 E4.1 A4.1','B4.2 r.1 E4.1 C5.1 B4.1','A4.2 r.1 B4.1 C5.1 D5.1'], d:0},
    B:{c:['C','G','Am','E','E'], m:['E5.3 G4.1 F5.1 E5.1','D5.3 F4.1 E5.1 D5.1','C5.3 E4.1 D5.1 C5.1','B4.2 E4.2 E5.2','E5.1 D#5.1 E5.1 D#5.1 E5.1 D#5.1'], d:0} },
  order:['P','A','B','A2'] },

{ id:'joy', kind:'classic', title:'Ode to Joy', by:'Beethoven, 1824', tag:'Dance remix', bpm:124, bar:16, lead:'pluck', comp:'offbeat', bass:'octave', kit:'disco', pal:5,
  sections:{
    A:{c:['D','D A','D','D A','D','D A','D','A D'], m:['F#5.4 F#5.4 G5.4 A5.4','A5.4 G5.4 F#5.4 E5.4','D5.4 D5.4 E5.4 F#5.4','F#5.6 E5.2 E5.8','F#5.4 F#5.4 G5.4 A5.4','A5.4 G5.4 F#5.4 E5.4','D5.4 D5.4 E5.4 F#5.4','E5.6 D5.2 D5.8'], d:1},
    B:{c:['A','A D','A Bm','E A','D','D A','D','A D'], m:['E5.4 E5.4 F#5.4 D5.4','E5.4 F#5.2 G5.2 F#5.4 D5.4','E5.4 F#5.2 G5.2 F#5.4 E5.4','D5.4 E5.4 A4.8','F#5.4 F#5.4 G5.4 A5.4','A5.4 G5.4 F#5.4 E5.4','D5.4 D5.4 E5.4 F#5.4','E5.6 D5.2 D5.8'], d:2} },
  order:['A','B'] },

{ id:'king', kind:'classic', title:'Hall of the Mountain King', by:'Grieg, 1875', tag:'Starts sneaky, ends wild', bpm:132, bar:16, lead:'pluck', comp:'stride', bass:'root4', kit:'polka', pal:4,
  sections:{
    A:{c:['Bm','F','Bm','D'], m:['B4.2 C#5.2 D5.2 E5.2 F#5.2 D5.2 F#5.4','F5.2 C#5.2 F5.4 E5.2 C5.2 E5.4','B4.2 C#5.2 D5.2 E5.2 F#5.2 D5.2 F#5.2 B5.2','A5.2 F#5.2 D5.2 F#5.2 A5.8'], d:0},
    F:{c:['F#','F#','F#','F#'], m:['F#5.2 G#5.2 A#5.2 B5.2 C#6.2 A#5.2 C#6.4','D6.2 A#5.2 D6.4 C#6.2 A#5.2 C#6.4','F#5.2 G#5.2 A#5.2 B5.2 C#6.2 A#5.2 C#6.4','D6.2 A#5.2 D6.4 C#6.8'], d:1},
    Z:{c:['Bm','F','Bm','D'], m:['B4.2 C#5.2 D5.2 E5.2 F#5.2 D5.2 F#5.4','F5.2 C#5.2 F5.4 E5.2 C5.2 E5.4','B4.2 C#5.2 D5.2 E5.2 F#5.2 D5.2 F#5.2 B5.2','A5.2 F#5.2 D5.2 F#5.2 A5.8'], d:2},
    E:{c:['Bm','Bm'], m:['B5.2 r.2 F#5.2 r.2 B5.2 r.2 F#5.2 r.2','B5.2 B5.2 B5.2 B5.2 B5.8'], d:2} },
  order:['A','F','Z','E'] },

{ id:'turkish', kind:'classic', title:'Turkish March', by:'Mozart, 1783', tag:'Fast piano', bpm:120, bar:16, lead:'piano', comp:'stride', bass:'root4', kit:'polka', pal:0,
  sections:{
    P:{c:['Am'], m:['r.12 B4.1 A4.1 G#4.1 A4.1'], d:0},
    A:{c:['Am','Am','Em','B7 Em'], m:['C5.2 r.2 D5.1 C5.1 B4.1 C5.1 E5.2 r.2 F5.1 E5.1 D#5.1 E5.1','B5.1 A5.1 G#5.1 A5.1 B5.1 A5.1 G#5.1 A5.1 C6.4 A5.2 C6.2','B5.2 A5.2 G5.2 A5.2 B5.2 A5.2 G5.2 A5.2','B5.2 A5.2 G5.2 F#5.2 E5.4 B4.1 A4.1 G#4.1 A4.1'], d:1},
    B:{c:['C','C G','C','C Am','Am','E Am','Am','E'], m:['r.4 E5.2 F5.2 G5.2 G5.2 A5.1 G5.1 F5.1 E5.1','D5.4 E5.2 F5.2 G5.2 G5.2 A5.1 G5.1 F5.1 E5.1','D5.4 C5.2 D5.2 E5.2 E5.2 F5.1 E5.1 D5.1 C5.1','B4.4 C5.2 D5.2 E5.2 E5.2 F5.1 E5.1 D5.1 C5.1','B4.4 r.8 B4.1 A4.1 G#4.1 A4.1','C5.2 r.2 D5.1 C5.1 B4.1 C5.1 E5.2 r.2 F5.1 E5.1 D#5.1 E5.1','B5.1 A5.1 G#5.1 A5.1 B5.1 A5.1 G#5.1 A5.1 C6.4 A5.2 B5.2','C6.2 B5.2 A5.2 G#5.2 A5.2 E5.2 F5.2 D5.2'], d:1},
    T:{c:['E Am'], m:['C5.4 B4.4 A4.4 A5.2 B5.2'], d:1},
    M:{c:['A','A','D E','E A','A','A','D E','A'], m:['C#6.4 A5.2 B5.2 C#6.2 B5.2 A5.2 G#5.2','F#5.2 G#5.2 A5.2 B5.2 G#5.2 E5.2 A5.2 B5.2','C#6.4 A5.2 B5.2 C#6.2 B5.2 A5.2 G#5.2','F#5.2 B5.2 G#5.2 E5.2 A5.4 A5.2 B5.2','C#6.4 A5.2 B5.2 C#6.2 B5.2 A5.2 G#5.2','F#5.2 G#5.2 A5.2 B5.2 G#5.2 E5.2 A5.2 B5.2','C#6.4 A5.2 B5.2 C#6.2 B5.2 A5.2 G#5.2','F#5.2 B5.2 G#5.2 E5.2 A5.8'], d:2} },
  order:['P','A','T','M'] },

{ id:'canon', kind:'classic', title:'Canon in D', by:'Pachelbel, c. 1680', tag:'Gentle start, busy finish', bpm:84, bar:16, lead:'piano', comp:'pad', bass:'long', kit:'ballad', pal:1,
  sections:{
    A:{c:['D A','Bm F#m','G D','G A'], m:['F#5.8 E5.8','D5.8 C#5.8','B4.8 A4.8','B4.8 C#5.8'], d:0},
    B:{c:['D A','Bm F#m','G D','G A'], m:['D5.4 F#5.4 A5.4 G5.4','F#5.4 D5.4 F#5.4 E5.4','D5.4 B4.4 D5.4 A5.4','G5.4 B5.4 A5.4 G5.4'], d:1},
    C:{c:['D A','Bm F#m','G D','G A'], m:['A5.2 F#5.1 G5.1 A5.2 F#5.1 G5.1 A5.1 A4.1 B4.1 C#5.1 D5.1 E5.1 F#5.1 G5.1','F#5.2 D5.1 E5.1 F#5.2 F#4.1 G4.1 A4.1 B4.1 A4.1 G4.1 A4.1 F#4.1 G4.1 A4.1','G4.2 B4.1 A4.1 G4.2 F#4.1 E4.1 F#4.1 E4.1 D4.1 E4.1 F#4.1 G4.1 A4.1 B4.1','G4.2 B4.1 A4.1 B4.2 C#5.1 D5.1 A4.1 B4.1 C#5.1 D5.1 E5.1 F#5.1 G5.1 A5.1'], d:2},
    E:{c:['D A','Bm F#m','G D','G A','D'], m:['F#5.4 A5.4 E5.4 A5.4','D5.4 F#5.4 C#5.4 F#5.4','B4.4 D5.4 A4.4 D5.4','G5.4 B5.4 A5.4 C#6.4','D6.12 r.4'], d:1} },
  order:['A','B','C'] },
];
globalThis.SONGS = SONGS;
