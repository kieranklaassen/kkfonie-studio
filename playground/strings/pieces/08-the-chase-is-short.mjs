// Seven eighths, two and two and three, and somebody running. The violas start it, everybody joins
// it one after the other, a tune in long steps goes over it, and in the middle they hide: fingers
// only. Then all of it comes back a fourth higher and stops at the wall.
import { book, hands, rep } from '../write.mjs'
const BAR = 7
const bar = (n) => (n - 1) * BAR
export const { scenes, voices, END, lead, desk, add } = book({
  // One beat is one eighth.
  scenes: [
    { name: 'the run', at: 0, bar: 7, bpm: 296, shape: [[0, 0.95], [28, 1], [136, 1.02], [140, 0.98], [220, 1], [260, 1.03], [265, 0.97]] }, // prettier-ignore
    { name: 'fingers', at: bar(39), bar: 7, bpm: 286, shape: [[0, 0.95], [6, 1], [44, 0.98], [49, 0.94]] }, // prettier-ignore
    { name: 'again', at: bar(46), bar: 7, bpm: 298, shape: [[0, 0.95], [28, 1], [35, 0.96], [37, 1], [112, 1.03], [126, 1.02], [133, 0.93], [140, 0.86], [147, 0.8]] }, // prettier-ignore
  ],
  end: bar(67) + 12,
  players: {
    v1: { level: 6 },
    v2: { level: 3.5 },
    va: { level: 0 },
    vc: { level: 1.5 },
    cb: { level: 5 },
    ce: { solo: 'cello', pan: 0.15, level: -1 },
    so: { solo: 'violin', pan: -0.15, level: 0 },
  },
  ride: [[0, 1.5], [bar(13), 0], [bar(21), 0], [bar(33), 0.5], [bar(37), 1.5], [bar(39), 5], [bar(46), 2], [bar(49), 2.5], [bar(51), 4], [bar(57), 4.5], [bar(63), 5]], // prettier-ignore
  walls: 1.5,
  hall: 1.9,
  grip: 4,
  target: -16.5,
})
const dim = (list, x) => list.map(([b, d]) => [b, d * x])
const bars = (list) => list.map(([b, d]) => [bar(b), d])
const fly = { ...hands.spring, place: 0.4 }
const bite = { ...hands.bite, press: 0.42 }
const low = { ...hands.heave, attack: 0.04, release: 0.25, press: 0.3 }
const sing = { ...hands.sing, place: 0.38, vibrato: 0.66 }
const run = { ...hands.run, press: 0.48 }
const finger = { ...hands.finger, place: 0.37 }

// The figure: four notes of a chord, laid over seven. Every other bar ends another way, and
// `three` is the same figure grouped three and two and two.
const A = (a, b, c, d) => `${a}/1> ${b} ${c}> ${b} ${d}> ${a} ${b}`
const B = (a, b, c, d) => `${a}/1> ${b} ${c}> ${b} ${d}> ${c} ${d}`
const three = (a, b, c, d) => `${a}/1> ${b} ${d} ${c}> ${b} ${d}> ${b}`
// The same in halves of an eighth, for when there are more players running.
const twice = (a, b, c, d) =>
  `${a}/.5> ${b} ${a} ${b} ${c}> ${b} ${c} ${b} ${d}> ${b} ${c} ${b} ${a} ${b}`
const C = {
  cm: ['C4', 'G3', 'Eb4', 'D4'],
  ab: ['C4', 'Ab3', 'Eb4', 'Bb3'],
  bb: ['D4', 'Bb3', 'F4', 'C4'],
  eb: ['Eb4', 'Bb3', 'G4', 'F4'],
  fm: ['C4', 'Ab3', 'F4', 'Eb4'],
  g7: ['B3', 'G3', 'F4', 'D4'],
  db: ['Db4', 'Ab3', 'F4', 'Eb4'],
  d0: ['D4', 'Ab3', 'F4', 'C4'],
  cmEb: ['Eb4', 'C4', 'G4', 'Bb3'],
  // the return, a fourth higher
  f: ['F4', 'C4', 'Ab4', 'G4'],
  dbf: ['F4', 'Db4', 'Ab4', 'Eb4'],
  ebf: ['G4', 'Eb4', 'Bb4', 'F4'],
  bbm: ['F4', 'Db4', 'Bb4', 'Ab4'],
  c7: ['E4', 'C4', 'Bb4', 'G4'],
  gb: ['Gb4', 'Db4', 'Bb4', 'Ab4'],
  g0: ['G4', 'Db4', 'Bb4', 'F4'],
  fmAb: ['Ab4', 'F4', 'C5', 'G4'],
}
const figure = (list, how = [A, B]) => list.map((k, i) => how[i % how.length](...C[k])).join(' | ')

