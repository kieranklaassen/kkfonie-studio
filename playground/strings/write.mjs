// What a written piece is made with. A piece is a file that exports what `book` gives back.
const PARTS = {
  v1: ['First violins', -1.5, -6, 0, 4.4],
  v2: ['Second violins', 0, -6, 0.006, 5.2],
  va: ['Violas', 1.5, -5.5, 0.008, 5.6],
  vc: ['Cellos', 2, -6.5, 0.002, 4.8],
  cb: ['Basses', 3, -9, -0.008, 6.4],
}
const SOLOS = {
  violin: ['solo-violin', -5, -5, -0.006, 4.2],
  viola: ['solo-viola', -3, -5, 0.002, 4.6],
  cello: ['solo-cello', -4, -5.5, -0.002, 4.2],
  bass: ['double-bass', -3, -9.5, -0.006, 5],
}
/**
 * `players`: { v1: {}, q1: { solo: 'violin', pan: -0.4 }, ... }. A name of PARTS is that group of the
 * section, `solo` makes one player. `level` and `hall` are dB on top of the usual, `set` are knobs.
 */
export function book({ scenes, end, players, ride = [[0, 0]], ...desk }) {
  const voices = {},
    lead = {},
    L = {}
  for (const [name, p] of Object.entries(players)) {
    const [what, own, send, late, far] = p.solo ? SOLOS[p.solo] : PARTS[name]
    voices[name] = p.solo
      ? { id: what, set: p.set ?? {}, segs: [] }
      : {
          id: 'string-section',
          // Forty players at their loudest want room over them; the mix gives it back.
          set: {
            part: what,
            seats: p.seats ?? (name === 'cb' ? 'Four each' : 'Eight each'),
            volume: -9,
            ...p.set,
          },
          segs: [],
        }
    lead[name] = late
    L[name] = [own + (p.level ?? 0), p.pan ?? 0, send + (p.hall ?? 0), p.far ?? far]
  }
  /** who, from which beat, which way, [[beat, how loud]...], the notes, more knobs */
  const add = (who, at, way, dyn, text, more = {}) => {
    const d = typeof dyn === 'number' ? [[0, dyn]] : dyn
    voices[who].segs.push({ at, way, dyn: d.map(([b, x]) => [at + b, x]), text, ...more })
  }
  return { scenes, voices, END: end, lead, desk: { L, ride, ...desk }, add }
}
/** the same notes so many times */
export const rep = (n, text) => Array(n).fill(text).join(' ')
/** how loud, by name */
export const p = 0.22,
  pp = 0.12,
  mp = 0.36,
  mf = 0.5,
  f = 0.7,
  ff = 0.88,
  fff = 1
/** hands: what the knobs of a way of playing stand at */
export const hands = {
  // over the fingerboard, under a cloth
  tasto: { place: 0.19, mute: 0.15, vibrato: 0.36, press: 0.45, attack: 0.5, release: 0.9 },
  // close and quiet, hardly any vibrato
  still: { place: 0.27, mute: 0.3, vibrato: 0.16, press: 0.45, attack: 0.22, release: 0.6 },
  sing: {
    place: 0.36,
    mute: 0,
    vibrato: 0.6,
    press: 0.54,
    attack: 0.12,
    release: 0.35,
    slide: 0.4,
  },
  run: { place: 0.42, mute: 0, vibrato: 0.35, press: 0.52, attack: 0.03, release: 0.25, slide: 0 },
  bite: { place: 0.46, mute: 0, vibrato: 0.3, press: 0.46, attack: 0.05, release: 0.3 },
  // low strings speak when they are drawn, not when they are pressed
  heave: { place: 0.42, mute: 0, vibrato: 0.4, press: 0.32, attack: 0.06, release: 0.4 },
  spring: { place: 0.42, mute: 0, vibrato: 0.2, press: 0.46, attack: 0.03, release: 0.3 },
  bridge: { place: 0.86, mute: 0, vibrato: 0.12, press: 0.5, attack: 0.1, release: 0.4 },
  finger: { place: 0.42, mute: 0, vibrato: 0.5, press: 0.5, attack: 0.02, release: 0.8 },
  whistle: {
    place: 0.35,
    mute: 0,
    vibrato: 0,
    press: 0.42,
    attack: 0.3,
    release: 0.9,
    fingers: 'Harmonics',
  },
}
