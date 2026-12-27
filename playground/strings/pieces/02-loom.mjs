// A loom for forty players and one. Ten quick notes go round and round, three, three, two and two;
// one note at a time is changed for another. A long tune is woven through them, first low, then by
// one violin, then by every violin, and at the end the threads are taken out until one is left.
import { book, hands } from '../write.mjs'
export const { scenes, voices, END, lead, desk, add } = book({
  scenes: [
    {
      name: 'the loom',
      at: 0,
      bar: 5,
      bpm: 104,
      soft: 1.25,
      shape: [[0, 0.93], [5, 0.98], [28, 0.97], [30, 0.94], [32, 1], [66, 1.01], [69, 0.93], [71, 0.98], [90, 1.02], [105, 0.98], [109, 0.93], [111, 1], [115, 1.03], [118, 0.96], [120.5, 1], [135, 1.05], [142, 1], [150, 0.98], [155, 0.9], [159, 0.86], [161, 0.96], [174, 0.92], [180, 0.95], [195, 0.92], [203, 0.84], [208, 0.7], [212, 0.62]], // prettier-ignore
    },
  ],
  end: 215,
  players: {
    v1: { pan: -0.28, level: 1.5 },
    v2: { pan: -0.1 },
    va: { pan: 0.12 },
    vc: { pan: 0.26 },
    cb: { pan: 0.34 },
    sv: { solo: 'violin', pan: -0.12, level: 0.5 },
  },
  ride: [[0, 5], [15, 4], [20, 2.5], [25, 1], [30, -0.5], [45, -2], [60, -2], [70, -1.5], [85, -2.5], [100, -2], [109, -1.5], [115, 0], [120, 1], [126, 2.5], [130, 4], [135, 5], [140, 3.5], [145, 1], [150, -1], [155, -1], [175, 0], [190, 1.5], [200, -6]], // prettier-ignore
  walls: 1.4,
  hall: 1.7,
  grip: 4,
  ratio: 1.9,
  target: -18,
})
const bar = (n) => 5 * (n - 1)
const join = (...x) => x.join(' | ')
// Ten notes: one low thread, one high one, and one that wanders between them.
const turn = (low, high, a, b, c, last = high) =>
  `${low}/.5> ${high} ${a} ${low}> ${high} ${b} ${low}> ${high} ${c} ${last}`
// the same without the leaning, for a bow that goes on
const flow = (...x) => turn(...x).replace(/>/g, '')
// the slow threads: three, three, two and two again, a note for each
const beam = (a, b, c, d) => `${a}/1.5 ${b}/1.5 ${c}/1 ${d}/1`
// single high notes where the high thread passes
const fleck = (a, b = a, c = a, d = c) => `-/.5 ${a} -/1 ${b}/.5 -/1 ${c}/.5 -/.5 ${d}/.5`
const plucked = { ...hands.finger, press: 0.46, release: 1.1 }
const flying = { ...hands.spring, press: 0.42, place: 0.36 }
const draw = { ...hands.sing, place: 0.32, press: 0.48, vibrato: 0.5, attack: 0.14 }
const thread = { ...hands.sing, place: 0.28, press: 0.46, vibrato: 0.24, attack: 0.05, slide: 0 }
const low = { ...hands.heave, place: 0.36, vibrato: 0.42, attack: 0.14, release: 0.7 }