// 1 to 4. The violas alone, thrown, with one plucked low C to each bar.
add('va', 0, 'throw', bars([[1, 0.2], [3, 0.3], [5, 0.36], [8, 0.42], [12, 0.56], [13, 0.4], [20, 0.62]]),
  figure(['cm', 'cm', 'cm', 'cm', 'cm', 'cm', 'ab', 'cm', 'cm', 'cm', 'db']) + ' | ' + three(...C.g7) + ' | ' +
  figure(['cm', 'fm', 'bb', 'eb', 'ab', 'd0', 'g7']) + ' | ' + three(...C.g7),
  fly) // prettier-ignore
add('cb', 0, 'pluck', bars([[1, 0.4], [5, 0.44], [12, 0.52], [13, 0.44], [20, 0.62]]),
  `${rep(3, 'C2/7 |')} C2/4 C2/3 | ${rep(3, 'C2/4 G1/3 |')} C2/4> -/3 | ${rep(3, 'C2/4 G1/3 |')} G1/3> G1/2> B1/2> |
   C2/4> G1/3 | F2/4> C2/3 | Bb1/4> F2/3 | Eb2/4> Bb1/3 | Ab1/4> Eb2/3 | D2/4> Ab1/3 | G1/4> D2/3 | G1/3> A1/2> B1/2>`,
  { ...finger, release: 1.1 }) // prettier-ignore

// 5 to 12. The second violins fill the gaps, the cellos mark two, two and three, and every fourth
// bar somebody runs into something.
const gaps = (a, b) => `-/1 ${a}/1 - ${a} - ${b}/.5 ${b} ${a}/1`
add('v2', bar(5), 'throw', bars([[1, 0.3], [4, 0.46], [8, 0.62], [9, 0.46], [16, 0.7]]),
  `${gaps('G4', 'Ab4')} | ${gaps('G4', 'Ab4')} | ${gaps('Ab4', 'G4')} | G4/1> -/6 | ${gaps('G4', 'Ab4')} | ${gaps('G4', 'Ab4')} | ${gaps('Ab4', 'Bb4')} |
   G4/.5> Ab4 B4 Ab4 G4 Ab4 B4> D5 B4 Ab4 B4> D5 F5 D5`,
  fly) // prettier-ignore
const marks = (a, b = a, c = b) => `${a}/.8>' -/1.2 ${b}/.8>' -/1.2 ${c}/.8>' -/1.2 ${c}/.8' -/.2`
add('vc', bar(5), 'short', bars([[1, 0.44], [4, 0.56], [8, 0.72], [9, 0.56], [16, 0.8]]),
  `${marks('C3')} | ${marks('C3', 'C3', 'G2')} | ${marks('C3', 'Ab2')} | C3/1>' -/6 | ${marks('C3')} | ${marks('C3', 'C3', 'G2')} | ${marks('Db3', 'Ab2')} |
   G2/1>' - G2' G2>' - B2>' B2' |
   ${marks('C3', 'G2', 'C3')} | ${marks('F3', 'C3', 'F3')} | ${marks('Bb2', 'F3', 'Bb2')} | ${marks('Eb3', 'Bb2', 'Eb3')} |
   ${marks('Ab2', 'Eb3', 'Ab2')} | ${marks('D3', 'Ab2', 'D3')} | ${marks('G2', 'D3', 'G2')} | G2/1>' - G2' A2>' - B2>' B2'`,
  low) // prettier-ignore
