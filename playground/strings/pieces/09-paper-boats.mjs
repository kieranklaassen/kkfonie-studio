// A slow waltz for four. Plucked strings rock the water, a tune of small lifts goes over it, the
// two in the middle find a tune of their own, and in the far part the cello sings what the violin sang.
import { book, hands } from '../write.mjs'
export const { scenes, voices, END, lead, desk, add } = book({
  scenes: [
    {
      name: 'a waltz',
      at: 0,
      bar: 3,
      bpm: 104,
      soft: 1.2,
      loose: true,
      shape: [[0, 0.86], [6, 0.96], [11, 0.9], [13, 0.98], [30, 1.01], [35, 0.92], [38, 1], [48, 1.04], [54, 0.96], [59, 0.86], [61, 1], [72, 1.04], [82, 0.92], [84, 0.88], [87, 1], [99, 1.06], [106, 1.02], [109, 0.92], [114, 0.94], [119, 0.76], [121, 0.9], [130, 0.98], [140, 1], [147, 0.95], [153, 0.84], [155.8, 0.66], [157, 0.82], [165, 0.84], [174, 0.76], [179, 0.62], [181, 0.72], [188, 0.66], [196, 0.6]], // prettier-ignore
    },
  ],
  end: 199,
  players: {
    q1: { solo: 'violin', pan: -0.42, level: 0.5 },
    p2: { solo: 'violin', pan: -0.16, level: 0, set: { wood: 'Dark' } },
    qa: { solo: 'viola', pan: 0.16, level: 0 },
    xc: { solo: 'cello', pan: 0.4, level: 0 },
  },
  ride: [[0, 1], [12, 0], [36, 0.5], [57, -0.5], [60, 0], [78, -1], [84, 0], [93, 1], [99, 2], [103, 3.2], [108, 3], [112, 1.5], [115, 0.5], [120, -1], [135, 0], [144, 0], [150, -1.5], [156, -2.5], [180, -2], [186, -2.5]], // prettier-ignore
  walls: 1.5,
  air: 5,
  hall: 1.6,
  grip: 4,
  ratio: 1.9,
  target: -19,
})
const bar = (n) => 3 * (n - 1)
const sweet = { ...hands.sing, place: 0.32, vibrato: 0.5, press: 0.5, slide: 0.25 }
const under = { ...hands.sing, place: 0.27, vibrato: 0.38, press: 0.48, mute: 0.08, slide: 0.1 }
const cloth = { ...hands.tasto, vibrato: 0.34, attack: 0.3 }
const plucked = { ...hands.finger, release: 1 }

// The first violin. Bars 5 to 20: the tune, a short note that lifts into a long one.
add('q1', bar(5), 'reads', [[0, 0.4], [4, 0.5], [12, 0.52], [18, 0.6], [23, 0.42], [24, 0.46], [30, 0.6], [37, 0.76], [42, 0.6], [47, 0.38]],
  `E4/1 C#5/2 | B4/2 G#4/.9, | A4/1 E5/2 | D5/1.5 C#5/.5 A4/.9, | F#4/1 D5/2 | C#5/1 E5/1.5 C#5/.5 | B4/1 D5/1 F#4/1 | B4/2.8, |
   E4/1 C#5/2 | G#5/1.5 E5/.5 C#5/.9, | A4/1 F#5/2 | E5/1 C#5/1 A4/.9, | F#5/1 A5/2 | B5/1.5 A5/.5 D5/1 | C#5/1 E5/1 B4/1 | A4/2.8,`,
  sweet) // prettier-ignore
