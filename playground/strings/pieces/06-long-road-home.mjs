// A broad slow tune of three notes that fall and one that leaps. Every time it comes back the leap
// is wider: a sixth, an octave, a ninth at the top of the road. At home it only falls, and stays.
import { book, hands } from '../write.mjs'
export const { scenes, voices, END, lead, desk, add } = book({
  scenes: [
    {
      name: 'the whole road',
      at: 0,
      bpm: 70,
      soft: 1.35,
      loose: true,
      unbroken: true,
      // prettier-ignore
      shape: [[0, 0.86], [4, 0.95], [12, 0.93], [15, 0.8], [17, 0.94], [28, 0.98], [31, 0.86], [33, 0.96], [44, 0.96], [47, 0.84], [49, 0.99], [60, 1.02], [63, 0.93], [65, 1.01], [76, 1.0], [79, 0.86], [81, 0.98], [96, 1.12], [100, 1.04], [103.5, 0.78], [105, 0.9], [112, 0.97], [119, 0.88], [120, 0.8], [122, 0.88], [127, 0.8], [131, 0.72], [134, 0.88], [142, 0.88], [146, 0.74], [148, 0.7], [152, 0.72], [158, 0.6]],
    },
  ],
  end: 161,
  players: {
    v1: { level: 5 },
    v2: { level: 2.5 },
    va: { level: 1.5 },
    vc: { level: 3 },
    cb: { level: 3 },
    qc: { solo: 'cello', pan: 0.12, level: 0 },
    sv: { solo: 'violin', pan: -0.12, level: 1.5 },
  },
  ride: [[0, 4], [12, 3], [18, 2], [48, 1.5], [80, 1.5], [92, 2.5], [100, 4], [103.5, 6.5], [120, 7], [126, 5.5], [130, 4]], // prettier-ignore
  walls: 1.45,
  hall: 1.8,
  grip: 4,
  target: -18,
})
const dim = (list, x) => list.map(([b, d]) => [b, d * x])
const cloth = { ...hands.tasto, attack: 0.35 }
const bed = { ...hands.sing, place: 0.27, mute: 0.08, vibrato: 0.42, press: 0.46, attack: 0.25 }
const song = { ...hands.sing, place: 0.33, vibrato: 0.62 }
const full = { ...hands.sing, place: 0.4, vibrato: 0.72, attack: 0.09, slide: 0.45 }
const ground = { ...hands.heave, place: 0.36, attack: 0.14, vibrato: 0.35, release: 0.6 }

// 0. Low strings under a cloth. Em7, Cmaj7, Am9, D7: the violas hold one G through three of them,
// and it is let down to F# only in the fourth. The second violins try the end of the tune.
const mist = [[0, 0.04], [3, 0.2], [5, 0.14], [9, 0.3], [12, 0.2], [14, 0.26], [16, 0.12]] // prettier-ignore
add('cb', 0, 'long', mist, 'E2/4 | C2/4 | A1/4 | D2/3.8,', cloth)
add('vc', 0, 'long', mist, 'B2/4 | E3/3 D3/1 | C3/4 | C3/2 A2/1.8,', cloth)
add('va', 0, 'long', mist, 'G3/12 | G3/2 F#3/1.8,', cloth)
add('v2', 5, 'long', [[0, 0.04], [3, 0.3], [6, 0.24], [9, 0.24], [11, 0.1]],
  'B3/3 | E4/3 D4/1 | D4/2 C4/1.8,', cloth) // prettier-ignore

// 16. The tune, one cello. G, C, Am7, D | Em, A7/C#, D, G/B.
const told = [[0, 0.34], [4, 0.52], [7, 0.44], [11, 0.6], [15, 0.34], [18, 0.44], [20.5, 0.68], [24.5, 0.74], [29, 0.52], [32, 0.24]] // prettier-ignore
add('qc', 16, 'reads', told,
  `B3/3 A3/.5 G3/.5 | E4/3 D4/1 | C4/1.5 D4/.5 E4/1 G4/1 | D4/3.6, |
   B3/3 A3/.5 G3/.5 | G4/2.5 F#4/.5 E4/1 | A4/1.5 G4/.5 F#4/1 D4/1 | G4/3.6,`,
  song) // prettier-ignore