// The second violins have the ten notes. Bars 1 to 6, plucked.
add('v2', 0, 'pluck', [[0, 0.34], [10, 0.38], [20, 0.46], [28, 0.42]], join(
  turn('E4', 'B4', 'F#4', 'F#4', 'F#4'),
  turn('E4', 'B4', 'F#4', 'F#4', 'G4'),
  turn('E4', 'B4', 'F#4', 'G4', 'G4'),
  turn('E4', 'B4', 'G4', 'A4', 'G4'),
  turn('E4', 'B4', 'G4', 'A4', 'F#4'), // a C comes in under it
  turn('D4', 'B4', 'G4', 'A4', 'F#4', 'A4'), // B under it
), plucked) // prettier-ignore
// 7 to 14, short
add('v2', bar(7), 'short', [[0, 0.24], [12, 0.32], [22, 0.38], [33, 0.44], [40, 0.36]], join(
  turn('E4', 'B4', 'F#4', 'G4', 'G4'), // E minor
  turn('E4', 'B4', 'G4', 'G4', 'A4'), // C
  turn('D4', 'B4', 'G4', 'G4', 'A4'), // G over B
  turn('D4', 'A4', 'F#4', 'G4', 'F#4'), // D over A
  turn('E4', 'A4', 'G4', 'G4', 'B4', 'A4'), // A minor 7
  turn('E4', 'C5', 'G4', 'G4', 'A4'), // C
  turn('E4', 'B4', 'G4', 'F#4', 'G4'), // E minor over B
  `${turn('E4', 'B4', 'F#4', 'F#4', 'F#4').split(' ').slice(0, 6).join(' ')} D4> B4 F#4 A4`, // B
), { ...flying, place: 0.3 }) // prettier-ignore
// 15 to 23, slurred
add('v2', bar(15), 'long', [[0, 0.24], [10, 0.3], [22, 0.4], [30, 0.44], [36, 0.34], [40, 0.36], [45, 0.58]], join(
  flow('E4', 'B4', 'G4', 'F#4', 'G4'), // E minor
  flow('E4', 'B4', 'G4', 'G4', 'A4'), // C
  flow('D4', 'B4', 'G4', 'G4', 'A4'), // G over B
  flow('D4', 'A4', 'F#4', 'F#4', 'G4'), // D over F sharp
  flow('E4', 'B4', 'G4', 'G4', 'F#4'), // E minor over G
  flow('E4', 'C5', 'A4', 'A4', 'G4'), // A minor 9
  flow('E4', 'B4', 'G4', 'A4', 'G4'), // C
  'E4 B4 F#4 E4 B4 F#4 D4 B4 F#4 A4', // B minor
  flow('E4', 'C#5', 'A4', 'A4', 'B4'), // A over C sharp: a window
), thread) // prettier-ignore

// The violas: the slow threads, plucked and then thrown.
add('va', bar(3), 'pluck', [[0, 0.3], [10, 0.4], [18, 0.38], [30, 0.44], [40, 0.44]], join(
  beam('E3', 'B3', 'E3', 'B3'), beam('E3', 'B3', 'G3', 'B3'), beam('E3', 'G3', 'C4', 'G3'), beam('D3', 'B3', 'G3', 'A3'),
  beam('E3', 'B3', 'G3', 'B3'), beam('E3', 'G3', 'C4', 'G3'), beam('D3', 'B3', 'G3', 'B3'), beam('D3', 'A3', 'F#3', 'A3'),
), plucked) // prettier-ignore
add('va', bar(11), 'throw', [[0, 0.26], [10, 0.36], [15, 0.4], [20, 0.32]], join(
  'E3/1 C4/.5 A3/1.5 E3/.5 C4/.5 A3/1', 'E3/1 C4/.5 G3/1.5 E3/.5 C4/.5 G3/1', 'E3/1 B3/.5 G3/1.5 E3/.5 B3/.5 G3/1', 'F#3/1 B3/.5 F#3/1.5 D3/.5 B3/.5 A3/1',
), flying) // prettier-ignore
// a voice in the middle while one violin sings
add('va', bar(15), 'reads', [[0, 0.2], [12, 0.3], [22, 0.42], [30, 0.46], [38, 0.34], [40, 0.36], [45, 0.56]],
  'E3/3 G3/2 | G3/3 E3/1.9, | D3/2 G3/1 B3/2 | A3/3 F#3/1.9, | G3/3 B3/2 | C4/3 A3/1.9, | G3/3 C4/2 | B3/3 A3/1.9, | A3/2 C#4/1 E4/2',
  { ...draw, vibrato: 0.4 }) // prettier-ignore
// 24 to 31: the ten notes are theirs
add('va', bar(24), 'long', [[0, 0.42], [10, 0.46], [18, 0.54], [22, 0.66], [28, 0.56], [35, 0.42], [40, 0.34]], join(
  flow('E4', 'B4', 'G4', 'G4', 'A4'), // C
  flow('D4', 'B4', 'G4', 'G4', 'A4'), // G over B
  flow('E4', 'C5', 'A4', 'A4', 'G4'), // A minor 7
  flow('E4', 'B4', 'G4', 'G4', 'F#4'), // E minor over G
  flow('D4', 'A4', 'F#4', 'F#4', 'G4'), // D over F sharp
  flow('D4', 'B4', 'G4', 'G4', 'A4'), // G
  flow('E4', 'C5', 'A4', 'G4', 'A4'), // A minor 9 over C
  'E4 B4 F#4 E4 B4 F#4 D4 B4 F#4 A4', // B minor
), { ...thread, vibrato: 0.32 }) // prettier-ignore

