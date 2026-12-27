// Someone walks down a long corridor in the dark. Eleven phrases of eleven beats, and at the end
// of each one a door. Four notes go with the walker: A, Bb, down to F#, G. Heard at once those four
// are the cluster behind every door; heard one by one they are the tune. The last door is open.
import { book, hands } from '../write.mjs'
export const { scenes, voices, END, lead, desk, add } = book({
  scenes: [
    {
      name: 'eleven times eleven',
      at: 0,
      bpm: 68,
      bar: 11,
      soft: 1.3,
      loose: true,
      // prettier-ignore
      shape: [[0, 0.94], [7, 1], [10, 0.9], [12, 1], [21, 0.92], [23, 1], [32, 0.88], [34, 0.92], [42, 0.9], [44, 1], [55, 1.05], [66, 1.12], [77, 1.2], [80, 1.12], [82, 0.95], [84, 0.92], [92, 0.88], [99, 0.94], [108, 0.86], [110, 0.76], [114, 0.84], [121, 0.7]],
    },
  ],
  end: 125,
  players: {
    v1: { level: 5 },
    v2: { level: 3 },
    va: { level: 1.5 },
    vc: { level: 2 },
    cb: { level: 5 },
    la: { solo: 'viola', pan: 0.1, level: -2.5 },
    so: { solo: 'violin', pan: -0.18, level: -0.5 },
    ce: { solo: 'cello', pan: 0.22, level: -1.5 },
  },
  ride: [[0, 5], [33, 3], [55, 3], [66, 3.5], [71, 4.5], [76, 5.5], [82, 3.5], [92, 4.5], [99, 5], [110, 4]], // prettier-ignore
  walls: 1.5,
  hall: 1.8,
  grip: 5,
  target: -18.5,
  air: 2.5,
})
const dim = (list, x) => list.map(([b, d]) => [b, d * x])
const foot = { ...hands.bite, place: 0.4, press: 0.32, attack: 0.03, release: 0.35, vibrato: 0.1 }
const drop = { ...hands.finger, place: 0.36, release: 1.8 }
const cloth = { ...hands.tasto, attack: 0.35 }
const close = { ...hands.sing, place: 0.24, vibrato: 0.42, mute: 0.06, press: 0.47, attack: 0.16 }
const ice = { ...hands.whistle, attack: 0.5, release: 1.6 }
// A door: a tremolo that begins over the fingerboard, goes to the bridge as it grows, and back.
const door = (at, len, far = 0.86) => ({
  mute: 0,
  vibrato: 0.15,
  press: 0.42,
  attack: 0.4,
  release: 0.7,
  strokes: 11,
  placeTo: [[at, 0.2], [at + len * 0.6, far], [at + len, 0.24]], // prettier-ignore
})
const opens = (len, x) => [[0, 0.04], [len * 0.35, x * 0.45], [len * 0.62, x], [len, 0.04]] // prettier-ignore

// First door. Left foot plucked, right foot bowed, and a thin light far above.
add('cb', 0, 'pluck', 0.48, 'D2/2 D2 D2 D2/1 -/2', drop)
add('vc', 1, 'short', [[0, 0.5], [6, 0.6]], "D2'/2 D2' D2' Eb2'/1 -/2", foot) // prettier-ignore
add('v1', 3, 'long', [[0, 0.05], [4, 0.55], [8, 0.45], [13, 0.05]], 'A6/12.8,', ice) // prettier-ignore
add('va', 7, 'tremble', opens(4, 0.3), 'A3+Bb3/3.9,', door(7, 4))

// Second door. A viola says the four notes.
add('cb', 11, 'pluck', 0.52, 'D2/2 D2 D2/1 -/1 D2/1 Eb2/3', drop)
add('vc', 12, 'short', [[0, 0.52], [6, 0.58]], "D2'/2 D2'/2 -/1 D2'/1 -/1", foot) // prettier-ignore
add('la', 12, 'reads', [[0, 0.36], [2, 0.46], [4, 0.4], [6, 0.22]],
  'A3/1.5 Bb3/.5 F#3/1 G3/2.8,', close) // prettier-ignore
add('va', 17, 'tremble', opens(5, 0.38), 'A3+Bb3/4.9,', door(17, 5))
add('v2', 18, 'tremble', opens(4, 0.4), 'F#4+G4/3.9,', door(18, 4))

// Third door. The floor drops to Bb. A cello has the four notes, and this door opens on G minor.
add('cb', 22, 'pluck', 0.58, 'Bb1/2 Bb1 Bb1/1 -/1 Bb1/1 A1/3', drop)
add('vc', 23, 'short', [[0, 0.52], [6, 0.6]], "Bb2'/2 F2'/2 -/1 Bb2'/1 -/1", foot) // prettier-ignore
add('ce', 23, 'reads', [[0, 0.36], [2, 0.5], [4, 0.44], [6, 0.24]],
  'F3/1.5 Gb3/.5 D3/1 Eb3/2.8,', close) // prettier-ignore