const near = [[0, 0.12], [5, 0.24], [10, 0.28], [15, 0.16], [21, 0.3], [25, 0.36], [30, 0.26], [32, 0.3]] // prettier-ignore
add(
  'cb',
  16,
  'long',
  near,
  'G1/4 | C2/4 | A1/4 | D2/3.8, | E2/4 | C#2/4 | D2/2 C2/2 | B1/3.8,',
  bed,
)
add('vc', 16, 'long', near, 'D3/4 | E3/4 | C3/4 | C3/3.8, | B2/4 | A2/4 | A2/4 | D3/3.8,', bed)
add('va', 16, 'long', near,
  'G3/4 | G3/2 B3/2 | A3/4 | G3/2 F#3/1.8, | G3/4 | E3/4 | F#3/4 | G3/1 A3/1 B3/1 D4/.8,',
  bed) // prettier-ignore
add('v2', 33, 'long', [[0, 0.05], [3, 0.24], [8, 0.3], [13, 0.22], [15, 0.3]],
  'B3/1 E4/2 | E4/2 C#4/2 | D4/4 | D4/3.8,', bed) // prettier-ignore

// 47. The violins take it. Under them the violas rock, and the cellos sing against it:
// up where it falls, and in the bar where it rests they answer with its own four notes.
// G D/F#, Em Em/D, C Am, D7 | B7/D#, Em Em/D, Am/C D/C, G/B B7.
const handed = [[0, 0.26], [5, 0.44], [8, 0.36], [12, 0.48], [16, 0.32], [21, 0.42], [22, 0.5], [26, 0.58], [30, 0.46], [33, 0.26]] // prettier-ignore
add('v1', 47, 'long', handed,
  `D5/.5 C5/.5 | B4/3 A4/.5 G4/.5 | E5/3 D5/1 | C5/1.5 D5/.5 E5/1 G5/1 | D5/3.6, |
   B4/3 A4/.5 G4/.5 | G5/2.5 F#5/.5 E5/1 | A5/1.5 G5/.5 F#5/1 D5/1 | G5/2 F#5/1.6,`,
  song) // prettier-ignore
const moves = [[0, 0.24], [6, 0.36], [12, 0.42], [16, 0.28], [22, 0.44], [26, 0.5], [30, 0.4], [32, 0.24]] // prettier-ignore
add('v2', 48, 'long', moves,
  'D4/4 | G4/4 | G4/4 | A4/3.8, | F#4/3.8, | B4/4 | C5/2 A4/2 | B4/2 A4/1.6,',
  { ...song, vibrato: 0.5 }) // prettier-ignore
add('va', 48, 'reads', dim(moves, 0.86),
  `G3/.5 B3 G3 B3 G3 B3 A3 D4 | G3 B3 E4 B3 G3 B3 E4 B3 | G3 C4 E4 C4 A3 C4 E4 C4 | A3 D4 A3 D4 F#3 A3 D4 A3 |
   F#3 B3 D#4 B3 F#3 B3 D#4 B3 | G3 B3 E4 B3 G3 B3 E4 B3 | A3 C4 E4 C4 A3 D4 F#4 D4 | G3 B3 D4 B3 F#3 B3 D#4 B3`,
  { ...bed, attack: 0.08 }) // prettier-ignore
const answers = [[0, 0.26], [3, 0.38], [8, 0.42], [12, 0.38], [14.5, 0.56], [17, 0.42], [23, 0.44], [25, 0.5], [30, 0.4], [32, 0.24]] // prettier-ignore
const counter = `D3/1 G3/1 B3/1 A3/1 | G3/1.5 F#3/.5 E3/1 G3/1 | E4/1.5 D4/.5 C4/1 A3/1 | G3/1 F#3/.5 E3/.5 C4/2 |
   B3/1 A3/1 F#3/1.8, | G3/1 A3/1 B3/1 D4/1 | E4/2 D4/1 C4/1 | B3/2 A3/1.6,`
