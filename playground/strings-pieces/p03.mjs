import { piece, orchestra, solo, desk, quartet, sing, pluck, fly, times, shake } from './piece.mjs'
// One small wheel of notes. More and more people get on, and then they get off again.
const P = piece('p03', {
  title: 'Night Ferry',
  drift: 0.003,
  loose: 0.55,
  tail: 5,
  voices: {
    ...orchestra,
    ...quartet,
    sb: solo('double-bass'),
    qc2: { ...solo('solo-cello'), mix: [-4, 0.1, -5] },
  },
  scenes: [
    { bars: 16, bpm: 110, name: 'one wheel, then two', shape: '0:.96 2:1' },
    { bars: 16, bpm: 111, name: 'the water comes in' },
    { bars: 16, bpm: 112, name: 'the low tune' },
    { bars: 8, bpm: 112, name: 'open sea', shape: '0:1 8:.98' },
    { bars: 8, bpm: 110, name: 'lights of the harbour', shape: '0:.99 5:.96 7:.84 8:.62' },
  ],
  mix: { decay: 2.4, hall: 1.4, loud: -16, ride: '1:5 9:4 17:2 33:0 49:-1 56:-1 57:2 65:6' },
})
const a = P.add
// Eight sixteenths, leaning on the first, the fourth and the seventh.
const wheel = (h, m, l, x) => `${h}>/.25 ${m} ${l} ${h}> ${m} ${l} ${x}> ${m}`,
  two = (h, m, l, x, y) => wheel(h, m, l, x) + ' ' + wheel(h, m, l, y ?? x),
  bars = (n, t) => times(n, t + ' |')
const Q1 = {
  Am: two('E5', 'B4', 'A4', 'C5'),
  Am2: two('E5', 'B4', 'A4', 'C5', 'D5'),
  F: two('E5', 'C5', 'A4', 'G4'),
  F2: two('E5', 'C5', 'A4', 'F5', 'G4'),
  C: two('E5', 'C5', 'G4', 'D5'),
  G: two('D5', 'B4', 'G4', 'A4'),
}
const Q2 = {
  Am: "A4/.5' E4' C4' A4' E4' C4' B4' E4'",
  F: "A4/.5' F4' C4' A4' F4' C4' G4' F4'",
  C: "G4/.5' E4' C4' G4' E4' C4' A4' G4'",
  G: "G4/.5' D4' B3' G4' D4' B3' A4' G4'",
}
a('q1', 1, 'throw', '0:.2 4:.32 8:.3 16:.4 32:.5 48:.56 52:.7 56:.6',
  bars(4, Q1.Am) + bars(4, Q1.Am2) + bars(4, Q1.Am2) + bars(4, Q1.F) +
  times(2, bars(4, Q1.Am2) + bars(4, Q1.F2) + bars(4, Q1.C) + bars(4, Q1.G)) +
  bars(2, Q1.Am2) + bars(2, Q1.F2) + bars(2, Q1.C) + bars(2, Q1.G), fly)
a('q2', 9, 'throw', '0:.14 4:.3 8:.34 24:.44 40:.5 44:.62 48:.5',
  bars(4, Q2.Am) + bars(4, Q2.F) + times(2, bars(4, Q2.Am) + bars(4, Q2.F) + bars(4, Q2.C) + bars(4, Q2.G)) + bars(2, Q2.Am) + bars(2, Q2.F) + bars(2, Q2.C) + bars(2, Q2.G), fly)
const thump = (r, f) => `${r}/1.5 ${f}/1.5 ${r}/1`
a('sb', 9, 'pluck', '0:.3 8:.42 24:.55 40:.75 48:.6',
  bars(4, thump('A1', 'E2')) + bars(4, thump('F1', 'C2')) +
  times(2, bars(4, thump('A1', 'E2')) + bars(4, thump('F1', 'C2')) + bars(4, thump('C2', 'G1')) + bars(4, thump('G1', 'D2'))) +
  bars(2, thump('A1', 'E2')) + bars(2, thump('F1', 'C2')) + bars(2, thump('C2', 'G1')) + bars(2, thump('G1', 'D2')), { ...pluck, release: 1.6 })
// the water: long bows that come and go, never two at once
const pad = { ...sing, vibrato: 0.32, press: 0.5, attack: 0.5, release: 0.9, slide: 0.1, soft: 1.35 },
  waves = (n, top, k = 0) => Array.from({ length: n }, (_, i) => `${4 * i + 0.02}:.1 ${4 * i + 1.6 + k}:${top * (0.8 + 0.1 * (i % 3))} ${4 * i + 3.95}:.12`).join(' ')
