// Somebody crosses a square under an umbrella. The low strings walk, the middle ones skip after them, a
// violin whistles a tune, and a viola knows it too, a semitone wrong. Then it rains.
import { book, hands, p, mp } from '../write.mjs'
const piece = book({
  scenes: [
    {
      name: 'all of it',
      at: 0,
      bpm: 118,
      soft: 1.2,
      shape: [[0, 0.94], [15, 0.98], [17, 1], [46, 1], [50, 0.98], [54, 0.9], [57, 0.94], [62, 0.86], [65, 0.98], [84, 1], [87, 0.92], [89, 0.99], [112, 1.04], [122, 1.02], [126, 0.94], [132, 0.98], [152, 1.05], [160, 1.04], [164, 0.84], [168, 0.9], [176, 0.84], [180, 0.9]], // prettier-ignore
    },
  ],
  end: 184,
  players: {
    v1: { pan: -0.28 },
    v2: { pan: -0.12 },
    va: { pan: 0.14 },
    vc: { pan: 0.26, level: -1.5 },
    cb: { pan: 0.3, level: 2 },
    fiddle: { solo: 'violin', pan: -0.18, level: 0.5 },
    otto: { solo: 'viola', pan: 0.24, level: 1 },
    baron: { solo: 'cello', pan: 0.1, level: -1 },
  },
  ride: [[0, 3]],
  walls: 1.5,
  hall: 1.3,
})
export const { scenes, voices, END, lead, desk } = piece
// A plucked string is short: next to a bow it wants a firmer finger for the same loudness.
export const add = (who, at, way, dyn, text, more) => {
  const pts = typeof dyn === 'number' ? [[0, dyn]] : dyn
  piece.add(who, at, way, way === 'pluck' ? pts.map(([b, d]) => [b, 0.46 + 0.54 * d]) : pts, text, more) // prettier-ignore
}
const pluck = { ...hands.finger, place: 0.35, vibrato: 0.35, release: 1.1 }
const deep = { ...pluck, release: 1.8 }
const cheek = { ...hands.run, place: 0.38, vibrato: 0.5, attack: 0.04, slide: 0.55 }
const fly = { ...hands.spring, attack: 0.02, release: 0.45, vibrato: 0.15, place: 0.4 }

// The walk: one line for two feet. Basses have the first and third step, cellos the second and fourth.
const walk = (at, dyn, ...bars) => {
  const step = (odd) =>
    bars.map((b) => b.split(' ').map((n, i) => (i % 2 === odd ? n : '-') + '/1').join(' ')).join(' | ') // prettier-ignore
  add('cb', at, 'pluck', dyn, step(0), deep)
  add('vc', at, 'pluck', dyn, step(1), pluck)
}
// The skip: violas and second violins on the halves between the steps; in every other bar they change places.
const skip = (at, dyn, ...bars) => {
  const one = (a, b) => `-/.5 ${a}/.5 -/1.5 ${b}/.5 -/1`,
    two = (a, b) => `-/1.5 ${a}/.5 -/1.5 ${b}/.5`
  const make = (k) =>
    bars.map((b, i) => (i % 2 === k ? one : two)(...b.slice(2 * k, 2 * k + 2))).join(' | ')
  add('va', at, 'pluck', dyn, make(0), pluck)
  add('v2', at, 'pluck', dyn, make(1), pluck)
}
const less = (dyn, x) => dyn.map(([b, d]) => [b, d * x])

// 1 to 4: drops, then feet.
add('v1', 0, 'pluck', [[0, 0.3], [16, 0.4]],
  '-/2.5 G5/.5 -/1 | -/1 E6/.5 -/1.5 C6/.5 -/.5 | -/1.5 G5/.5 -/1 A5/.5 -/.5 | -/.5 F5/.5 -/1.5 B5/.5 -/.5 D6/.5', pluck) // prettier-ignore
add('v2', 4, 'pluck', 0.3, '-/2 A4/.5 -/1.5 | -/3.5 E4+G4/.5 | -/1.5 F4+A4/.5 -/1.5 F4/.5', pluck)
walk(
  8,
  [
    [0, p],
    [8, mp],
  ],
  'C2 G2 E2 A2',
  'D2 A2 G2 B2',
)