add('v1', bar(8), 'each', 0.62, 'Eb5+C6/1.4>, -/5.5', { ...bite, vibrato: 0.5 })
add('v1', bar(12), 'each', [[0, 0.5], [6, 0.8]], 'F5/3> D5/2> B4+G5/1.8>,', bite) // prettier-ignore

// 13 to 20. Round the corners, one chord to each: Cm, Fm, Bb, Eb, Ab, D half diminished, G, G.
// First and second violins run by turns, and land where the other one starts.
add('v1', bar(13), 'reads', bars([[1, 0.56], [2, 0.74], [4, 0.76], [6, 0.8], [8, 0.8], [9, 0.94]]),
  `C5/.5> D5 Eb5 F5 G5> F5 Eb5 D5 Eb5> F5 G5 Ab5 Bb5 B5 | C6/1.4>, -/5.5 |
   Bb4/.5> C5 D5 Eb5 F5> Eb5 D5 C5 D5> Eb5 F5 G5 Ab5 A5 | Bb5/1.4>, -/5.5 |
   Ab5/.5> G5 F5 Eb5 C5> Eb5 F5 G5 Ab5> Bb5 C6 Eb6 D6 C6 | D6/1.4>, -/5.5 |
   B4/.5> C5 D5 F5 Ab5> G5 F5 D5 F5> G5 Ab5 B5 D6 B5 | G5/.5> Ab5 B5 C6 D6 B5 G5> Ab5 B5 D6 B5> G5 F5 D5`,
  run) // prettier-ignore
add('v2', bar(13), 'reads', bars([[1, 0.5], [2, 0.7], [4, 0.72], [6, 0.78], [8, 0.8], [9, 0.94]]),
  `Eb4/2 G4 Ab4/3 | F4/.5> G4 Ab4 Bb4 C5> Bb4 Ab4 G4 Ab4> Bb4 C5 D5 Eb5 E5 |
   F5/1.4>, -/5.5 | Eb4/.5> F4 G4 Ab4 Bb4> Ab4 G4 F4 G4> Ab4 Bb4 C5 D5 Eb5 |
   C5/1.4>, -/5.5 | F5/.5> Eb5 D5 C5 Ab4> C5 D5 Eb5 F5> D5 C5 Ab4 F4 D4 |
   D4/2 F4 Ab4/3 | D4/.5> F4 Ab4 B4 D5 B4 Ab4> B4 D5 F5 D5> B4 Ab4 F4`,
  run) // prettier-ignore

// 21 to 32. The tune in long steps, cellos: Cm Cm Ab Bb, Fm Fm G G7, Db Cm/Eb Fm6 G.
// Where it comes down at the end, the bass comes up to meet it.
const walk = ['cm', 'cm', 'ab', 'bb', 'fm', 'fm', 'cm', 'g7', 'db', 'cmEb', 'd0', 'g7']
const tuneC = `G3/7 | C4/4 D4/3 | Eb4/7 | D4/4 Bb3/2.8, | C4/7 | Eb4/4 F4/3 | G4/7 | F4/4 D4/2.8, |
   Ab4/7 | G4/4 Eb4/3 | F4/4 C4/3 | D4/6.8,`
const spoken = bars([[1, 0.74], [3, 0.76], [5, 0.66], [7, 0.82], [8.5, 0.72], [9, 0.92], [12, 0.76], [13, 0.6]]) // prettier-ignore
add('vc', bar(21), 'long', spoken, tuneC, { ...sing, press: 0.44 })
add('ce', bar(21), 'reads', dim(spoken, 0.95), tuneC, sing)
add('va', bar(21), 'throw', bars([[1, 0.34], [7, 0.42], [9, 0.48], [13, 0.56]]), figure(walk), fly) // prettier-ignore
add('cb', bar(21), 'each', bars([[1, 0.46], [7, 0.56], [9, 0.66], [13, 0.66]]),
  `C2/3.8> -/.2 G1/2.6 -/.4 | C2/3.8> -/.2 C2/2.6 -/.4 | Ab1/3.8> -/.2 Eb2/2.6 -/.4 | Bb1/3.8> -/.2 F2/2.6 -/.4 |
   F2/3.8> -/.2 C2/2.6 -/.4 | F2/3.8> -/.2 F2/2.6 -/.4 | G2/3.8> -/.2 G2/2.6 -/.4 | G1/3.8> -/.2 G1/2.6 -/.4 |
   Db2/3.8> -/.2 Db2/2.6 -/.4 | Eb2/3.8> -/.2 Eb2/2.6 -/.4 | F2/3.8> -/.2 F2/2.6 -/.4 | G2/3.8> -/.2 G1/2.6 -/.4`,
  low) // prettier-ignore