add('vc', 48, 'long', answers, counter, { ...song, press: 0.48 })
add('qc', 48, 'reads', dim(answers, 0.8), counter, { ...song, press: 0.48 })
add('cb', 48, 'long', dim(moves, 0.9),
  'G2/3 F#2/1 | E2/2 D2/2 | C2/2 A1/2 | D2/3.8, | D#2/4 | E2/2 D2/2 | C2/4 | B1/3.8,',
  bed) // prettier-ignore

// 80. The climb. The bass goes up a step each bar: E, F, G, Ab, Bb. In each bar the first violins
// have the four notes of the tune pressed together, and the second violins hold a note too long
// and let it down. Em C/E, F Dm/F, Gm Eb/G, Ab Fm/Ab, Bb sus, Bb9.
const climbs = [[0, 0.26], [4, 0.33], [8, 0.41], [12, 0.5], [16, 0.61], [20, 0.76], [23, 0.9], [24, 0.94]] // prettier-ignore
add('v1', 80, 'long', climbs,
  `B4/2 A4/.5 G4/.5 C5/1 | C5/2 Bb4/.5 A4/.5 D5/1 | D5/2 C5/.5 Bb4/.5 Eb5/1 | Eb5/2 Db5/.5 C5/.5 F5/1 |
   F5/2 Eb5/.5 D5/.5 Bb5/1 | C6/2 Bb5/1 Ab5/1`,
  full) // prettier-ignore
add('v2', 80, 'long', dim(climbs, 0.92),
  'E4/3 G4/1 | G4/2 F4/1 A4/1 | A4/2 G4/1 Bb4/1 | Bb4/2 Ab4/1 C5/1 | C5/2 Bb4/1 D5/1 | F5/2 D5/1 F5/1',
  full) // prettier-ignore
add('va', 80, 'reads', dim(climbs, 0.84),
  `G3/.5 B3 E4 B3 G3 C4 E4 C4 | A3 C4 F4 C4 A3 D4 F4 D4 | Bb3 D4 G4 D4 Bb3 Eb4 G4 Eb4 | C4 Eb4 Ab4 Eb4 C4 F4 Ab4 F4 |
   Bb3 Eb4 F4 Eb4 Bb3 D4 F4 D4 | D4 F4 Ab4 F4 D4 F4 Ab4 F4`,
  { ...song, attack: 0.06 }) // prettier-ignore
const lifts = 'B2/1 E3/1 G3/2 | C3/1 F3/1 A3/2 | D3/1 G3/1 Bb3/2 | Eb3/1 Ab3/1 C4/2 | F3/1 Bb3/1 Eb4/1 D4/1 | Ab3/1 Bb3/1 D4/2' // prettier-ignore
add('vc', 80, 'long', dim(climbs, 0.76), lifts, { ...full, press: 0.42 })
add('qc', 80, 'reads', dim(climbs, 0.7), lifts, { ...full, press: 0.46 })
add('cb', 80, 'long', dim(climbs, 0.85), 'E2/4 | F2/4 | G2/4 | Ab2/4 | Bb1/4 | Bb1/4', ground)

// 104. The top of the road, in E flat, everybody. The violins have the tune in octaves.
// Eb Bb/D, Cm Cm/Bb, Ab, Eb/Bb | Cm with the ninth leap over it, Am7b5 D7, and G again.
const top = [[0, 0.94], [4, 1], [7, 0.92], [11, 0.98], [14, 0.88], [16, 1], [18, 1], [20, 0.84], [23, 0.64], [24, 0.54], [26, 0.42], [28, 0.24]] // prettier-ignore
add('v1', 104, 'long', top,
  `G5/3 F5/.5 Eb5/.5 | Eb6/2.5 D6/.5 C6/1 | Ab5/1.5 Bb5/.5 C6/1 Eb6/1 | G5/3 F5/.5 Eb5/.5 |
   F6/2 Eb6/1 D6/1 | C6/1.5 Bb5/.5 A5/1 F#5/1 | G5/3.6,`,
  full) // prettier-ignore
