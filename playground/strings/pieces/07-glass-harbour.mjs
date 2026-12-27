// Water with no wind on it. The bows lie far over the fingerboard and the chords change one voice at a
// time; a viola sings, once the harbour opens, and then a cello has the song and it is still again.
import { book, hands } from '../write.mjs'
export const { scenes, voices, END, lead, desk, add } = book({
  scenes: [
    {
      name: 'all of it',
      at: 0,
      bpm: 52.5,
      soft: 1.4,
      loose: true,
      unbroken: true,
      shape: [[0, 0.9], [12, 1], [28, 0.98], [31, 0.86], [33, 0.98], [50, 1], [54, 0.92], [58, 1], [64, 1.08], [70, 1], [76, 0.88], [79, 0.78], [82, 0.94], [92, 1], [98, 0.92], [102, 0.84], [106, 0.8], [112, 0.7]], // prettier-ignore
    },
  ],
  end: 116,
  players: {
    v1: { pan: -0.2 },
    v2: { pan: -0.08 },
    va: { pan: 0.08 },
    vc: { pan: 0.18 },
    cb: { pan: 0.24 },
    alto: { solo: 'viola', pan: 0.12, level: -2 },
    low: { solo: 'cello', pan: -0.14, level: -1 },
    gleam: { solo: 'violin', pan: -0.55, level: -3, hall: 2 },
    hush: { solo: 'violin', pan: 0.5, level: -3, hall: 2, set: { wood: 'Clear' } },
  },
  ride: [[0, 3]], // prettier-ignore
  walls: 1.5,
  hall: 1.8,
  grip: 1,
  ratio: 1.7,
  target: -20,
  air: 8.5,
  mud: 2,
})
// Three states of the bow: lying far over the fingerboard, at its usual place, and far away again.
const far = { ...hands.tasto, mute: 0.08, attack: 0.7, release: 1.3, slide: 0 }
const still = { placeTo: [[0, 0.18], [30, 0.23], [46, 0.2], [56, 0.26]], vibratoTo: [[0, 0], [30, 0.12], [56, 0.2]] } // prettier-ignore
const wide = { placeTo: [[56, 0.26], [61, 0.4], [72, 0.4], [80, 0.24]], vibratoTo: [[56, 0.2], [64, 0.6], [72, 0.55], [80, 0.15]] } // prettier-ignore
const after = { placeTo: [[80, 0.24], [90, 0.2], [112, 0.17]], vibratoTo: [[80, 0.15], [92, 0.08], [112, 0]] } // prettier-ignore
const open = { ...far, mute: 0.04, attack: 0.28, release: 0.7, slide: 0.15 }
const water = [[0, 0.08], [6, 0.22], [13, 0.3], [18, 0.26], [22, 0.32], [29, 0.26], [32, 0.24], [38, 0.32], [44, 0.24], [49, 0.34], [56, 0.3]] // prettier-ignore
const flood = [
  [0, 0.3],
  [4, 0.46],
  [8, 0.66],
  [12.5, 0.92],
  [16, 0.78],
  [20, 0.44],
  [24, 0.2],
]
const ebb = [[0, 0.2], [5, 0.26], [9, 0.3], [15, 0.2], [18, 0.26], [23, 0.16], [27, 0.2], [32, 0.03]] // prettier-ignore
const part = (who, one, two, three, less = 1) => {
  const at = (pts) => pts.map(([b, d]) => [b, d * less])
  add(who, 0, 'long', at(water), one, { ...far, ...still })
  add(who, 56, 'long', at(flood), two, { ...open, ...wide, press: who[1] === 'c' || who === 'cb' ? 0.33 : 0.48 }) // prettier-ignore
  add(who, 80, 'long', at(ebb), three, { ...far, ...after })
}
// E, then what is over it: C sharp minor, A, F sharp minor, B. The second time the bass goes down by step
// to A, and the third of A turns minor and shows the way out: D, C, A minor, C, F sharp, B, home.
part(
  'cb',
  'E2/8 E2/7.8, | C#2/7.8, | F#2/4 B1/3.8, | E2/4 D#2/4 C#2/4 | A1/5 A1/4.8, C2/2',
  'D2/3.8, | C2/4 A1/4 C2/4 F#2/4 B1/3.8,',
  'E2/4 C#2/4 A1/4 F#2/3.8, | A1/4 E2/3.8, | E1/7.8,',
)
part(
  'vc',
  'B2/8 B2/7.8, | B2/4 A2/8 A2/4 | B2/4 B2/6 A2/6 A2/5.8, A2/2',
  'A2/3.8, | G2/4 A2+E3/4 G2+E3/4 A2+E3/4 A2+F#3/3.8,',
  'B2/6 B2/3.8, | A2/6 A2/3.8, | B2/4 B2/7.8,',
)
part(
  'va',
  '-/4 F#3/8 F#3/3.8, | F#3/6 E3/8 D#3/1.8, | E3/2 G#3/6 G#3/7.8, | F#3/4 G3/4',
  'G3/2 F#3/1.8, | G3/4 C4/4 B3/4 C4/4 B3/3.8,',
  '-/12 C#4/4 C4/4 B3/3.8, | G#3/7.8,',
)
part(
  'v2',
  '-/8 G#4/7.8, | G#4/8 G#4/8 | B3/8 B3/6 C#4/4 C4/6',
  'C4/3.8, | E4/4 G4/4 G4/4 F#4/4 E4/2 D#4/1.8,',
  'G#4/8 G#4/3.8, F#4/4 | F#4/4 G#4/3.8, | G#4/7.8,',
)
// The first violins have the song where it opens.
part(
  'v1',
  '-/10 D#5/5.8, | D#5/4 C#5/5.8, | C#5/4 B4/1.8, | F#5/7.8, | E5/8 E5/7.8,',
  'E5/1.8, D5/1 E5/1 | A5/3 G5/1 | B5/2 A5/1 B5/1 | E6/3 D6/1 | B5/2 A5/2 F#5/3.8,',
  'D#5/6 E5/5.8, | E5/8 E5/3.8, | F#5/7.8,',
)