const sparks = (a, b, c) => `-/2 ${a}/.5 ${b} -/1 -/1 ${c}/.5 ${b} ${a}/1`
add('v2', bar(21), 'throw', bars([[1, 0.34], [7, 0.46], [13, 0.62]]),
  `${sparks('G4', 'C5', 'Eb5')} | ${sparks('G4', 'C5', 'Eb5')} | ${sparks('Ab4', 'C5', 'Eb5')} | ${sparks('F4', 'Bb4', 'D5')} |
   ${sparks('F4', 'Ab4', 'C5')} | ${sparks('Ab4', 'C5', 'Eb5')} | ${sparks('G4', 'C5', 'Eb5')} | ${sparks('G4', 'B4', 'D5')} |
   ${sparks('F4', 'Ab4', 'Db5')} | ${sparks('G4', 'C5', 'Eb5')} | ${sparks('Ab4', 'C5', 'D5')} | ${sparks('G4', 'B4', 'D5')}`,
  fly) // prettier-ignore
// The first violins look over the wall where the tune takes a breath.
add('v1', bar(24), 'reads', [[0, 0.34], [7, 0.56]],
  '-/4 F5/.5 G5 Ab5 Bb5 C6 D6 | C6/1.4, -/5.5', run) // prettier-ignore
add('v1', bar(28), 'reads', [[0, 0.4], [7, 0.66], [14, 0.6]],
  "-/3 D5/.5 F5 G5 Ab5 B5 D6 F6 D6 | F6/1.4>, -/5.5", run) // prettier-ignore

// 33 to 38. Three and two and two. Ab, Bb, Cm, Db, D half diminished, G, and into a wall.
const knock = (x, y) => `${x}/1>' -/2 ${y}/1>' -/1 ${y}/1>' -/1`
const wall = bars([[1, 0.6], [3, 0.72], [5, 0.86], [6.4, 1], [7, 1]]) // prettier-ignore
add('v1', bar(33), 'each', wall,
  `${knock('C5+Eb5', 'Eb5+Ab5')} | ${knock('D5+F5', 'F5+Bb5')} | ${knock('Eb5+G5', 'G5+C6')} | ${knock('F5+Ab5', 'Ab5+Db6')} |
   D5/.5> F5 Ab5 C6 D6 C6 Ab5> C6 D6 F6 D6> C6 Ab5 F5 | B5+G5/1.6>, -/5`,
  bite) // prettier-ignore
add('v2', bar(33), 'each', dim(wall, 0.95),
  `${knock('Eb4+Ab4', 'Ab4+C5')} | ${knock('F4+Bb4', 'Bb4+D5')} | ${knock('G4+C5', 'C5+Eb5')} | ${knock('Ab4+Db5', 'Db5+F5')} |
   D4/.5> F4 Ab4 C5 D5 C5 Ab4> C5 D5 F5 D5> C5 Ab4 F4 | D5+F5/1.6>, -/5`,
  bite) // prettier-ignore
add('va', bar(33), 'throw', dim(wall, 0.85),
  `${['ab', 'bb', 'cm', 'db', 'd0'].map((k) => three(...C[k])).join(' | ')} | G3+B3/1.6>, -/5`,
  fly) // prettier-ignore
const heads = (a, b) => `${a}/1>' - ${a}' ${b}>' - ${b}>' -`
add('vc', bar(33), 'short', dim(wall, 0.95),
  `${heads('Ab2', 'Eb3')} | ${heads('Bb2', 'F3')} | ${heads('C3', 'G3')} | ${heads('Db3', 'Ab3')} | ${heads('D3', 'Ab3')} | G2/1.6>, -/5`,
  low) // prettier-ignore