// 5 to 12: the tune. Short notes are written short; the engine finds the bows.
const first = [[0, 0.36], [8, 0.42], [16, 0.36], [24, 0.5], [30, 0.54], [32, 0.4]] // prettier-ignore
walk(16, first, 'C2 G2 E2 A2', 'G2 E3 C2 C#3', 'D2 A2 F2 A2', 'G1 D3 F2 B2', 'C2 G2 E2 C3', 'A1 E3 C#2 G2', 'D2 A2 G2 B2', 'C2 G2 C2 -') // prettier-ignore
skip(16, less(first, 0.8),
  ['G3+C4', 'G3+C4', 'E4+A4', 'E4+G4'], ['E3+C4', 'G3+C4', 'E4+G4', 'E4+G4'], ['F3+D4', 'F3+D4', 'F4+A4', 'F4+A4'], ['F3+B3', 'F3+B3', 'D4+G4', 'D4+G4'],
  ['E3+C4', 'G3+C4', 'E4+G4', 'E4+A4'], ['E3+C#4', 'G3+C#4', 'E4+A4', 'E4+G4'], ['F3+D4', 'F3+B3', 'F4+A4', 'D4+G4'], ['E3+C4', '-', 'E4+G4', '-']) // prettier-ignore
add('v1', 20, 'pluck', [[0, 0.34], [28, 0.5]],
  '-/3 E5/.5 G5/.5 | -/4 | -/3 B5/.25 A5 G5 F5 | -/8 | -/4 | -/3 G5/.5 E5/.5', pluck) // prettier-ignore
add('fiddle', 16, 'reads', [[0, 0.44], [3, 0.6], [7, 0.44], [11, 0.62], [15, 0.46], [19, 0.68], [23, 0.74], [30, 0.6], [32, 0.66]],
  `-/.5 G4/.25 - C5 - D5 D#5 E5/1>~ C5/.25 - A4 - | G4/1.5> F#4/.25 G4 A4 - E4 - -/1 |
   -/.5 A4/.25 - D5 - Eb5 E5 F5/1>~ D5/.25 - B4 - | A4/1.5> G#4/.25 A4 B4 - D5 - -/1 |
   -/.5 G4/.25 - C5 - D5 D#5 E5/1>~ G5/.25 - E5 - | C#5/1.5> C5/.25 C#5 E5 - G5 - Bb5/.5> A5/.5 |
   F5/.25 E5 D5 C#5 D5 - F5 - D5 C5 B4 A4 B4 - G4 - | C5/.25 - -/.5 C6/.25> - -/2.5`, cheek) // prettier-ignore

// 13 to 18: the viola has it too. The walk goes on for a bar as if nothing had happened, and stops.
add('otto', 48, 'reads', [[0, 0.5], [3, 0.72], [7, 0.5]],
  '-/.5 Ab3/.25 - Db4 - Eb4 E4 F4/1>~ Db4/.25 - Bb3 - | Ab3/1.5> G3/.25 Ab3 Bb3 - F3 - -/1', cheek) // prettier-ignore
walk(
  48,
  [
    [0, 0.3],
    [5, 0.2],
  ],
  'C2 G2 E2 A2',
  'G2 - - -',
)
add('va', 48, 'pluck', 0.24, '-/.5 G3+C4/.5 -/3', pluck)
add('fiddle', 56, 'reads', 0.5, '-/1 E5/.25> - E5/.25> - -/.5 D5/.25 D#5 E5/.9>, ', cheek)
add('otto', 60, 'reads', [[0, 0.4], [2, 0.46], [4, 0.3]], '-/.5 F4/1.5~ E4/1.4, -/.5', { ...cheek, slide: 0.9 }) // prettier-ignore
add('vc', 60, 'pluck', 0.3, '-/3 G2/.5 B2/.5', pluck)
const right = [[0, 0.34], [8, 0.4], [16, 0.56], [22, 0.5], [24, 0.3]] // prettier-ignore
walk(64, right, 'C2 G2 E2 A2', 'G2 E3 C2 C#3', 'D2 A2 F2 B2', 'G1 D3 F2 B2', 'C2 G2 E2 C3', 'F2 C3 E2 B2') // prettier-ignore
skip(64, less(right, 0.85),
  ['G3+C4', 'G3+C4', 'E4+A4', 'E4+G4'], ['E3+C4', 'G3+C4', 'E4+G4', 'E4+G4'], ['F3+D4', 'F3+D4', 'F4+A4', 'F4+B4'], ['F3+B3', 'F3+B3', 'D4+G4', 'D4+G4'], ['E3+C4', 'G3+C4', 'E4+G4', 'E4+G4'], ['F3+C4', '-', 'C4+A4', '-']) // prettier-ignore
