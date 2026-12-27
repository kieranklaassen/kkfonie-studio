// A violin and a cello talk. One says a thing and the other says it back, upside down, a step away,
// too soon; they stop short, and then they say it together.
import { book, hands } from '../write.mjs'
export const { scenes, voices, END, lead, desk, add } = book({
  scenes: [
    {
      name: 'all of it',
      at: 0,
      bpm: 100,
      shape: [[0, 0.95], [4, 1], [32, 1.01], [35, 0.92], [37, 0.99], [48, 0.97], [54, 1], [62, 1.02], [64, 1], [80, 1.02], [90, 1.04], [94, 0.96], [97, 1], [111, 1.03], [113, 0.84], [116, 0.8], [118, 0.92], [122, 0.96], [127, 0.86], [129, 0.98], [134, 0.96], [138, 0.8], [140, 0.76], [143, 0.62]], // prettier-ignore
    },
  ],
  end: 147,
  players: {
    vn: { solo: 'violin', pan: -0.3, level: 0 },
    ce: { solo: 'cello', pan: 0.3, level: -1 },
  },
  ride: [[0, 3]],
  walls: 1.45,
  hall: 1.2,
})
const talk = { ...hands.run, place: 0.36, vibrato: 0.42, press: 0.5, attack: 0.03, release: 0.3 }

// How warm the talk is: they come nearer three times, and the third time is the loudest.
const heat = [[0, 0.42], [6, 0.5], [16, 0.52], [24, 0.42], [33, 0.62], [37, 0.28], [44, 0.42], [48, 0.46], [52, 0.27], [62, 0.42], [68, 0.46], [76, 0.56], [80, 0.6], [87, 0.92], [93, 0.7], [96.4, 0.36], [103, 0.5], [108, 0.62], [112, 0.86], [113, 0.8], [116, 0.24], [126, 0.3], [128, 0.4], [135, 0.66], [139, 0.62], [142, 0.3], [147, 0.22]] // prettier-ignore