add('v1', 20, 'long', [[0, 0.05], [4, 0.52], [8, 0.42], [12, 0.05]], 'D6/11.8,', ice) // prettier-ignore
add('va', 27, 'tremble', [[0, 0.04], [2.5, 0.24], [4, 0.52], [6, 0.2]],
  'D4+Eb4/5 C4+D4/1', door(27, 6)) // prettier-ignore
add('v2', 28, 'tremble', [[0, 0.04], [2, 0.24], [3, 0.5], [5, 0.2]],
  'F4+Gb4/4 F#4+A4/1', door(28, 5)) // prettier-ignore

// Fourth door, and it is warm in there. Gm, D/F#, Eb, Cm6, D, nobody walks. The four notes sit
// in the violin as if they had always belonged to this chord.
const warm = [[0, 0.16], [3, 0.36], [5, 0.44], [8, 0.42], [11, 0.24]] // prettier-ignore
add('cb', 33, 'long', warm, 'G2/3 F#2/1 Eb2/3 C2/2 D2/2', cloth)
add('vc', 33, 'long', warm, 'D3/4 G3/5 F#3/2', cloth)
add('va', 33, 'long', warm, 'Bb3/3 A3/1 Bb3/3 A3/4', cloth)
add('v2', 33, 'long', warm, 'D4/4 Eb4/5 D4/2', cloth)
add('so', 34, 'reads', [[0, 0.34], [2, 0.5], [4, 0.46], [6, 0.52], [8, 0.4], [10, 0.12]],
  'A5/1.5 Bb5/.5 F#5/1 G5/2.8, | C6/1.5 Bb5/.5 A5/1.9,', { ...close, vibrato: 0.56 }) // prettier-ignore

// Fifth. The feet are back, twice as many, and they have learned the four notes.
const steps = (a, b, c, d) => `${a}/.5 ${b} ${c} ${d}`
const T0 = steps('A2', 'Bb2', 'F#2', 'G2'),
  T3 = steps('C3', 'Db3', 'A2', 'Bb2'),
  T6 = steps('Eb3', 'E3', 'C3', 'Db3'),
  T9 = steps('Gb3', 'G3', 'Eb3', 'E3')
const tread = [[0, 0.22], [11, 0.34], [22, 0.48], [28, 0.6], [33, 0.76], [37.4, 1]] // prettier-ignore
add('vc', 44, 'short', tread,
  `D3>/.5 D3 ${T0} ${T0} D3> D3 ${T0} ${T0} D3 E3 | F3> F3 ${T3} ${T3} F3> F3 ${T3} ${T3} F3 G3 |
   Ab3> G3 ${T6} ${T6} Ab3 Bb3 | B3> Bb3 ${T9} ${T9} | A3> Bb3 F#3 G3 A3> Bb3 E3 G3 A3> Bb3`,
  foot) // prettier-ignore
add('cb', 44, 'pluck', [[0, 0.55], [11, 0.56], [22, 0.86]],
  'D2/3 D2 D2 D2/2 | F2/3 F2 F2 C2/2', drop) // prettier-ignore
const swell = [[0, 0.1], [3, 0.3], [5.5, 0.2], [8.5, 0.36], [11, 0.24], [15, 0.44], [18, 0.34], [22, 0.5], [28, 0.64], [33, 0.8], [37.4, 1]] // prettier-ignore
const comes = [[44, 0.2], [50, 0.3], [55, 0.5], [59, 0.72], [62, 0.45], [66, 0.62], [70, 0.8], [72, 0.55], [77, 0.7], [81, 0.88]] // prettier-ignore
add('va', 44, 'tremble', dim(swell, 0.82),
  `F#3+A3/3 G3+Bb3/2.5 F#3+A3/3 G3+Bb3/2.5 | A3+C4/3 Bb3+Db4/2.5 A3+C4/3 Bb3+Db4/2.5 |
   C4+Eb4/3 Db4+E4/3 | Eb4+Gb4/2.5 E4+G4/2.5 | F#4+A4/2 G4+Bb4/3`,
  { ...door(44, 38), placeTo: comes, attack: 0.08, release: 0.3 }) // prettier-ignore

// Sixth to eighth. F, Ab, B, and D again: each floor is a minor third higher and shares two notes
// with the last. The second violins throw the four notes about, the first violins draw them long.
const dust = (a, b, c, d) => `${a}/.25> ${b} ${c} ${d}`
const D3 = dust('C5', 'Db5', 'A4', 'Bb4'),
  D6 = dust('Eb5', 'E5', 'C5', 'Db5'),
  D9 = dust('Gb5', 'G5', 'Eb5', 'E5')