// The song: two steps up and a leap that stays.
const near = { ...hands.sing, place: 0.27, mute: 0.08, press: 0.48, attack: 0.18, release: 0.6, slide: 0.35 } // prettier-ignore
add(
  'alto', 14, 'reads',
  [[0, 0.3], [3, 0.42], [9, 0.3], [11, 0.34], [15, 0.48], [18, 0.32], [20, 0.36], [23, 0.52], [28, 0.4], [30, 0.34], [35, 0.52], [38, 0.36]],
  'B3/1 C#4/1 | F#4/3 E4/1 | C#4/2 B3/1.8, | -/1 A3/1 C#4/1 E4/1 | F#4/3.8, | -/2 E4/1 F#4/1 | B4/2.5 C#5/.5 B4/1 | G#4/2 E4/1.8, | -/1 C#4/1 E4/1 G#4/1 | B4/2 A4/1.8,',
  { ...near, vibratoTo: [[14, 0.2], [30, 0.36], [50, 0.42]] },
) // prettier-ignore
add(
  'alto', 58, 'reads',
  [[0, 0.36], [4, 0.52], [10, 0.8], [14, 0.62], [18, 0.36], [22, 0.2]],
  'D4/1 E4/1 | A4/3 G4/1 | B4/2 A4/1 B4/1 | E5/3 D5/1 | B4/2 A4/2 | F#4/3.8,',
  { ...near, place: 0.36, mute: 0 },
) // prettier-ignore
add(
  'low', 82, 'reads',
  [[0, 0.3], [2.5, 0.44], [5, 0.38], [7, 0.52], [10, 0.42], [14, 0.24]],
  'E3/1 F#3/1 | B3/3 G#3/1 | C#4/3 B3/1 | A3/2 F#3/1.8,',
  { ...near, vibratoTo: [[82, 0.24], [90, 0.4], [96, 0.2]] },
) // prettier-ignore
add(
  'alto', 94, 'reads',
  [[0, 0.24], [2.5, 0.4], [6, 0.28], [9, 0.24], [11, 0.3], [18, 0.04]],
  'A3/1 B3/1 | E4/3 C4/1 | B3/2.8, F#4/1 | G#4/7.8,',
  { ...near, place: 0.22, vibratoTo: [[94, 0.3], [104, 0.16], [112, 0]] },
) // prettier-ignore
add(
  'low', 102, 'reads',
  [[0, 0.22], [2.5, 0.32], [10, 0.04]],
  'E3/1 F#3/1 | B3/7.8,',
  { ...near, place: 0.2, vibratoTo: [[102, 0.24], [112, 0]] },
) // prettier-ignore

// Light on the water: fingers that only touch.
const light = (d) => [
  [0, d * 0.3],
  [2.5, d],
  [4, d * 0.8],
  [6, d * 0.15],
]
const glints = {
  gleam: [[12, 'B5'], [20, 'E6'], [30, 'F#6'], [40, 'B5'], [48, 'E6'], [80, 'F#6'], [88, 'E6'], [96, 'B5']],
  hush: [[16, 'C#6'], [24, 'G#5'], [34, 'B5'], [44, 'C#6'], [83, 'B5'], [90, 'C#6'], [98, 'E6']],
} // prettier-ignore
for (const [who, list] of Object.entries(glints))
  for (const [b, note] of list) add(who, b, 'long', light(0.34), note + '/5.6,', hands.whistle)
add(
  'gleam',
  105,
  'long',
  [
    [0, 0.06],
    [3, 0.3],
    [7, 0.02],
  ],
  'B6/7,',
  hands.whistle,
)
add(
  'hush',
  107,
  'long',
  [
    [0, 0.06],
    [2, 0.26],
    [6, 0.02],
  ],
  'F#6/6,',
  hands.whistle,
)