add('otto', 64, 'reads', [[0, 0.46], [3, 0.6], [7, 0.5], [11, 0.62], [15, 0.52], [19, 0.66], [22, 0.5], [24, 0.3]],
  `-/.5 G3/.25 - C4 - D4 D#4 E4/1>~ C4/.25 - A3 - | G3/1.5> F#3/.25 G3 A3 - E3 - -/1 |
   -/.5 F4/.25 - A4 - C5 C#5 D5/1>~ B4/.25 - G4 - | F4/1.5> E4/.25 F4 G4 - B4 - D5/.25 - - - |
   -/.5 E4/.25 - G4 - A#4 B4 C5/1>~ E5/.25 - C5 - | A4/1> G4/.5 F4/.5 D4/.9, -/1`, cheek) // prettier-ignore
add('fiddle', 71, 'reads', [[0, 0.4], [4, 0.64], [8, 0.5], [12, 0.74], [14, 0.6], [17, 0.34]],
  `E5/.25 D5 C5 B4 | -/.5 A4/.25 - D5 - Eb5 E5 F5/1>~ D5/.25 - B4 - | A4/1.5> G#4/.25 A4 B4 - D5 - F5 E5 D5 B4 |
   -/.5 G4/.25 - C5 - D5 D#5 E5/1>~ G5/.25 - E5 - | F5/1> E5/.5 D5/.5 B4/.9, G#4/.25 - -/.5`, cheek) // prettier-ignore
add('v1', 72, 'throw', [[0, 0.3], [11, 0.46]],
  '-/1 F5/.25 A5 D6/.5 -/1 F5/.25 A5 B5/.5 | -/1 F5/.25 G5 B5/.5 -/1 D5/.25 F5 G5/.5 | -/1 E5/.25 G5 C6/.5 -/1 G5/.25 C6 E6/.5', fly) // prettier-ignore

// 23 to 31: rain. Drops on the halves, then between them, then bows that bounce, then all of it at once.
const cloud = (b, x = 1) => {
  const pts = [[88, 0.24], [96, 0.34], [104, 0.46], [112, 0.6], [118, 0.84], [122, 0.94]] // prettier-ignore
  return pts.map(([c, d]) => [c - b, d * x])
}
add('v1', 88, 'pluck', cloud(88),
  'E6/.5 - C6 - A5 - C6 - | F6 - C6 - A5 - C6 - | D6/.5 A5 F5 A5 D6 A5 F5 A5 | D6 B5 G#5 B5 D6 B5 G#5 B5', pluck) // prettier-ignore
add('v2', 88, 'pluck', cloud(88),
  '-/.5 A5 - E5 - C5 - E5 | - A5 - F5 - C5 - F5 | -/.25 F5/.5 D5 A4 D5 F5 D5 A4 D5/.25 | -/.25 G#5/.5 E5 D5 E5 G#5 E5 D5 E5/.25 | C5/.5 E5 A5 E5 C5 E5 A5 E5 | C5 F5 A5 F5 C5 F5 A5 F5', pluck) // prettier-ignore
add('v1', 104, 'throw', cloud(104, 0.85),
  `E6/.25> C6 A5 C6 E5 A5 C6 E6 C6> A5 E5 A5 C5 E5 A5 C6 | F6> C6 A5 C6 F5 A5 C6 F6 C6> A5 F5 A5 C5 F5 A5 C6 |
   D6> A5 F5 A5 D5 F5 A5 D6 F6> D6 A5 D6 F5 A5 D6 F6 | F6> D6 Bb5 D6 F5 Bb5 D6 F6 D6> Bb5 F5 Bb5 D5 F5 Bb5 D6 | E6> D6 B5 G#5 E5 G#5 B5 D6 G#6/.5> -/1.5`, fly) // prettier-ignore
add('v2', 112, 'throw', cloud(112, 0.85),
  `F5/.25> D5 A4 D5 A4 D5 F5 A5 A5> F5 D5 F5 D5 F5 A5 D6 | D6> Bb5 F5 Bb5 D5 F5 Bb5 D6 Bb5> F5 D5 F5 Bb4 D5 F5 Bb5 | B5> G#5 E5 D5 B4 D5 E5 G#5 D6/.5> -/1.5`, fly) // prettier-ignore