add('cb', bar(33), 'each', dim(wall, 0.8),
  `Ab1/2.6> -/.4 Ab1/1.6> -/.4 Ab1/1.6> -/.4 | Bb1/2.6> -/.4 Bb1/1.6> -/.4 Bb1/1.6> -/.4 | C2/2.6> -/.4 C2/1.6> -/.4 C2/1.6> -/.4 |
   Db2/2.6> -/.4 Db2/1.6> -/.4 Db2/1.6> -/.4 | D2/2.6> -/.4 D2/1.6> -/.4 D2/1.6> -/.4 | G1/1.6>, -/5`,
  low) // prettier-ignore

// 39 to 45. They hide. The figure goes from hand to hand, plucked, and one violin breathes the
// first steps of the tune. Cm, Cm, Ab minor, Ab minor, Cm, Fm6, G.
const hush = bars([[1, 0.42], [3, 0.46], [5, 0.4], [7, 0.48], [8, 0.58]]) // prettier-ignore
add('va', bar(39), 'pluck', hush,
  `-/2 Eb4/1 G3 D4 C4 G3 | C4 G3 Eb4 G3 -/3 | -/2 Eb4/1 Ab3 Cb4 Eb4 Ab3 | Cb4 Ab3 Eb4 Ab3 -/3 |
   -/2 Eb4/1 G3 D4 C4 G3 | C4 Ab3 F4 D4 -/3 | B3/1 G3 D4 G3 F4 D4 B3`.replaceAll('Cb4', 'B3'),
  finger) // prettier-ignore
add('v2', bar(39), 'pluck', hush,
  `-/7 | -/4 D5/1 C5 G4 | -/7 | -/4 Eb5/1 B4 Ab4 | -/4 -/1 G4/1 C5 | -/4 D5/1 C5 Ab4 | G4/1 -/1 B4/1 -/1 D5/1 B4 G4`,
  finger) // prettier-ignore
add('vc', bar(39), 'pluck', hush, 'C3/4 G3/3 | C3/7 | Ab2/4 Eb3/3 | Ab2/7 | G2/4 Eb3/3 | F2/4 C3/3 | G2/4 F3/3', {
  ...finger,
  release: 1.2,
}) // prettier-ignore
add('cb', bar(39), 'pluck', hush, 'C2/7 | -/7 | Ab1/7 | -/7 | G1/7 | F1/7 | G1/4 G1/3', { ...finger, release: 1.6 }) // prettier-ignore
add('so', bar(40), 'reads', [[0, 0.2], [7, 0.36], [14, 0.44], [28, 0.4], [34, 0.12]],
  'G4/7 | C5/4 B4/3 | Eb5/7 | D5/4 C5/3 | Ab4/4 D5/2.8,',
  { ...hands.sing, place: 0.22, mute: 0.1, vibrato: 0.35, press: 0.45 }) // prettier-ignore

// 46 to 50. Up again over a low G: G7, Cm/G, Bdim, Ddim, and C7.
const gathers = bars([[1, 0.26], [3, 0.44], [5, 0.7], [5.9, 0.98]]) // prettier-ignore
add('va', bar(46), 'throw', gathers,
  `${A('B3', 'G3', 'F4', 'D4')} | ${B('C4', 'G3', 'Eb4', 'D4')} | ${twice('D4', 'B3', 'F4', 'Ab4')} | ${twice('F4', 'D4', 'Ab4', 'B4')} |
   G3/.5> Ab3 Bb3 C4 Db4 E4 F4> E4 F4 G4 Ab4> Bb4 C5 E4`,
  fly) // prettier-ignore
add('v2', bar(47), 'throw', gathers.slice(1).map(([b, d]) => [b - 7, d]),
  `${gaps('G4', 'Ab4')} | ${gaps('Ab4', 'B4')} | F4/.5> Ab4 F4 Ab4 B4> Ab4 B4 Ab4 D5> B4 D5 B4 F5 D5 | E4/.5> F4 G4 Ab4 Bb4 C5 Db5> C5 Db5 E5 F5> E5 Db5 Bb4`,
  fly) // prettier-ignore