// over the end of the others' tune, a thread that leads home
add('q1', bar(27), 'long', [[0, 0.3], [2, 0.42], [5.5, 0.3]], '-/1 B5/2 | B5/1 A5/1 G#5/.8,', { ...sweet, place: 0.28 }) // prettier-ignore
// 29 to 40: the tune again, with its steps filled in, and past its end to the top of the piece
add('q1', bar(29), 'reads', [[0, 0.5], [6, 0.58], [12, 0.68], [18, 0.76], [23, 0.86], [26, 0.98], [29, 0.84], [32, 0.62], [35.8, 0.44]],
  `E4/.5 A4 C#5/1.5 D5/.5 | E5/.5 G#5/1 F#5/.5 E5 C#5/.4, | A4/.5 C#5 F#5/1.5 G#5/.5 | A5/.5 G5 E5/1 C#5/.5 A4/.4, |
   F#5/.5 A5 D6/1.5 C#6/.5 | B5/1 A5/.5 F5 D5/.9, | C#5/.5 E5 A5/1 B5/.5 G#5 | A5/1.5 B5/.5 C#6/1 |
   D6/1 F#6/1.5 E6/.5 | D6/1 C#6/1 B5/.9, | C#6/1 A5/2 | A5/1 G5/1.9,`,
  { ...sweet, press: 0.47, vibrato: 0.55, place: 0.36 }) // prettier-ignore
// 41 to 52: plucked, high, while the cello sings
add('q1', bar(41), 'pluck', [[0, 0.6], [18, 0.66], [22, 0.76], [30, 0.64], [35, 0.5]],
  `-/1 F5 A5 | - E5 G5 | - F5 A5 | - F5/.5 G5 A5 Bb5 | -/1 G5 Bb5 | - E5 G5 | -/.5 C5 F5 A5 C6 A5 | -/1 Bb5 F5 | - F5 Bb5 | - F5 E5 | - C5 A4 | -/3`,
  plucked) // prettier-ignore
// 53 to 60: home, and everything a little farther away
add('q1', bar(53), 'reads', [[0, 0.32], [2, 0.42], [6, 0.38], [8, 0.46], [12, 0.38], [17, 0.42], [20, 0.4], [24, 0.24]],
  `E4/1 C#5/2 | B4/2 G#4/.8, | A4/1 E5/2 | D5/1.5 C#5/.5 A4/.8, | F4/1 B4/1.8, | E4/1 C#5/2 | B4/2.8, | A4/2.8,`,
  { ...cloth, press: 0.48 }) // prettier-ignore
const touched = { ...hands.whistle, attack: 0.2, release: 1.4 }
add('q1', bar(61), 'long', [[0, 0.42], [2, 0.5], [6, 0.46], [10, 0.4], [13, 0.12]], 'E5/1 C#6/1.9, | B5/1 E6/1.8, | -/1 A6/6.8,', touched) // prettier-ignore

// The second violin. Silent at first, then under the tune's second half.
add('p2', bar(13), 'reads', [[0, 0.22], [5, 0.36], [12, 0.5], [17, 0.42], [23, 0.26]],
  `-/1 A3/1 C#4/1 | E4/2 G#4/1 | F#4/1 A4/2 | G4/2 E4/.9, | F#4/1 D5/2 | D5/1 F5/1 B4/1 | A4/2 G#4/1 | E4/2.8,`,
  under) // prettier-ignore
// 21 to 28: a tune of its own, that falls first and climbs after
add('p2', bar(21), 'reads', [[0, 0.42], [2, 0.5], [6, 0.56], [11, 0.42], [15, 0.6], [19, 0.66], [23.5, 0.44]],
  `C#5/1.5 B4/.5 A4/1 | G#4/1 B4/.5 C#5/.5 E5/1 | D5/1.5 C#5/.5 A4/1 | C#5/1 A4/1 E4/.8, |
   B4/.5 C#5 D5 E5 F#5/1 | F#5/.5 D#5/1 C#5/.5 B4/1 | B4/1 E5/1.5 F#5/.5 | E5/1 D5/1 B4/.8,`,
  { ...sweet, press: 0.52 }) // prettier-ignore
// and it stays when the first tune comes back
add('p2', bar(29), 'reads', [[0, 0.36], [12, 0.5], [18, 0.6], [26, 0.78], [29, 0.66], [35.5, 0.38]],
  `E4/1.5 D4/.5 C#4/1 | G#4/2 B4/.9, | F#4/1 A4/1.5 B4/.5 | C#5/1.5 B4/.5 A4/.9, |
   A4/1 F#5/1.5 E5/.5 | D5/2 B4/.9, | A4/1 C#5/1 D5/1 | C#5/1.5 B4/.5 A4/1 |
   F#5/1 A5/2 | G#5/1 A5/1 G#5/.9, | E5/2 C#5/1 | C5/1 Bb4/1.8,`,
  under) // prettier-ignore
