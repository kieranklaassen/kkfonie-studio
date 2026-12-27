import { piece, quartet, sing, pluck, run, times } from './piece.mjs'
// A quartet, close by: one figure that never stops until it does, and a tune that is handed on.
const P = piece('p02', {
  title: 'Four in the Kitchen',
  drift: 0.008,
  voices: quartet,
  scenes: [
    { bars: 4, bpm: 70, name: 'viola alone', shape: '0:.93 1:1 3.8:.96' },
    { bars: 8, bpm: 72, name: 'cello sings', shape: '0:.97 2:1.02 3.8:.95 6:1.03 8:.94' },
    { bars: 8, bpm: 73, name: 'violin answers', shape: '0:.98 3:1.02 6:1.04 8:.98' },
    { bars: 8, bpm: 76, name: 'all four', shape: '0:.98 4:1.03 6.5:1.05 7.4:.9 8:.72' },
    { bars: 4, bpm: 70, name: 'the figure again', shape: '0:.9 1:1 3:.95 4:.8' },
    { bars: 4, bpm: 60, name: 'lights off', shape: '0:.95 1:1 2:.85 4:.6' },
  ],
  mix: { decay: 2.2, hall: 1.35, loud: -17, ride: '1:3 5:1.5 13:0 21:-1 27:0 29:2.5 33:2 37:4' },
})
const a = P.add,
  low = { ...run, vibrato: 0.3, press: 0.48, place: 0.36, release: 0.5 },
  song = { ...sing, vibrato: 0.5, press: 0.52, place: 0.34, release: 0.6 }
const Cm = 'Eb4/.5 C4 G3 D4 C4 G3 Eb4 D4',
  Ab = 'Eb4/.5 C4 Ab3 Eb4 C4 Ab3 G4 Eb4',
  Eb = 'Eb4/.5 Bb3 G3 F4 Bb3 G3 Eb4 F4',
  Bb = 'D4/.5 Bb3 F3 F4 Bb3 F3 D4 C4',
  loop = [Cm, Ab, Eb, Bb].join(' | ')
a('qa', 1, 'reads', '0:.2 2:.3 4:.26 6:.34 8:.26 10:.36 12:.3 14:.36 18:.42 20:.44', times(5, loop + ' |'), low)
// cello sings
a('qc', 5, 'long', '0:.3 1:.46 2.6:.36 4:.32 5:.56 6:.5 7:.42 8:.24',
  '-/1 G3/1 C4/1 D4/1 | Eb4/3 D4/.5 C4/.5 | Bb3/3 G3/1 | F3/4, | -/1 G3/1 C4/1 Eb4/1 | G4/2.5 F4/.5 Eb4/1 | D4/.5 Eb4/.5 F4/2 Eb4/1 | D4/4,', song)
a('q2', 9, 'long', '0:.1 1:.26 2:.22 3:.3 4:.14', 'G4/4 | C5/4, | Bb4/4 | Bb4/2 A4/1 Bb4/1,', { ...song, vibrato: 0.35, mute: 0.3 })
// violin answers
a('q1', 13, 'long', '0:.3 1:.5 2.6:.4 3:.44 4:.36 5:.56 5.4:.62 7:.5 8:.36',
  '-/1 G4/1 C5/1 D5/1 | Eb5/3 D5/.5 C5/.5 | Bb4/2 Eb5/1 F5/1 | F5/3 D5/1, | C5/1 G5/3 | Ab5/1.5 G5/.5 F5/1 Eb5/1 | G5/2.5 F5/.5 Eb5/1 | F5/2 D5/2,', song)
a('q2', 13, 'long', '0:.14 1:.32 4:.24 5.5:.42 8:.26', '-/2 G4/2 | Ab4/4, | G4/2 Bb4/2 | Bb4/2 F4/2, | G4/2 Eb5/2 | C5/4, | Bb4/4 | Bb4/4,', { ...song, vibrato: 0.4 })
a('qc', 13, 'long', '0:.24 1:.36 4:.3 5.5:.46 8:.36', 'C3/4 | Ab2/4, | G2/4 | Bb2/2 D3/2, | Eb3/2 C3/2 | Ab2/4, | Eb3/2 G2/2 | Bb2/2 D3/2,', { ...song, vibrato: 0.35 })
// all four
const f4 = ([a, b, c, d]) => `${a}/.25 ${b} ${c} ${d} ${c} ${b} ${c} ${d} ${a} ${b} ${c} ${d} ${c} ${b} ${c} ${b}`,
  f3 = ([a, b, c]) => `${c}/.5 ${b} ${a} ${c} ${b} ${a} ${b} ${c}`