a('v2', 17, 'long', waves(4, 0.38), '-/4 | A4/4 | _ | _, | C5/4 | _ | _ | _, | -/4 | G4/4 | _ | _, | B4/4 | _ | _ | _,', pad)
a('va', 17, 'long', waves(4, 0.36, 0.7), 'E4/4 | _ | _ | _, | -/4 | F4/4 | _ | _, | E4/4 | _ | _ | _, | -/4 | D4/4 | _ | _,', pad)
a('vc', 17, 'pluck', '0:.3 8:.42 16:.5', ['-/.5 A3 E3 -/.5 C4/.5 A3 -/.5 E3', '-/.5 A3 F3 -/.5 C4/.5 A3 -/.5 F3', '-/.5 G3 E3 -/.5 C4/.5 G3 -/.5 E3', '-/.5 G3 D3 -/.5 B3/.5 G3 -/.5 D3'].map((t) => bars(4, t)).join(''), pluck)
// the low tune
const tune =
  'A3/4 | _/2 B3/1 C4/1 | E4/4 | _/2 D4/1 C4/1, | C4/4 | _/2 B3/1 A3/1 | A3/4 | G3/2 A3/2, | G3/4 | _/2 A3/1 C4/1 | E4/4 | G4/2 E4/2, | D4/4 | _/2 E4/1 D4/1 | B3/4 | _,'
a('vc', 33, 'long', '0:.24 2:.42 4:.34 6:.42 8:.34 11.5:.62 14:.5 16:.42', tune, { ...sing, vibrato: 0.5 })
a('qc2', 33, 'long', '0:.24 2:.4 4:.32 6:.4 8:.34 11.5:.56 14:.46 16:.4', tune, { ...sing, vibrato: 0.45 })
a('va', 33, 'throw', '0:.24 8:.4 16:.5',
  bars(4, "E4/.5' C4' A3' E4' C4' A3' E4' B3'") + bars(4, "F4/.5' C4' A3' F4' C4' A3' E4' C4'") + bars(4, "E4/.5' C4' G3' E4' C4' G3' D4' C4'") + bars(4, "D4/.5' B3' G3' D4' B3' G3' C4' B3'"), fly)
a('v2', 33, 'long', waves(4, 0.42), 'C5/4 | _ | B4/4 | _, | A4/4 | _ | C5/4 | _, | C5/4 | _ | G4/4 | _, | B4/4 | _ | D5/4 | _,', pad)
a('cb', 33, 'long', '0:.2 4:.36 8:.34 12:.42 16:.44', 'A1/4 | _ | _ | _, | F1/4 | _ | _ | _, | C2/4 | _ | _ | _, | G1/4 | _ | _ | _,', { ...pad, press: 0.42 })
// open sea
const high = { ...sing, vibrato: 0.62, press: 0.52, place: 0.33 }
a('v1', 45, 'long', '0:.04 2:.24 3.9:.4', 'G4/4 | _ | B4/4 | D5/4', { ...pad })
a('v1', 49, 'long', '0:.5 1.5:.62 3:.6 4.5:.66 6:.68 7:.56 8:.34',
  'A5/4 | B5/1 C6/3, | C6/2 A5/2 | G5/1 A5/3, | G5/3 E5/1 | G5/1 C6/3, | B5/3 A5/1 | G5/2 D5/2,', high)
a('v2', 49, 'long', '0:.46 3:.56 6:.62 7:.5 8:.3', 'E5/4 | E5/4, | F5/4 | E5/1 F5/3, | E5/4 | E5/4, | D5/4 | D5/2 B4/2,', high)
a('va', 49, 'tremble', '0:.4 3:.5 6:.56 8:.3', 'C4+E4/4 | C4+E4/4 | C4+F4/4 | C4+F4/4 | C4+G4/4 | C4+G4/4 | B3+G4/4 | B3+G4/4', { ...shake, vibrato: 0.3 })
a('vc qc2', 49, 'long', '0:.5 1.5:.62 3:.58 5:.66 6:.68 7:.54 8:.32', 'A3/4 | B3/1 C4/3, | C4/2 A3/2 | G3/1 A3/3, | G3/3 E3/1 | G3/1 C4/3, | B3/3 A3/1 | G3/2 D3/2,', { ...sing, vibrato: 0.6 })
a('cb', 49, 'long', '0:.5 6:.6 8:.3', 'A1/4 | _, | F1/4 | _, | C2/4 | _, | G1/4 | _,', { ...sing, press: 0.36, vibrato: 0.3 })
// lights of the harbour
a('q1', 57, 'throw', '0:.34 4:.26 6:.16', bars(4, Q1.Am2) + bars(2, Q1.Am) + `${wheel('E5', 'B4', 'A4', 'C5')} E5>/.25 B4 A4 E5>/.25 -/1 | -/4`, fly)
a('v2', 57, 'long', '0:.3 2:.24 4:.2 8:.02', 'C5/4 | _ | _ | _, | C5/4 | _ | _ | _,', pad)
a('va', 57, 'long', '0:.3 2:.24 4:.2 8:.02', 'E4/4 | _ | _ | _, | E4/4 | _ | _ | _,', pad)
a('vc', 57, 'long', '0:.3 2:.22 4:.2 8:.02', 'A2+A3/4 | _ | _ | _, | A2+E3/4 | _ | _ | _,', pad)
a('sb', 57, 'pluck', '0:.4 8:.34', 'A1/1.5 E2/1.5 A1/1 | A1/1.5 E2/1.5 A1/1 | A1/1.5 E2/2.5 | A1/4 | A1/4 | -/4 | -/4 | A1/4', { ...pluck, release: 2.6 })
export default P