add('va', 96, 'pluck', cloud(96, 0.9),
  '-/.5 F4 - A4 - F4 - A4 | - G#4 - B4 - G#4 - D4 | -/.25 A4/.5 C5 E4 C5 A4 C5 E4 A4/.25 | -/.25 F4/.5 A4 C5 A4 F4 A4 C5 A4/.25', pluck) // prettier-ignore
add('va', 112, 'throw', cloud(112, 0.85),
  `D4/.25 F4 A4 F4 D4 F4 A4 F4 D4 F4 A4 D5 A4 F4 D4 F4 | D4 F4 Bb4 F4 D4 F4 Bb4 F4 D4 F4 Bb4 D5 Bb4 F4 D4 F4 | D4 E4 G#4 B4 G#4 E4 D4 E4 E4+B4/.5> -/1.5`, fly) // prettier-ignore
add('cb', 88, 'pluck', cloud(88, 1.05),
  'A1/2 E2 | F2 C2 | D2 A1 | E2 B1 | A1 C2 | F2 C2 | D2/1 F2 A2 D2 | Bb1 D2 F2 D2 | E2 B1 E2/1> -', deep) // prettier-ignore
add('vc', 88, 'pluck', cloud(88),
  '-/1 C3 - A2 | - A2 - F2 | - F3 - D3 | - D3 - E3 | - C3 - E3 | - A2 - F3', pluck) // prettier-ignore
add('vc', 112, 'throw', cloud(112, 0.8),
  'D3/.5> D3 A3 D3 F3> D3 A3 D3 | Bb2> D3 F3 D3 Bb2> D3 F3 D3 | E3> D3 B2 D3 E3+B3/.5> -/1.5', fly) // prettier-ignore
// Under it somebody walks on and hums the tune to himself, slowly.
add('baron', 88, 'reads', [[0, 0.4], [6, 0.54], [10, 0.6], [16, 0.7], [24, 0.8], [32, 0.95]],
  `-/1 E3/1 A3/1 B3/.5 C4/.5 | C4/2.5 A3/.5 G3/1 | F3/1 A3/1 D4/1 E4/1 | D4/2 B3/1.8, | E4/1 A4/2 G#4/.5 A4/.5 | C5/2.5 A4/.5 F4/.9, |
   D4/1 F4/1 A4/2 | Bb4/2.5 A4/.5 F4/1 | G#4/1 B4/1 E4/.4>, -/1.5`, { ...hands.sing, slide: 0.45 }) // prettier-ignore

// 32 to 40: it stops. One drop. Then the cello has the tune, and then everybody has.
add('v1', 124, 'pluck', [[0, 0.3], [8, 0.36]], '-/2.5 G5/.5 -/1 | -/1 C6/.5 -/1.5 E5/.5 -/.5', pluck) // prettier-ignore
const last = [[0, 0.26], [8, 0.36], [12, 0.46], [20, 0.68], [28, 0.8], [32, 0.8]] // prettier-ignore
walk(128, last, 'C2 G2 E2 A2', 'C2 G2 E2 A2', 'G2 E3 C2 C#3', 'D2 A2 F2 A2', 'G1 D3 B1 G2', 'C2 G2 E2 C3', 'A1 E3 C#2 G2', 'D2 A2 G2 B2') // prettier-ignore
skip(128, less(last, 0.85),
  ['-', 'G3+C4', '-', 'E4+G4'], ['G3+C4', 'G3+C4', 'E4+A4', 'E4+G4'], ['E3+C4', 'G3+C4', 'E4+G4', 'E4+G4'], ['F3+D4', 'F3+D4', 'F4+A4', 'F4+A4'], ['F3+B3', 'F3+B3', 'D4+G4', 'D4+G4'],
  ['E3+C4', 'G3+C4', 'E4+G4', 'G4+C5'], ['E3+C#4', 'G3+C#4', 'E4+A4', 'E4+G4'], ['F#3+D4', 'F3+B3', 'F#4+A4', 'D4+G4']) // prettier-ignore
add('baron', 132, 'reads', [[0, 0.52], [3, 0.68], [8, 0.5]],
  '-/.5 G3/.25 - C4 - D4 D#4 E4/1>~ C4/.25 - A3 - | G3/1.5> F#3/.25 G3 A3 - E3 - -/1', cheek) // prettier-ignore