add('v1', bar(49), 'reads', [[0, 0.5], [7, 0.76], [13.6, 1]],
  "-/3 D5/.5 F5 Ab5 G5 F5 Ab5 B5 Ab5 | G4/.5> Ab4 Bb4 C5 Db5 E5 F5> E5 F5 G5 Ab5> Bb5 C6 E6", run) // prettier-ignore
add('vc', bar(46), 'short', dim(gathers, 0.9),
  `G2/1>' -/6 | G2/1>' -/3 G2/1>' -/2 | G2/1>' -/1 G2/1>' -/1 G2/1>' -/2 | G2/1>' -/1 G2/1>' -/1 G2/1>' - G2' | C3/1>' C3' Db3>' Db3' E3>' E3' E3'`,
  low) // prettier-ignore
add('cb', bar(46), 'each', dim(gathers, 0.75), 'G1/13.8, | G1/13.8, | C2/4> C2/2.8>,', low)

// 51 to 62. All of it, a fourth higher: Fm Fm Db Eb, Bbm Bbm Fm/C C7, Gb Fm/Ab Bbm6 G7.
// Both violins have the tune in octaves, and the second ones leave it to run where it stands still.
const over = ['f', 'f', 'dbf', 'ebf', 'bbm', 'bbm', 'f', 'c7', 'gb', 'fmAb', 'g0']
const top = bars([[1, 0.86], [3, 0.92], [5, 0.84], [7, 0.96], [8.5, 0.88], [9, 1], [11, 0.96], [12, 0.9], [13, 1]]) // prettier-ignore
add('v1', bar(51), 'long', top,
  `C5+C6/7> | F5/4 G5/3 | Ab5/7> | G5/4 Eb5/2.8, | F5/7> | Ab5/4 Bb5/3 | C6/7> | Bb5/4 G5/2.8, |
   Db6/7> | C6/4 Ab5/3 | Bb5/4 Ab5/3`,
  { ...sing, attack: 0.07 }) // prettier-ignore
add('v2', bar(51), 'long', dim(top, 0.95), 'C4/7> | F4/4 G4/3', { ...sing, attack: 0.07 })
add('v2', bar(53), 'reads', dim(top, 0.95).map(([b, d]) => [b - 14, d]), `Ab4/2 Ab4/.5> Bb4 C5 Db5 Eb5 F5 Eb5 Db5 C5 Bb4 | G4/4 Eb4/2.8, |
   F4/2 Bb4/.5> C5 Db5 Eb5 F5 Ab5 F5 Eb5 Db5 Bb4 | Ab4/4 Bb4/3 | C5/2 F4/.5> G4 Ab4 Bb4 C5 Db5 C5 Bb4 Ab4 G4 | Bb4/4 G4/2.8, |
   Db5/2 Gb4/.5> Ab4 Bb4 C5 Db5 F5 Eb5 Db5 C5 Bb4 | C5/4 Ab4/3 | Bb4/4 Ab4/3 | G4/4 D4/.5> F4 G4 Ab4 B4 D5`,
  { ...sing, attack: 0.07 }) // prettier-ignore
add('v1', bar(62), 'reads', 1, 'G5/4 F5/.5> G5 Ab5 B5 C6 D6', { ...sing, attack: 0.07 })
add('va', bar(51), 'throw', dim(top, 0.85), `${over.map((k) => twice(...C[k])).join(' | ')} | ${twice('B3', 'G3', 'F4', 'D4')}`, fly) // prettier-ignore
// The cellos have marks at first, and then a line of their own that climbs against the tune.
add('vc', bar(51), 'short', dim(top, 0.95).slice(0, 4),
  `${marks('F3', 'C3', 'F3')} | ${marks('F3', 'C3', 'F3')} | ${marks('Db3', 'Ab2', 'Db3')} | ${marks('Eb3', 'Bb2', 'Eb3')}`,
  low) // prettier-ignore