const V = { Fm: 'F4 Ab4 C5 Eb5', Ce: 'Eb4 G4 C5 Eb5', Ab: 'Eb4 Ab4 C5 Eb5', Bb: 'F4 Bb4 D5 F5', F2: 'F4 Ab4 C5 F5', Gm: 'D4 G4 Bb4 D5' },
  W = { Fm: 'F3 Ab3 C4', Ce: 'G3 C4 Eb4', Ab: 'Eb3 Ab3 C4', Bb: 'F3 Bb3 D4', F2: 'F3 Ab3 C4', Gm: 'D3 G3 Bb3' },
  order = ['Fm', 'Ce', 'Ab', 'Bb', 'F2', 'Gm', 'Ab', 'Bb']
a('q2', 21, 'reads', '0:.32 3:.46 4:.42 6.5:.62 7.2:.56 8:.28', order.map((k) => f4(V[k].split(' '))).join(' | '), { ...run, vibrato: 0.2, press: 0.48 })
a('qa', 21, 'reads', '0:.42 3:.54 4:.5 6.5:.68 7.2:.6 8:.3', order.map((k) => f3(W[k].split(' '))).join(' | '), low)
a('q1', 21, 'long', '0:.44 1.2:.62 2.3:.76 3.8:.56 4.3:.66 5.6:.8 6.3:.88 7.3:.66 8:.3',
  'C5/1 F5/1 G5/1 Ab5/1 | G5/3 Eb5/1, | C6/2 Bb5/1 Ab5/1 | Bb5/2 F5/2, | Ab5/1.5 G5/.5 F5/1 C5/1 | D5/1 G5/1 Bb5/2 | C6/1.5 Bb5/.5 G5/1 Eb5/1 | F5/4,', { ...song, vibrato: 0.62 })
a('qc', 21, 'long', '0:.44 2.3:.66 4:.54 6.4:.82 7.3:.66 8:.3',
  'F2/4 | Eb2/3 C3/1, | Ab2/2 Eb3/2 | Bb2/2 D3/2, | F3/2 C3/2 | G2/2 D3/2, | Ab2/2 Eb3/2 | Bb2/4,', { ...song, vibrato: 0.5, press: 0.46 })
// the figure again
a('qa', 29, 'reads', '0:.26 2:.3 4:.14', loop, low)
a('qc', 29, 'long', '0:.24 1:.4 2:.34 3:.24 4:.1', '-/1 G3/1 C4/1 D4/1 | Eb4/3 D4/.5 C4/.5 | Bb3/3 G3/1 | F3/4,', song)
a('q1', 29, 'long', '0:.06 1:.26 2:.3 3:.24 4:.1', 'G5/4 | Eb5/4, | G5/2 F5/2 | D5/4,', { ...song, vibrato: 0.35, mute: 0.3 })
// lights off
a('q1', 33, 'long', '0:.2 .7:.36 1:.3 1.5:.4 2:.36 3:.3 4:.03', 'Eb5/4 | F5/3 D5/1 | E5/4 | _,', { ...song, vibrato: 0.4 })
a('q2', 33, 'long', '0:.16 .7:.3 1:.26 1.5:.34 2:.3 3:.24 4:.03', 'C5/4 | Bb4/4 | C5/2 G4/2 | _,', { ...song, vibrato: 0.35 })
a('qa', 33, 'long', '0:.16 .7:.3 1:.26 1.5:.34 2:.3 3:.24 4:.03', 'Ab4/4 | F4/4 | E4/4 | _,', { ...song, vibrato: 0.35 })
a('qc', 33, 'long', '0:.2 .7:.36 1.5:.38 2:.36 3:.28 4:.03', 'Ab2/4 | G2/2 Bb2/2 | C3/4 | _,', { ...song, vibrato: 0.35 })
export default P