add('p2', bar(41), 'pluck', [[0, 0.56], [18, 0.62], [22, 0.7], [30, 0.6], [36, 0.48]],
  `-/1 C5 C5 | - C5 C5 | - D5 D5 | - D5 D5 | - D5/.5 F5 D5/1 | - Bb4 C5 | - C5 C5 | - D5 D5 | - Db5 Db5 | - C5 Bb4 | - A4 F4 | - G#4+D5 G#4+B4`,
  plucked) // prettier-ignore
add('p2', bar(53), 'long', [[0, 0.3], [8, 0.38], [16, 0.36], [23.5, 0.18]],
  'C#4/3 | E4/2.9, | C#4/3 | F#4/2.9, | D4/3 | E4/3 | D4/2.9, | C#4/2.8,', cloth) // prettier-ignore
add('p2', bar(61), 'long', [[0, 0.3], [4, 0.42], [9, 0.36], [14, 0.1]], '-/1 A4/1.9, | E5/2.8, | -/.5 E6/7.3,', touched) // prettier-ignore

// The viola. The water: two notes at a time, on the second beat and the third.
const pah = (...chords) =>
  chords.map((c) => `-/1 ${[].concat(c, c).slice(0, 2).join(' ')}`).join(' | ')
add('qa', 0, 'pluck', [[0, 0.3], [10, 0.4], [12, 0.34], [30, 0.4], [36, 0.34], [51, 0.44], [59, 0.3]],
  pah('C#4+E4', 'D4+F#4', 'C#4+E4', ['B3+E4', 'B3+D4'],
    'C#4+E4', 'B3+E4', 'A3+C#4', 'A3+F#4', 'A3+D4', 'A3+E4', 'B3+F#4', ['A3+D4', 'G#3+D4'],
    'C#4+E4', 'B3+E4', 'A3+C#4', 'A3+C#4', 'A3+D4', 'A3+D4', ['A3+C#4', 'G#3+D4'], ['A3+C#4', 'A3']),
  { ...plucked, press: 0.44 }) // prettier-ignore
add('qa', bar(21), 'reads', [[0, 0.3], [4, 0.4], [8, 0.38], [11, 0.34], [15, 0.42], [19, 0.44], [23.5, 0.32]],
  `-/1 F#3/1 A3/1 | C#4/1.5 B3/.5 G#3/1 | A3/1 D4/.5 E4/.5 F#4/1 | E4/1.5 D4/.5 C#4/.8, |
   F#3/1 B3/1 D4/1 | F#4/1.5 E4/.5 D#4/1 | E4/1.5 F#4/.5 G#4/1 | G#4/1 E4/1 D4/.8,`,
  { ...sweet, press: 0.5, place: 0.34 }) // prettier-ignore
add('qa', bar(29), 'long', [[0, 0.3], [12, 0.42], [18, 0.5], [26, 0.68], [30, 0.5], [35.5, 0.38]],
  `A3/.5 C#4 E4 C#4 A3 C#4 | G#3 C#4 E4 C#4 G#3 B3, | A3 C#4 F#4 C#4 A3 C#4 | A3 C#4 E4 C#4 A3 G3, |
   A3 D4 F#4 D4 A3 D4 | A3 D4 F4 D4 B3 D4, | A3 C#4 E4 C#4 B3 D4 | C#4 F#4 A4 F#4 C#4 F#4, |
   D4 F#4 A4 F#4 B3 D4 | D4 G#4 C#4 E4 B3 D4, | C#4 E4 A4 E4 C#4 E4 | E3/2.8,`,
  { ...under, press: 0.5 }) // prettier-ignore