// The cellos: first two plucked bars, then the tune, low.
add('vc', bar(5), 'pluck', 0.42, 'C3/3 G3/2 | B2/3 D3/2', { ...plucked, release: 1.6 })
add('vc', bar(7), 'reads', [[0, 0.3], [8, 0.42], [13, 0.4], [19, 0.34], [25, 0.46], [32, 0.62], [36, 0.5], [39.5, 0.28]],
  `B2/3 E3/2 | G3/3 F#3/1 E3/1 | D3/3 B2/1.8, | A2/2 D3/1 F#3/2 | E3/3 C3/1.8, | E3/1 G3/2 A3/2 | B3/3 G3/1 E3/1 | F#3/4.7,`,
  { ...low, attack: 0.2, vibrato: 0.5 }) // prettier-ignore
// a second voice under the violin
add('vc', bar(15), 'reads', [[0, 0.22], [10, 0.32], [20, 0.4], [27, 0.44], [36, 0.34], [40, 0.36], [45, 0.56]],
  'G3/2 F#3/1 E3/2 | C3/3 E3/1.9, | G3/3 D3/2 | F#3/2 A3/2.9, | B3/3 G3/1 E3/1 | A2/2 C3/1 E3/1.9, | G3/3 E3/2 | F#3/3 D3/1.9, | C#3/2 E3/1 A3/2',
  low) // prettier-ignore
add('vc', bar(24), 'reads', [[0, 0.46], [10, 0.5], [16, 0.54], [22, 0.7], [28, 0.58], [35, 0.44], [40, 0.32]],
  'G3/3 E3/2 | D3/2 G3/1 B3/2 | C4/3 A3/1 E3/1 | E3/2 G3/1 B3/2 | A3/2 F#3/1 D3/2 | G3/3 D4/2 | E4/2 D4/1 C4/2 | B3/3 A3/1 F#3/.9,',
  { ...low, press: 0.36, vibrato: 0.52 }) // prettier-ignore

// The basses pluck the floor, draw it, and pluck it again.
add('cb', bar(5), 'pluck', [[0, 0.42], [15, 0.46], [30, 0.54], [50, 0.5]], join(
  'C2/5', 'B1/5', 'E2/3 B1/2', 'C2/3 G2/2', 'B1/3 D2/2', 'A1/3 D2/2', 'A1/3 E2/2', 'C2/3 G2/2', 'B1/3 E2/2', 'B1/5',
), { ...plucked, release: 2 }) // prettier-ignore
add('cb', bar(15), 'long', [[0, 0.16], [12, 0.26], [22, 0.34], [30, 0.36], [38, 0.26], [45, 0.46], [55, 0.5], [63, 0.6], [67, 0.72], [73, 0.62], [80, 0.42], [85, 0.22]],
  'E2/5 | C2/4.9, | B1/5 | F#2/4.9, | G2/5 | A1/4.9, | C2/5 | B1/4.9, | C#2/5 | C2/4.9, | B1/5 | A1/4.9, | G2/5 | F#2/5 | G2/4.9, | C2/5 | B1/4.9,',
  { ...low, vibrato: 0.28 }) // prettier-ignore

// The first violins: high flecks on the high thread, thrown, then plucked.
add('v1', bar(11), 'throw', [[0, 0.42], [10, 0.56], [16, 0.56], [20, 0.44]],
  join(fleck('A5', 'A5', 'G5'), fleck('C6', 'C6', 'G5'), fleck('B5', 'B5', 'G5'), fleck('B5', 'B5', 'F#5', 'A5')), flying) // prettier-ignore
add('v1', bar(17), 'pluck', [[0, 0.66], [15, 0.8], [28, 0.7]],
  join(fleck('B5', 'B5', 'G5'), fleck('A5', 'A5', 'F#5'), fleck('B5', 'B5', 'G5'), fleck('C6', 'C6', 'A5'), fleck('B5', 'B5', 'G5'), fleck('B5', 'B5', 'F#5')), plucked) // prettier-ignore

// 15 to 23: one violin has the tune, and it has grown.
add('sv', bar(15), 'reads', [[0, 0.4], [4, 0.52], [10, 0.5], [14.5, 0.42], [18, 0.6], [23, 0.74], [28, 0.6], [32, 0.62], [34, 0.72], [39, 0.52], [42, 0.62], [45, 0.78]],
  `B4/2 E5/1.5 F#5/.5 G5/1 | G5/2.5 F#5/.5 E5/1.9, | D5/3 B4/1.8, | A4/1 D5/1 F#5/2 A5/1 | G5/3 B5/1.9, | A5/1.5 G5/.5 E5/2 C5/.9, |
   E5/1 G5/1 B5/2 C6/1 | B5/2 A5/1 F#5/1.8, | E5/2 A5/1 C#6/2,`,
  { ...hands.sing, place: 0.34, press: 0.5, vibrato: 0.56 }) // prettier-ignore

