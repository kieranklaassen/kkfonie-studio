// Four players close together in a cold room: a rocking figure, a tune of three notes that keeps
// coming back to the window, one place where it opens, and home again.
import { book, hands, p, pp, mp, mf, f } from '../write.mjs'
export const { scenes, voices, END, lead, desk, add } = book({
  scenes: [
    {
      name: 'all of it',
      at: 0,
      bpm: 58,
      soft: 1.4,
      loose: true,
      shape: [[0, 0.88], [8, 0.98], [28, 0.95], [31, 0.86], [33, 1], [60, 1], [63, 0.86], [65, 1.04], [84, 1.1], [94, 0.92], [96, 0.82], [98, 0.94], [110, 0.86], [116, 0.72], [122, 0.6]], // prettier-ignore
    },
  ],
  end: 125,
  players: {
    q1: { solo: 'violin', pan: -0.42, level: 1.5 },
    q2: { solo: 'violin', pan: -0.16, level: -1, set: { wood: 'Dark' } },
    qa: { solo: 'viola', pan: 0.16, level: -1.5 },
    qc: { solo: 'cello', pan: 0.4, level: 0.5 },
  },
  ride: [[0, 6], [32, 5], [64, 3], [96, 6]], // prettier-ignore
  walls: 1.5,
  air: 5,
  hall: 1.5,
})
const rock = (...notes) =>
  Array(8 / notes.length)
    .fill(notes.map((n) => n + '/.5').join(' '))
    .join(' ')
const close = { ...hands.still, vibrato: 0.3 }
const warm = { ...hands.sing, place: 0.3, vibrato: 0.5, mute: 0.12 }
const tide = [[0, p], [12, mp], [20, 0.42], [30, p], [44, 0.42], [58, mf], [63, mp], [68, 0.6], [84, 0.72], [94, 0.4], [96, p], [112, p], [122, 0.05]] // prettier-ignore
const under = tide.map(([b, d]) => [b, d * 0.8])

add('q1', 8, 'reads', tide.slice(1).map(([b, d]) => [b - 8, d + 0.06]),
  `-/1 D5/1 A5/1.5 G5/.5 | F5/2.8, -/1 | -/1 D5/1 A5/1.5 Bb5/.5 | C6/1.5 A5/.5 F5/1.8, | G5/2 F5/1 E5/1 | D5/3.8, |
   F5/1.5 D5/.5 Bb4/1 D5/1 | E5/1.5 G5/.5 C5/1.8, | E5/1 A5/1.5 G5/.5 E5/1 | F5/3 E5/.5 D5/.5 | D5/1 F5/1 Bb5/1.5 A5/.5 | A5/1 C6/2 A5/.8, | Bb5/1.5 A5/.5 G5/1 F5/1 | E5/2 D5/1 C#5/.8, |
   D5/.5 A5/.5 D6/2 C6/.5 A5/.5 | Bb5/1.5 F5/.5 D6/1.8, | C6/1 A5/1 F5/1 A5/1 | G5/1.5 E5/.5 C6/1.8, | D6/1.5 C6/.5 Bb5/1 G5/1 | F6/2 D6/1 Bb5/1 | C6/2 A5/1 F5/1 | G5/2.5 F5/.5 E5/.8, |
   -/1 D5/1 A5/1.5 G5/.5 | F5/3 E5/.8, | D5/2 Bb4/2 | A4/3.8,`,
  warm) // prettier-ignore
add('q1', 116, 'long', [[0, 0.3], [3, 0.4], [6, 0.04]], '-/2 A5/6,', { ...hands.whistle }) // prettier-ignore
add('q2', 0, 'reads', under,
  `F4/2 D4/2 | C4/3.8, | D4/2 Bb3/2 | A3/2 D4/1.8, | D4/2 F4/2 | F4/3 C4/.8, | C4/2 G4/1.8, | F4/2 D4/1.8, |
   D4/2 F4/2 | G4/2 E4/1.8, | C4/2 E4/2 | A4/2 F4/1.8, | F4/2 D5/2 | C5/2 F4/1.8, | D5/2 Bb4/2 | A4/2 E4/1.8, |
   F4/1 A4/1 D5/2 | D5/2 Bb4/1.8, | A4/2 C5/2 | C5/1 E5/1 G4/1 C5/.8, | Bb4/2 D5/2 | D5/2 F5/1.8, | F5/1 C5/1 A4/2 | C5/2 G4/1.8, |
   F4/2 D4/1.8, | C4/3.8, | Bb3/2 D4/2 | F4/3.8, | D4/4 | C4/5.8,`,
  close) // prettier-ignore
add('qa', 0, 'reads', under.map(([b, d]) => [b, d * 0.92]),
  `D4/3.8, | A3/3.8, | ${[
    ['Bb3', 'D4'], ['A3', 'D4'], ['Bb3', 'F4'], ['A3', 'C4'], ['G3', 'C4'], ['A3', 'D4'],
    ['Bb3', 'D4'], ['G3', 'E4'], ['A3', 'E4'], ['A3', 'D4'], ['Bb3', 'F4'], ['A3', 'F4'], ['Bb3', 'G4'], ['A3', 'D4', 'A3', 'D4', 'A3', 'D4', 'A3', 'C#4'],
    ['A3', 'D4', 'F4', 'D4'], ['Bb3', 'D4', 'F4', 'D4'], ['A3', 'C4', 'F4', 'C4'], ['G3', 'C4', 'E4', 'C4'], ['G3', 'Bb3', 'D4', 'Bb3'], ['Bb3', 'D4', 'F4', 'D4'], ['A3', 'C4', 'F4', 'C4'], ['G3', 'C4', 'E4', 'C4'],
  ].map((x) => rock(...x)).join(' | ')} | Bb3/2 D4/1.8, | A3/3.8, | G3/3.8, | D4/3.8, | F3/4 | A3/5.8,`,
  close) // prettier-ignore
add('qc', 0, 'reads', tide.map(([b, d]) => [b, d * 0.95]),
  `Bb2/3.8, | A2/3.8, | G2/3.8, | D3/3.8, | Bb2/2 D3/1.8, | A2/3.8, | C3/3.8, | D3/2 A2/1.8, |
   Bb2/3 A2/.8, | C3/3.8, | A2/2 C3/1.8, | D3/3.8, | Bb2/2 D3/1.8, | A2/3.8, | G2/2 Bb2/1.8, | A2/3.8, |
   D3/2 C3/1.8, | Bb2/3.8, | F3/2 C3/1.8, | C3/2 E3/1.8, | G2/2 D3/1.8, | Bb2/3.8, | A2/2 C3/1.8, | C3/3.8, |
   Bb2/3.8, | A2/3.8, | G2/3.8, | D3/3.8, | Bb2/4 | F2/5.8,`,
  { ...warm, vibrato: 0.42 }) // prettier-ignore
void [pp, mf, f]
