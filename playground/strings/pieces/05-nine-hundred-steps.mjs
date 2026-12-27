// One violin climbs a tower: broken chords in steady sixteenths. The bass goes up by steps, comes
// down by steps, goes up by half steps, hangs on one open string, and at the top the light is on.
import { book, hands } from '../write.mjs'
export const { scenes, voices, END, lead, desk, add } = book({
  scenes: [
    {
      name: 'the stairs',
      at: 0,
      bpm: 109,
      shape: [[0, 0.8], [3, 0.97], [16, 1.01], [28, 0.98], [31.4, 0.78], [32.5, 0.96], [36, 0.94], [40, 1.02], [54, 1], [57, 0.95], [59.7, 0.84], [61, 0.9], [66, 0.96], [80, 0.98], [86, 0.95], [88, 0.92], [92, 1.02], [102, 1.07], [105, 1], [107.7, 0.84], [109, 0.94], [116, 1.02], [126, 1.06], [130, 0.98], [132.5, 0.92], [134, 1.02], [135.4, 0.66], [136.6, 0.84], [140, 0.93], [152, 0.95], [156, 0.9], [160, 0.88], [163.5, 0.7], [165, 0.84], [168, 0.78], [170, 0.66], [172, 0.48], [174, 0.6], [180, 0.6]], // prettier-ignore
    },
  ],
  end: 182,
  players: { sv: { solo: 'violin', pan: 0, hall: 1.5, set: { touch: 0.45, hand: 0.15 } } },
  ride: [[0, -1], [8, 0], [16, 1.5], [24, 2.5], [29, 1], [32, 2.5], [36, -4], [40, 0.5], [48, -1], [52, -2.5], [56, 0], [60, -6], [68, -5], [76, -4], [84, -4], [88, -1.5], [92, 0], [96, 1.5], [100, 3], [105, 1], [108, -4.5], [112, -3], [116, -1], [120, 1], [124, 3], [126, 4.5], [128, 6], [130, 7.5], [133, 6], [135, 1], [136, -3], [144, -3.5], [152, -4], [154, -2.5], [156, -1], [158, 0], [160, 0.5], [162, -1], [164, -4], [168, -5], [171.8, -2]], // prettier-ignore
  walls: 1.6,
  hall: 1.9,
  grip: 3,
  ratio: 1.8,
  target: -19,
})
// The figure: three, three and two. Low, middle, top; the top note is one voice, the low one another.
const up = (b, m, [x, y, z], n = m, c = b) => `${b}> ${m} ${x} ${c}> ${m} ${y} ${n} ${z} `
// and the same way back
const down = (b, m, [x, y, z], n = m, c = b) => `${x}> ${m} ${b} ${y}> ${m} ${c} ${z} ${n} `
const t = (s) => s.split(' ')
// a wave over four strings
const wave = (b, m, u, v) => `${b}> ${m} ${u} ${v}> ${u} ${m} ${b} ${m} `
const push = (b, m, u, v, w, z) => `${b}> ${m} ${u} ${v} ${w}> ${v} ${u} ${z} `
// one open string in the middle, a voice over it and a voice under it
const ring = (...pairs) => pairs.map(([high, low]) => `${high}> D4 ${low} D4`).join(' ')