add('v2', 104, 'long', top,
  `G4+Eb5/3 F4/.5 Eb4/.5 | C5+Eb5/2.5 D5/.5 C5/1 | Ab4+C5/1.5 Bb4/.5 C5/1 C5+Eb5/1 | G4+Eb5/3 F4/.5 Eb4/.5 |
   C5+F5/2 C5+Eb5/1 D5/1 | C5/1.5 Bb4/.5 A4/1 F#4/1 | G4/3.6,`,
  full) // prettier-ignore
add('va', 104, 'long', dim(top, 0.8),
  `Bb3+Eb4/3 F3+Bb3/1 | Eb4+G4/2 Eb4+G4/2 | C4+Eb4/2 C4+Eb4/2 | Bb3+Eb4/3 F3+Bb3/1 |
   Eb4+G4/2 Eb4+G4/2 | C4+Eb4/2 C4+D4/2 | B3+D4/3.6,`,
  full) // prettier-ignore
const below = `G3/1 Bb3/1 Eb4/1 Bb3/1 | G3/1 C4/1 Eb4/1 G4/1 | F4/1.5 Eb4/.5 C4/1 Ab3/1 | G3/1 Bb3/1 Eb4/1 Ab3/1 |
   C3/1 G3/1 Bb3/1 G3/1 | G3/2 F#3/2 | G3/3.6,`
add('vc', 104, 'long', dim(top, 0.72), below, { ...full, press: 0.4 })
add('qc', 104, 'reads', dim(top, 0.66), below, { ...full, press: 0.44 })
add('cb', 104, 'long', dim(top, 0.9),
  'Eb2/3 D2/1 | C2/2 Bb1/2 | Ab1/4 | Bb1/4 | C2/4 | A1/2 D2/2 | B1/3.6,',
  ground) // prettier-ignore

// 131. One violin, and chords held under a cloth. Cmaj7, Am9, D9 sus, G/D D7, G.
// The last time the three notes fall there is no leap: they are home.
add('sv', 131, 'reads', [[0, 0.28], [2, 0.4], [5, 0.5], [8, 0.4], [12, 0.54], [14, 0.36], [18, 0.3], [23, 0.06]],
  'D5/.5 C5/.5 | B4/3 A4/.5 G4/.5 | E5/3 D5/1 | C5/1.5 D5/.5 E5/1 G5/1 | B4/2.5 A4/1.3, | G4/5.8,',
  { ...song, place: 0.28, vibrato: 0.52 }) // prettier-ignore
const rests = [[0, 0.08], [3, 0.2], [6, 0.24], [10, 0.28], [14, 0.2], [18, 0.2], [22, 0.12], [26, 0.03]] // prettier-ignore
add('cb', 132, 'long', rests, 'C2/4 | A1/4 | D2/7.8, | G1/9.8,', cloth)
add('vc', 132, 'long', rests, 'E3/4 | C3/4 | A2/4 | B2/2.5 A2/1.3, | D3/9.8,', cloth)
add('va', 132, 'long', rests, 'G3/12 | G3/2.5 F#3/1.3, | G3/9.8,', cloth)
add('v2', 132, 'long', rests, 'E4/4 | C4/8 | D4/2.5 C4/1.5 | C4/1 B3/8.8,', cloth)
add(
  'v1',
  149,
  'long',
  [
    [0, 0.03],
    [3, 0.2],
    [6, 0.12],
    [9, 0.02],
  ],
  'D6/8.8,',
  {
    ...cloth,
    place: 0.3,
    fingers: 'Harmonics',
  },
)
// The cello that began it says the three notes last.
add('qc', 150, 'reads', [[0, 0.2], [2, 0.32], [5, 0.2], [8, 0.03]], 'B3/2 A3/1 G3/4.8,', {
  ...song,
  place: 0.24,
}) // prettier-ignore