add(
  'fiddle',
  139,
  'throw',
  [
    [0, 0.4],
    [1, 0.6],
  ],
  'E5/.25 F5 G5 G#5',
  fly,
)
add('fiddle', 140, 'reads', [[0, 0.6], [3, 0.74], [7, 0.66], [11, 0.86], [18, 0.86], [20, 0.9]],
  `A5/.25 - A4 - D5 - Eb5 E5 F5/1>~ D5/.25 - B4 - | A4/1.5> G#4/.25 A4 B4 - D5 - F5 G5 A5 B5 |
   C6/.25 - G5 - C6 - D6 D#6 E6/1>~ G6/.25 - E6 - | C#6/1.5> C6/.25 C#6 E6 - G5 - Bb5/.5> A5/.5 | F#5/.25 E5 D5 C#5 D5 - F#5 - D5 C5 B4 A4 B4 - G4 -`, cheek) // prettier-ignore
add('v1', 140, 'reads', [[0, 0.4], [8, 0.56], [12, 0.7], [20, 0.76]],
  `-/.5 A4/.25 - D5 - Eb5 E5 F5/1> D5/.25 - B4 - | A4/1.5> G#4/.25 A4 B4 - D5 - F5 - - - |
   -/.5 G4/.25 - C5 - D5 D#5 E5/1> G5/.25 - E5 - | C#5/1.5> C5/.25 C#5 E5 - G5 - Bb5/.5> A5/.5 | F#5/.25 - D5 - A5 - F#5 - F5 - D5 - B4 - G4 -`, { ...hands.run, slide: 0.15 }) // prettier-ignore
add('otto', 140, 'reads', [[0, 0.5], [8, 0.6], [20, 0.76]],
  `-/.5 F4/.25 - A4 - C5 C#5 D5/1>~ A4/.25 - G4 - | F4/1.5> E4/.25 F4 G4 - B4 - D5 - - - |
   -/.5 E4/.25 - G4 - A#4 B4 C5/1>~ E5/.25 - C5 - | A4/1.5> G#4/.25 A4 C#5 - E5 - G5/.5> E5/.5 | A4/.25 - F#4 - A4 - D5 - B4 A4 G4 F4 G4 - D4 -`, cheek) // prettier-ignore

// 41 to 45: a great show of the last chord but one. And who takes the last?
const show = [
  [0, 0.52],
  [3.6, 1],
]
const shake = { ...hands.bite, place: 0.48, strokes: 12, attack: 0.03, release: 0.2 }
add('v1', 160, 'tremble', show, 'F5/2 B5/2', shake)
add('v2', 160, 'tremble', show, 'D5/2 F5/2', shake)
add('va', 160, 'tremble', show, 'B4/2 D5/2', shake)
add('vc', 160, 'tremble', less(show, 0.8), 'G3/2 G3/2', shake)
add('cb', 160, 'long', less(show, 0.8), 'G1/4', { ...hands.heave, release: 0.2 })
add('fiddle', 160, 'reads', [[0, 0.5], [3, 0.9], [4, 1]],
  'B4/.25 C5 D5 E5 F5 G5 A5 B5 C6 D6 E6 F6 G6/.9>, ', cheek) // prettier-ignore
add('otto', 165, 'reads', 0.64, 'Ab3/.25 - Ab3/.25 - Db4/1.4>, -/.5', cheek)
add('fiddle', 169, 'reads', 0.62, '-/.5 C6/.25> - C6/.25> -', cheek)
add('otto', 172, 'reads', [[0, 0.46], [2, 0.48], [3.5, 0.26]], 'Db4/1.5~ C4/1.4, -/1', { ...cheek, slide: 0.9 }) // prettier-ignore
const bump = 0.9
add('cb', 176, 'pluck', bump, 'C2/1>', deep)
add('vc', 176, 'pluck', bump * 0.8, 'C3+G3/1>', deep)
add('va', 176, 'pluck', bump, 'G3+E4/1>', deep)
add('v2', 176, 'pluck', bump, 'E4+C5/1>', deep)
add(
  'v1',
  176,
  'pluck',
  [
    [0, bump],
    [1, bump],
    [2, 0.26],
  ],
  'G4+E5/1> -/1.5 C6/.5',
  deep,
)