add('qa', bar(41), 'reads', [[0, 0.32], [12, 0.38], [21, 0.52], [27, 0.44], [35.5, 0.24]],
  `F3/2 C4/1 | E3/2 G3/1 | D3/2 A3/1 | D3/2 F3/.9, | G3/2 D3/1 | E3/2 C3/1 | A3/2 F3/1 | Bb3/2 F3/.9, |
   F3/2 Db4/1 | C3/2 E3/1 | F3/2 A3/1 | E3/2.8,`,
  { ...hands.heave, press: 0.36, vibrato: 0.4, place: 0.32, attack: 0.12, release: 0.6 }) // prettier-ignore
add('qa', bar(53), 'long', [[0, 0.22], [8, 0.32], [16, 0.3], [23.5, 0.14]],
  'A3/3 | B3/2.9, | A3/3 | A3/2.9, | A3/3 | A3/3 | A3/1.5 G#3/1.4, | E3/2.8,', cloth) // prettier-ignore
add('qa', bar(61), 'long', [[0, 0.3], [4, 0.4], [9, 0.36], [14, 0.1]], '-/2 E4/.9, | A4/2.8, | C#5/7.8,', touched) // prettier-ignore

// The cello. Plucked, the bass walks down and up again.
add('xc', 0, 'pluck', [[0, 0.44], [10, 0.5], [12, 0.44], [30, 0.5], [36, 0.44], [51, 0.56], [59, 0.42], [75, 0.54], [84, 0.46]],
  `A2/2 E3/1 | A2/2 F#3/1 | A2/2 E3/1 | E2/2 B2/1 |
   A2/3 | G#2/2 B2/1 | F#2/2 C#3/1 | D3/3 | B2/2 F#3/1 | C#3/3 | D3/2 B2/1 | E3/2 E2/1 |
   A2/3 | G#2/2 C#3/1 | F#2/2 A2/1 | G2/2 A2/1 | F#2/2 A2/1 | F2/2 A2/1 | E2/2 E3/1 | A2/1 C#3/1 E3/1 |
   F#3/2 C#3/1 | E3/2 C#3/1 | D3/2 A2/1 | C#3/3 | B2/2 F#3/1 | A2/2 F#3/1 | G#2/2 E3/1 | E2/1 G#2/1 B2/1`,
  { ...plucked, release: 1.6 }) // prettier-ignore
add('xc', bar(29), 'reads', [[0, 0.4], [12, 0.5], [18, 0.56], [26, 0.74], [29, 0.64], [32.5, 0.3]],
  `A2/2 E3/1 | G#2/2 C#3/.9, | F#2/2 C#3/1 | G2/2 E3/.9, | F#2/2 D3/1 | F2/2 D3/.9, | E3/2 E2/1 | F#2/2 E3/1 |
   D3/2 B2/1 | E2/2 E3/1 | A2/2.8,`,
  { ...hands.heave, attack: 0.1, release: 0.5 }) // prettier-ignore
// 41 to 52: the lift is the cello's now, a sixth up in another key
add('xc', bar(41), 'reads', [[0, 0.44], [5, 0.54], [10, 0.6], [11.5, 0.46], [14, 0.58], [18, 0.62], [22, 0.82], [26, 0.6], [31, 0.52], [35.5, 0.28]],
  `C4/1 A4/2 | G4/1.5 F4/.5 E4/.9, | F4/1 C5/2 | Bb4/1.5 A4/.5 F4/.9, | D4/1 Bb4/2 | A4/1 G4/1 E4/.9, |
   F4/.5 A4 C5/1.5 D5/.5 | D5/1 F5/1.5 D5/.5 | Db5/1.5 C5/.5 Bb4/.9, | A4/2 G4/1 | F4/2 Eb4/1 | E4/2.8,`,
  { ...hands.sing, place: 0.34, vibrato: 0.62, press: 0.48, slide: 0.35 }) // prettier-ignore
add('xc', bar(53), 'pluck', [[0, 0.4], [12, 0.42], [24, 0.36], [32, 0.36]],
  'A2/3 | G#2/3 | F#2/2 C#3/1 | D3/3 | F2/3 | E2/2 E3/1 | E2/3 | A2/3 | A2/3 | E2/3 | A2/7', { ...plucked, release: 2.6 }) // prettier-ignore