// The subject is in bar 1 and 2 of the violin; bar by bar, what each of them says.
const violin = [
  '-/.5 D4 D5/.75 C5/.25 | B4/.25 C5 D5 B4 E5/.5 G4', // the subject, alone
  'F#4/.5 C5/1 B4/.25 A4 | B4/.25 A4 G4 B4 D5 C5 B4 D5',
  'G5/.5 D5/.25 C5 B4 A4 G4 A4 | G4/.5 B4 C5 B4/.25 C5', // what goes with it
  'D5/.25 E5 F#5 G5 A5 F#5 G5 F#5 | G5/.25 F#5 E5 F#5 E5 G5 E5 C#5',
  'D5/.5 A4 A5/.75 G5/.25 | F#5/.25 G5 A5 F#5 B5/.5 D5', // a fifth higher
  'C#5/.5 G5/1 F#5/.25 E5 | F#5/.25 E5 D5 F#5 E5 D5 C#5 E5',
  'D5/.25 E5 F#5 D5 G5/.5 B4 | C#5/.25 D5 E5 C#5 F#5/.5 A4', // down the stairs, one after the other
  'B4/.25 C#5 D5 B4 E5/.5 G4 | A4/.25 D5 E5 F#5 G5 A5 B5 G5',
  'A5/.5 F#5 G5/.25 F#5 E5 G5 | F#5/.25 G5 A5 F#5 E5/.75 D5/.25',
  'D5/.5 C#5/.25 E5 D5 C#5 B4 C#5 | B4/.5 D5 E5 D5/.25 E5', // darker: the cello has the word
  'F#5/.25 G#5 A#5 B5 C#6 A#5 B5 A#5 | B5/.25 F#5 D5 F#5 A5 F#5 D#5 F#5',
  'G5/.5 E6 E5/.75 F#5/.25 | G5/.25 F#5 E5 G5 D#5/.5 B5', // the subject upside down
  'C6/.5 F#5/1 G5/.25 A5 | G5/.5 B5 E5/.25 G5 F#5 E5',
  'F#5/.5 C6/1 B5/.25 A5 | E5/.5 B5/1 A5/.25 G5', // its sigh, falling
  'D#5/.5 A5/1 G5/.25 F#5 | E5/.5 A4/.25 C#5 D5 C#5 D5 A4',
  'D5/.5 G4/.25 B4 C5 B4 C5 G4 | D5/.25 E5 F5 D5 B4 C5 D5 B4',
  'C5/.5 C5/.25 D5 E5 F5 G5 F5 | G5/.5 E5 D5 E5/.25 D5', // the cello has it upside down
  'C5/.25 B4 A4 G4 F4 A4 G4 A4 | G4/.25 C5 E5 D5 B4 D5 C5 B4',
  'A4/.5 E5 E6/.75 D6/.25 | C6/.25 D6 E6 C6 F6/.5 A5', // higher and warmer
  'G#5/.5 D6/1 C6/.25 B5 | C6/.25 B5 A5 C6 A5 B5 C6 A5',
  'B5/.25 C6 D6 B5 E6/.5 G5 | C#6/.25 D6 E6 C#6 F#6/.5 A5', // up the same stairs
  'D#6/.25 E6 F#6 D#6 G6/.5 B5 | E6/.25 F#6 G6 E6 A6/.5 C6',
  'E6/.25 G6 F#6 E6 D6 F#6 E6 D6 | C6/.25 E6 D6 C6 B5 D6 A5 F#5',
  'G5/.5 G4 G5/.75 F5/.25 | E5/.25 F5 G5 E5 A5/.5 C5', // soft: he does not wait till she is done
  'B4/.5 F5/1 E5/.25 D5 | C5/.25 E5 D5 C5 A4 D5 F#5 A5',
  'G5/.5 D5 D6/.75 C6/.25 | B5/.25 C6 D6 B5 E6/.5 G5', // and now only a beat apart
  'F#5/.5 C6/1 B5/.25 A5 | B5/.25 A5 F#5 G5 E5 F#5 G5 E5',
  'A5/.25 B5 C6 A5 B5 C6 D6 B5 | C6/.25 D6 E6 C6 D6/.5 F#6',
  'E6/1>, -/3', // both have gone too far
  '-/.5 D5 D6/.75 C6/.25 | B5/.25 C6 D6 B5 E6/.5 G5/.4,', // she begins
  '-/4', // he ends it
  '-/.5 D5 D6/.75 C6/.25 | B5/.25 C6 D6 B5 E6/.5 G5', // both at once
  'F#5/.5 C6/1 B5/.25 A5 | B5/.25 D6 G6 F#6 E6 D6 C6 B5',
  'A5/.25 B5 C6 A5 B5/.5 G5 | A5/1 F#5/.25 G5 A5 F#5',
  'G5/1.4, -/1 D4/.5 -/1',
  'G4/3,',
].join(' | ')
const cello = [
  '-/4',
  '-/4',
  '-/.5 D3 D4/.75 C4/.25 | B3/.25 C4 D4 B3 E4/.5 G3',
  'F#3/.5 C4/1 B3/.25 A3 | B3/.5 G3 A3 G3',
  'F#3/.5 A3/.25 G3 F#3 E3 D3 E3 | D3/.5 F#3 G3 F#3/.25 G3',
  'A3/.25 B3 C#4 D4 E4 C#4 D4 C#4 | D4/.5 B3 C#4 A#3',
  'B3/.5 D3 E3/.25 F#3 G3 E3 | A3/.5 C#3 D3/.25 E3 F#3 D3',
  'G3/.5 B2 C#3/.25 D3 E3 C#3 | F#3/.5 D3 G3 B3',
  'D3/.25 E3 F#3 D3 E3/.5 G3 | A3/.5 F#3 A3 A2',
  'D3/.5 F#2 F#3/.75 E3/.25 | D3/.25 E3 F#3 D3 G3/.5 B2',
  'A#2/.5 E3/1 D3/.25 C#3 | D3/.5 B2 D#3 F#3',
  'E3/.5 E4/.25 F#4 G4 A4 B4 A4 | B4/.5 G4 F#4 G4/.25 F#4',
  'E4/.25 D4 C4 B3 A3 C4 B3 C4 | B3/.5 G3 E3 C#3',
  'D3/.5 F#3/.25 A3 G3 F#3 G3 D3 | C3/.5 E3/.25 G3 F#3 E3 F#3 C3',
  'B2/.5 D#3/.25 F#3 E3 D#3 E3 B2 | C#3/.5 G3/1 F#3/.25 E3',
  'B2/.5 F3/1 E3/.25 D3 | F3/.5 D3 G3 F3',
  'E3/.5 C4 C3/.75 D3/.25 | E3/.25 D3 C3 E3 B2/.5 G3',
  'A3/.5 D3/1 E3/.25 F3 | E3/.5 C3 G#3 E3',
  'A2/1 C3/.5 B2 | A2/.5 C3 D3 F3',
  'E3/.5 B3 G#3 E3 | A3/.5 G3 F#3 D3',
  'G3/.5 B3 C4/.25 D4 E4 C4 | A3/.5 C#4 D4/.25 E4 F#4 D4',
  'B3/.5 D#4 E4/.25 F#4 G4 E4 | C4/.5 E4 D4 D3',
  'D2/3 D3/.5 C3',
  'B2/.5 D3 E3 D3 | C3/.5 C4 C3/.75 D3/.25',
  'D3/.25 C3 B2 D3 G2/.5 G3 | A3/.5 D3/1 E3/.25 F#3',
  'G3/1 B3/.5 E3 | E4/.75 D4/.25 C4 D4 E4 C4',
  'D4/.5 A3 F#3 D4/1 C4/.25 B3 C4/.5 E4',
  'F#3/.25 G3 A3 F#3 G3 A3 B3 G3 | A3/.25 B3 C4 A3 D3/.5 D2',
  'C#3/1>, -/3',
  '-/4',
  'F#3/.5 C4/1 B3/.25 A3 | B3/.9, -/1',
  '-/.5 B2 B3/.75 A3/.25 | G3/.25 A3 B3 G3 C4/.5 E3',
  'D3/.5 A3/1 G3/.25 F#3 | G3/.5 B3 C4 A3',
  'C3/.5 A2 D3/1 | D3/1 D2',
  'G2/1.4, -/1 D3/.5 -/1',
  'G2/3,',
].join(' | ')
add('vn', 0, 'reads', heat, violin, talk)
// On the long low note under the top of it the cello only holds the floor.
const floor = heat.map(([b, d]) => [b, b > 80 && b < 95 ? d * 0.72 : d])
add('ce', 0, 'reads', floor, cello, { ...talk, attack: 0.04, press: 0.46 })