// 24 to 31: all the violins, the second ones an octave under the first.
const wide = [[0, 0.58], [6, 0.66], [12, 0.62], [17, 0.76], [21, 0.95], [25, 0.82], [30, 0.66], [35, 0.52], [39.8, 0.24]] // prettier-ignore
const tune = `E5/2 G5/1.5 A5/.5 B5/1 | D6/3 B5/1 G5/.9, | A5/2.5 G5/.5 E5/1.9, | G5/1 B5/1 E6/3 |
   F#6/2.5 E6/.5 D6/1.9, | D6/2 B5/1 G5/1.9, | C6/2 B5/1 A5/1 G5/1 | F#5/4.7,`
const under = tune.replace(/([A-G]#?)(\d)(?=\/)/g, (_, n, o) => n + (o - 1))
add('v1', bar(24), 'reads', wide, tune, { ...draw, vibrato: 0.6, place: 0.35, press: 0.46 })
add('v2', bar(24), 'reads', wide.map(([b, d]) => [b, d * 0.92]), under, { ...draw, vibrato: 0.56 }) // prettier-ignore
add('sv', bar(24), 'reads', wide.map(([b, d]) => [b, d * 0.76]), tune, { ...hands.sing, place: 0.35, press: 0.48, vibrato: 0.5 }) // prettier-ignore

// 32 to 42: the threads are taken out. The one violin remembers how the tune began.
add('v2', bar(32), 'short', [[0, 0.3], [10, 0.28], [20, 0.2]], join(
  turn('E4', 'B4', 'G4', 'F#4', 'G4'), // E minor
  turn('E4', 'B4', 'G4', 'G4', 'A4'), // C
  turn('D4', 'B4', 'G4', 'G4', 'A4'), // G over B
  turn('D4', 'A4', 'F#4', 'G4', 'F#4'), // D over A
), { ...flying, place: 0.28 }) // prettier-ignore
add('v2', bar(36), 'pluck', [[0, 0.42], [12, 0.44], [24, 0.44]], join(
  turn('E4', 'A4', 'G4', 'G4', 'F#4'), // A minor 7
  turn('E4', 'B4', 'G4', 'A4', 'G4'), // C
  turn('E4', 'B4', 'G4', 'G4', 'F#4'), // E minor
  turn('E4', 'B4', 'G4', 'F#4', 'F#4'),
  turn('E4', 'B4', 'F#4', 'F#4', 'F#4'),
), plucked) // prettier-ignore
add('sv', bar(32), 'reads', [[0, 0.36], [3, 0.44], [7, 0.48], [11, 0.4], [16, 0.36], [19.8, 0.16]],
  'B4/2 E5/2.9, | G5/2.5 F#5/.5 E5/1.9, | D5/3 B4/1.8, | A4/4.7,', { ...hands.tasto, attack: 0.16, vibrato: 0.44, press: 0.48 }) // prettier-ignore
add('va', bar(32), 'long', [[0, 0.24], [6, 0.28], [14, 0.2], [20, 0.08]], 'G3/5 | G3/3 E3/1.9, | D3/3 G3/2 | F#3/4.7,', { ...hands.tasto, release: 1.2 }) // prettier-ignore
add('vc', bar(32), 'long', [[0, 0.24], [6, 0.28], [14, 0.2], [20, 0.08]], 'E3/3 B2/2 | C3/4.9, | B2/5 | A2/4.7,', { ...hands.tasto, press: 0.34, release: 1.2 }) // prettier-ignore
add('va', bar(36), 'pluck', [[0, 0.34], [15, 0.28]], join(beam('E3', 'C4', 'A3', 'C4'), beam('E3', 'G3', 'C4', 'G3'), beam('E3', 'B3', 'G3', 'B3')), plucked) // prettier-ignore
add('vc', bar(38), 'long', [[0, 0.1], [4, 0.24], [11, 0.03]], 'E2+B2/11,', { ...hands.tasto, press: 0.32, attack: 0.9, release: 1.6 }) // prettier-ignore
add('cb', bar(32), 'pluck', [[0, 0.44], [30, 0.34]], 'E2/5 | C2/5 | B1/5 | A1/5 | A1/5 | C2/5 | E2/5', { ...plucked, release: 2.4 }) // prettier-ignore
// the last thread, in one pair of hands
add('sv', bar(41), 'pluck', [[0, 0.34], [6, 0.34], [11, 0.3]], `${turn('E4', 'B4', 'F#4', 'F#4', 'F#4')} | E4/.5 B4 F#4 E4/1 B4/1.5 E4/3`, { ...plucked, release: 2 }) // prettier-ignore