add('vc', bar(55), 'long', [[0, 0.56], [28, 0.64], [55, 0.74]],
  `Db4/4> C4/3 | Bb3/2 Db4/2 F4/3 | C4/4> Ab3/3 | G3/2 Bb3/2 C4/3 | Bb3/2> Db4/2 F4/3 | Ab3/2 C4/2 F4/3 | Bb3/2 Db4/2 F4/3 | F4/4 D4/2.8,`,
  { ...sing, press: 0.4 }) // prettier-ignore
const strides = (list) => list.map(([a, b]) => `${a}/3.7> -/.3 ${b}/2.6> -/.4`).join(' | ')
add('cb', bar(51), 'each', dim(top, 0.8),
  strides([['F2', 'C2'], ['F2', 'C2'], ['Db2', 'Ab1'], ['Eb2', 'Bb1'], ['Bb1', 'F2'], ['Bb1', 'Db2'], ['C2', 'C2'], ['C2', 'E2'], ['Gb2', 'Gb1'], ['Ab1', 'Ab1'], ['Bb1', 'Db2'], ['G1', 'B1']]),
  low) // prettier-ignore

// 63 to 67. Home by the short way: Cm, Ab, Db, G7 with everybody running up, and the stop.
const end = [[0, 0.82], [14, 0.86], [20, 0.94], [21, 0.8], [27.6, 1]] // prettier-ignore
const stop = { ...bite, vibrato: 0.5, release: 0.6 }
add('v1', bar(63), 'each', end,
  `${knock('Eb5+C6', 'G5+Eb6')} | ${knock('Eb5+C6', 'Ab5+Eb6')} | ${knock('F5+Db6', 'Ab5+F6')} |
   G4/.5> Ab4 B4 C5 D5 F5 G5> Ab5 B5 C6 D6> B5 D6 F6`,
  stop) // prettier-ignore
add('v2', bar(63), 'each', end,
  `${knock('G4+Eb5', 'C5+G5')} | ${knock('Ab4+Eb5', 'C5+Ab5')} | ${knock('Ab4+F5', 'Db5+Ab5')} |
   G3/.5> Ab3 B3 C4 D4 F4 G4> Ab4 B4 C5 D5> B4 D5 F5`,
  stop) // prettier-ignore
add('va', bar(63), 'throw', dim(end, 0.9),
  `${twice(...C.cm)} | ${twice(...C.ab)} | ${twice(...C.db)} | G3/.5> Ab3 B3 C4 D4 F4 G4> F4 D4 B3 D4> B3 D4 F4`,
  fly) // prettier-ignore
add('vc', bar(63), 'short', dim(end, 0.95),
  `${heads('C3', 'G3')} | ${heads('Ab2', 'Eb3')} | ${heads('Db3', 'Ab3')} | G2/1>' G2' A2>' A2' B2>' B2' B2'`,
  { ...low, release: 0.8 }) // prettier-ignore
add('cb', bar(63), 'each', dim(end, 0.85),
  `C2/2.6> -/.4 C2/1.6> -/.4 C2/1.6> -/.4 | Ab1/2.6> -/.4 Ab1/1.6> -/.4 Ab1/1.6> -/.4 | Db2/2.6> -/.4 Db2/1.6> -/.4 Db2/1.6> -/.4 |
   G1/1.6> -/.4 G1/1.6> -/.4 G1/2.6> -/.4`,
  { ...low, release: 1 }) // prettier-ignore
// The wall. They lift the bow together and the hall goes on.
const wide = { release: 1.5, vibrato: 0.5 }
add('v1', bar(67), 'each', 1, 'G5+Eb6/2.4>,', { ...bite, ...wide })
add('v2', bar(67), 'each', 1, 'C5+Eb5/2.4>,', { ...bite, ...wide })
add('va', bar(67), 'each', 0.95, 'G3+Eb4/2.4>,', { ...bite, ...wide })
add('vc', bar(67), 'each', 0.9, 'C3+G3/2.4>,', { ...low, ...wide })
add('cb', bar(67), 'each', 0.85, 'C2/2.4>,', { ...low, ...wide })