add('v2', 50, 'throw', [[0, 0.2], [5, 0.34], [16, 0.52], [27, 0.86]],
  `${dust('A4', 'Bb4', 'F#4', 'G4')} -/2 ${dust('A4', 'Bb4', 'F#4', 'G4')} -/1 | ${D3} -/1 ${D3} ${D3} -/1 ${D3} -/1 ${D3} ${D3} -/1 ${D3} |
   ${D6} ${D6} -/1 ${D6} ${D6} ${D6} | ${D9} ${D9} -/.5 ${D9} ${D9} Eb5/.25 E5`,
  { ...hands.spring, place: 0.38 }) // prettier-ignore
add('v1', 55, 'long', [[0, 0.14], [3, 0.4], [5, 0.36], [8, 0.52], [11, 0.5], [15, 0.68], [17, 0.66], [21, 0.84]],
  `C5/1.5 Db5/.5 A4/1 Bb4/2.5, | C5/1.5 Db5/.5 A4/1 Bb4/2.5, | Eb5/2 E5/.5 C5/1 Db5/2.5 | Gb5/1.5 G5/.5 Eb5/1 E5/2`,
  { ...hands.sing, vibrato: 0.55 }) // prettier-ignore
add('cb', 66, 'each', [[0, 0.46], [6, 0.56], [11, 0.66], [15.4, 0.8]],
  'Ab1/2 Ab1 Ab1 | B1/2 B1/3 | D2/2 D2/3', { ...hands.heave, attack: 0.05 }) // prettier-ignore
const last = [[0, 0.8], [2, 0.88], [4.4, 1]] // prettier-ignore
const edge = {
  ...door(77, 5),
  placeTo: [[77, 0.42], [82, 0.7]], // prettier-ignore
  strokes: 12.5,
  attack: 0.05,
  release: 0.25,
}
add('v2', 77, 'tremble', last, 'A4+D5/2 Bb4+E5/3', edge)
add('v1', 77, 'tremble', dim(last, 1.15), 'A5/1.5> Bb5/.5 C#6/3>', { ...edge, press: 0.5 })

// It is cut off. One viola was in there all the time, holding the first of the four notes.
add('la', 77, 'reads', [[0, 0.3], [4.6, 0.56], [6, 0.4], [9, 0.28], [11, 0.34], [13, 0.27], [16, 0.08]],
  'A4/9 Bb4/1 F#4/2 G4/3.8,', { ...close, place: 0.3, vibrato: 0.5 }) // prettier-ignore

// Ninth. Two steps. The cello answers from the far end of the corridor.
add('cb', 92, 'pluck', 0.5, 'D2/2 D2/4 -/1 D2/2 D2/2', drop)
add('ce', 94, 'reads', [[0, 0.2], [2, 0.33], [4, 0.28], [6, 0.12]],
  'A2/1.5 Bb2/.5 F#2/1 G2/2.8,', close) // prettier-ignore
add('v1', 95, 'long', [[0, 0.05], [5, 0.5], [10, 0.42], [16, 0.06]], 'D6/15.8,', ice) // prettier-ignore

// Tenth. The feet go slower. The tremolo stays over the fingerboard now, and the violin has the
// four notes over a chord that is G minor and D major by turns.
add('vc', 100, 'short', [[0, 0.5], [6, 0.4]], "D2'/2 D2'/3 D2'/1 -/1", foot) // prettier-ignore
const calm = [[0, 0.04], [3, 0.26], [5, 0.2], [8, 0.3], [11, 0.14]] // prettier-ignore
add('va', 99, 'tremble', calm, 'F#3+A3/5 G3+Bb3/5.9,', { ...door(99, 11, 0.5), attack: 0.3 })
add('v2', 100, 'long', dim(calm, 1.1), 'D4/9.9,', cloth)
add('so', 101, 'reads', [[0, 0.32], [2, 0.46], [4, 0.42], [9, 0.36], [11, 0.38], [15, 0.24], [20, 0.03]],
  'A5/1.5 Bb5/.5 F#5/1 G5/6 F#5/10.8,', { ...close, slide: 0.3, vibrato: 0.56 }) // prettier-ignore

// Eleventh. G falls the last half step, and the door is open: D major, one after the other.
const light = [[0, 0.06], [3, 0.28], [6, 0.24], [12, 0.03]] // prettier-ignore
add('cb', 110, 'pluck', 0.46, 'D2/5 D2/6', { ...drop, release: 3 })
add('vc', 110, 'long', dim(light, 0.6), 'A2/11.8,', cloth)
add('va', 110, 'long', light, 'F#3/11.8,', cloth)
add('v2', 111, 'long', light, 'D4/10.8,', cloth)
add('v1', 112, 'long', dim(light, 1.7), 'A6/9.8,', ice)