const bars = [
  // 1. Up: the bass from G to F sharp, the top a tenth over it.
  up('G3', 'D4', t('Bb4 A4 Bb4')) + down('G3', 'D4', t('D5 Bb4 A4')), // G minor
  up('A3', 'F#4', t('C5 Bb4 C5')) + down('A3', 'F#4', t('Eb5 C5 Bb4')), // D7 over A
  up('Bb3', 'G4', t('D5 C5 D5')) + down('Bb3', 'G4', t('G5 D5 C5')), // G minor over B flat
  up('C4', 'G4', t('Eb5 D5 Eb5')) + down('C4', 'A4', t('G5 F5 Eb5')), // C minor, F7
  up('D4', 'Bb4', t('F5 Eb5 F5')) + down('D4', 'Bb4', t('Bb5 F5 Eb5')), // B flat over D
  up('Eb4', 'Bb4', t('G5 F5 G5')) + down('Eb4', 'C5', t('Bb5 G5 F5')), // E flat, C minor 7
  up('E4', 'C#5', t('G5 F5 G5')) + down('E4', 'C#5', t('Bb5 G5 E5')), // A7 over E
  up('F#4', 'D5', t('A5 G5 A5')) + 'F#5> D5 C5 A4 F#4 A4 D4/.4,', // D
  // 9. The landing, and its echo an octave down; then round by fifths.
  up('G4', 'D5', t('Bb5 A5 Bb5')) + down('G4', 'D5', t('D6 Bb5 A5')),
  up('G3', 'D4', t('Bb4 A4 Bb4')) + down('G3', 'F4', t('D5 B4 Ab4')), // G minor, G7
  'Eb5> D5 Eb5 C5 Bb4> G4 C4 G4 F4> A4 C5 A4 Eb5> C5 A4 C5', // C minor 7, F7
  'D5> C5 D5 Bb4 A4> F4 Bb3 F4 Eb4> G4 Bb4 G4 D5> Bb4 G4 Bb4', // B flat, E flat
  'C5> Bb4 C5 A4 G4> Eb4 A3 Eb4 D4> F#4 A4 F#4 C5> A4 F#4 A4', // A half diminished, D7
  'Bb4> A4 Bb4 G4 F4> D4 G3 D4 C4> E4 G4 E4 Bb4> G4 E4 G4', // G minor 7, C7
  'A4> G4 A4 F4 Eb4> C4 A3 C4 F4> A4 C5 Eb5 F5 A5 C6 Eb6,', // F7, and up
  // 16. In B flat, high and far: down the stairs again.
  down('Bb4', 'F5', t('D6 Eb6 D6')) + up('Bb4', 'F5', t('C6 Eb6 D6')),
  down('A4', 'F5', t('C6 D6 C6')) + up('A4', 'F5', t('Bb5 D6 C6')), // F over A
  down('G4', 'D5', t('Bb5 C6 Bb5')) + up('G4', 'D5', t('A5 C6 Bb5')), // G minor
  down('F4', 'D5', t('A5 Bb5 A5')) + up('Eb4', 'C5', t('A5 G5 F5')), // D minor over F, F7 over E flat
  down('D4', 'Bb4', t('F5 G5 F5')) + up('D4', 'Bb4', t('Eb5 G5 F5')), // B flat over D
  down('C4', 'G4', t('Eb5 F5 Eb5')) + up('C4', 'F#4', t('D5 Eb5 D5')), // C minor, D7 over C
  down('Bb3', 'G4', t('D5 Eb5 D5')) + 'B3> G4 D5 B3> F4 F5 F4 D5,', // G minor over B flat, G7 over B
  // 23. Up by half steps, a chord and what pulls to the next one.
  wave('C4', 'G4', 'Eb5', 'G5') + push('C#4', 'G4', 'E5', 'G5', 'A5', 'C#5'),
  wave('D4', 'A4', 'F5', 'A5') + push('D4', 'Ab4', 'F5', 'Ab5', 'Bb5', 'D5'),
  wave('Eb4', 'Bb4', 'G5', 'Bb5') + push('E4', 'Bb4', 'G5', 'Bb5', 'C6', 'E5'),
  wave('F4', 'C5', 'A5', 'C6') + push('F#4', 'C5', 'A5', 'C6', 'D6', 'F#5'),
  wave('G4', 'D5', 'Bb5', 'D6') + 'Eb4> Bb4 C#5 G5 Bb5> G5 C#5 Bb4,', // G minor, the sixth that opens to D
  // 28. The open D string, and two voices that climb round it.
  ring(['A4', 'C4'], ['Bb4', 'C4'], ['A4', 'C4'], ['Bb4', 'G3']),
  ring(['C5', 'A3'], ['Bb4', 'G3'], ['C5', 'A3'], ['D5', 'Bb3']),
  ring(['Eb5', 'C4'], ['D5', 'Bb3'], ['Eb5', 'C4'], ['E5', 'C#4']),
  ring(['F5', 'D4'], ['E5', 'C#4'], ['F5', 'D4'], ['F#5', 'Eb4']),
  ring(['G5', 'Eb4'], ['F#5', 'D4'], ['G5', 'E4'], ['Ab5', 'F4']),
  ring(['A5', 'F#4'], ['Bb5', 'G4'], ['B5', 'G#4'], ['C6', 'A4']),
  'Eb6> C6 A5 F#5 Eb5> C5 A4 F#4 D4> C4 A3 C4 F#4 A4 C5/.4,',
  // 35. The first bar once more, over the lowest string, which now stays.
  up('G3', 'D4', t('Bb4 A4 Bb4')) + down('G3', 'D4', t('D5 Bb4 A4')),
  up('G3', 'F4', t('B4 C5 B4')) + down('G3', 'F4', t('D5 B4 D5')), // G7
  up('G3', 'Eb4', t('C5 B4 C5')) + down('G3', 'Eb4', t('Eb5 C5 D5')), // C minor
  up('G3', 'F#4', t('C5 Bb4 C5')) + down('G3', 'F#4', t('Eb5 C5 A4')), // D7
  up('G3', 'D4', t('Bb4 A4 G4')) + down('G3', 'Eb4', t('Bb4 C5 Bb4')), // G minor, E flat
  up('C4', 'Ab4', t('Eb5 F5 Eb5')) + down('C4', 'Ab4', t('Ab5 Eb5 C5')), // A flat over C
  up('D4', 'Bb4', t('G5 Eb5 G5')) + 'D4> A4 F#5 D4> C5 A5 C5 F#5/.25,', // G minor over D, D7
  up('G3', 'D4', t('B4 A4 B4')) + down('G3', 'D4', t('D5 B4 C5')), // G major
  up('G3', 'Eb4', t('C5 D5 C5')) + 'A4> F#4 G3 C5> F#4 A4 F#4/.4,', // C minor, D7
  'G3+D4/.5, B4+G5/5.5,',
]
const loud = [[0, 0.56], [8, 0.6], [16, 0.66], [26, 0.76], [29, 0.7], [31.5, 0.5], [32.3, 0.74], [35.4, 0.7], [36.4, 0.46], [39, 0.48], [41, 0.64], [44, 0.62], [48, 0.54], [55, 0.46], [57, 0.48], [59.6, 0.6], [60.6, 0.42], [68, 0.4], [76, 0.46], [84, 0.52], [87.5, 0.46], [89, 0.54], [96, 0.64], [103, 0.8], [106, 0.74], [107.7, 0.54], [108.6, 0.44], [113, 0.48], [120, 0.62], [127, 0.86], [131.6, 1], [133, 0.94], [135, 0.62], [136.4, 0.42], [142, 0.45], [148, 0.54], [152, 0.44], [155, 0.44], [157.5, 0.66], [160, 0.7], [163.5, 0.54], [164.6, 0.42], [168, 0.42], [171.6, 0.36], [172.4, 0.5], [174, 0.44], [178, 0.12]] // prettier-ignore
const play = (from, to, way, more = {}) => {
  const at = 4 * (from - 1)
  add('sv', at, way, loud.map(([b, d]) => [b - at, d]), bars.slice(from - 1, to).map((x) => x.replace(/^(\S*?[A-G][b#]?\d)([>]?)( |$)/, '$1/.25$2$3')).join(' | '), {
    ...hands.run,
    vibratoTo: [[0, 0.25], [60, 0.3], [64, 0.42], [88, 0.3], [134, 0.4], [164, 0.36], [172.6, 0.4], [175, 0.7]],
    press: 0.6,
    place: 0.3,
    ...more,
  }) // prettier-ignore
}
play(1, 15, 'reads')
play(16, 22, 'long', { bows: [3, 3, 2], press: 0.54 }) // the way down is slurred, as the figure lies
play(23, 43, 'reads')
play(44, 44, 'reads', { release: 1.6, attack: 0.05 }) // the last chord is let go of slowly
