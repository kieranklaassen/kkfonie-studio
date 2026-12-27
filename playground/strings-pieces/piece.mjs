// What every piece of this folder is written with: bars, voices, and a check that they add up.
import { parse, tempo } from './player.mjs'
export const LOW = -9
const pts = (text) =>
  typeof text === 'string'
    ? text
        .trim()
        .split(/\s+/)
        .map((w) => w.split(':').map(Number))
    : text
const PARTS = {
  v1: 'First violins',
  v2: 'Second violins',
  va: 'Violas',
  vc: 'Cellos',
  cb: 'Basses',
}
const RANGE = {
  'string-section': [24, 100],
  'solo-violin': [55, 103],
  'solo-viola': [48, 91],
  'solo-cello': [36, 81],
  'double-bass': [24, 67],
}
/** A group of an orchestra: `seats` "Eight each" or "Four each". */
export const desk = (part, seats = part === 'cb' ? 'Four each' : 'Eight each', set = {}) => ({
  id: 'string-section',
  set: { part: PARTS[part], seats, volume: LOW, ...set },
})
export const solo = (id, set = {}) => ({ id, set })
export const quartet = {
  q1: solo('solo-violin'),
  q2: solo('solo-violin', { wood: 'Dark' }),
  qa: solo('solo-viola'),
  qc: solo('solo-cello'),
}
export const orchestra = {
  v1: desk('v1'),
  v2: desk('v2'),
  va: desk('va'),
  vc: desk('vc'),
  cb: desk('cb'),
}
export function piece(id, { title, scenes, voices, mix = {}, drift, loose, tail = 4 }) {
  let at = 0,
    bar = 1
  const all = scenes.map((s) => {
    const meter = s.meter ?? 4,
      out = { ...s, meter, at, bar, name: s.name ?? 'from bar ' + bar }
    out.shape = pts(s.shape ?? '0:1 1:1').map(([b, x]) => [b * meter, x])
    at += s.bars * meter
    bar += s.bars
    return out
  })
  const END = at,
    LAST = bar
  const sceneOf = (b) => all.findLast((s) => s.bar <= b + 1e-9)
  // a bar number, with a part of a bar behind the point, as beats from the start
  const beat = (b) => {
    const s = sceneOf(b)
    return s.at + (b - s.bar) * s.meter
  }
  const when = tempo(all, END, drift),
    mine = Object.fromEntries(Object.entries(voices).map(([k, v]) => [k, { ...v, segs: [] }]))
  const add = (names, from, way, dyn, text, more = {}) => {
    for (const name of names.split(' ')) {
      const list = parse(text, (k) => sceneOf(from + k).meter),
        total = list.reduce((a, x) => a + x.beats, 0),
        [lo, hi] = RANGE[mine[name].id]
      for (const n of list)
        for (const k of n.keys)
          if (k < lo || k > hi) throw Error(`${id} ${name} bar ${from}: note ${k} is out of reach`)
      const start = beat(from)
      for (const s of mine[name].segs)
        if (start < s.at + s.total - 1e-6 && s.at < start + total - 1e-6)
          throw Error(`${id} ${name}: bar ${from} lies over ${s.from}`)
      if (start + total > END + 1e-6) throw Error(`${id} ${name} bar ${from}: runs over the end`)
      mine[name].segs.push({
        at: start,
        from,
        way,
        list,
        total,
        dyn: pts(dyn).map(([b, d]) => [beat(from + b), d]),
        ...more,
        ...(more.placeTo && { placeTo: pts(more.placeTo).map(([b, d]) => [beat(from + b), d]) }),
        ...(more.vibratoTo && {
          vibratoTo: pts(more.vibratoTo).map(([b, d]) => [beat(from + b), d]),
        }),
      })
    }
  }
  return {
    id,
    title,
    scenes: all,
    voices: mine,
    mix,
    loose,
    when,
    beat,
    add,
    END,
    LAST,
    get seconds() {
      return when(END) + tail
    },
  }
}
// How a bow is held for each colour.
export const tasto = { place: 0.19, mute: 0.15, vibrato: 0.36, press: 0.45, attack: 0.5, release: 0.9, soft: 1.45, late: 2 }
export const sing = { place: 0.36, mute: 0, vibrato: 0.6, press: 0.56, attack: 0.12, release: 0.35, slide: 0.35 }
export const pluck = { place: 0.35, mute: 0, vibrato: 0.35, press: 0.5, attack: 0.03, release: 1.2 }
export const bite = { place: 0.46, mute: 0, vibrato: 0.3, press: 0.52, attack: 0.05, release: 0.3 }
export const fly = { place: 0.4, mute: 0, vibrato: 0.15, press: 0.46, attack: 0.02, release: 0.5 }
export const glass = { place: 0.97, mute: 0, vibrato: 0.1, press: 0.4, attack: 0.3, release: 0.6, strokes: 11 }
export const run = { place: 0.42, mute: 0, vibrato: 0.35, press: 0.54, attack: 0.03, release: 0.25, slide: 0 }
export const shake = { place: 0.5, mute: 0, vibrato: 0.5, press: 0.52, attack: 0.03, release: 0.25, strokes: 12.5 }
export const heave = { ...bite, press: 0.32, release: 0.5, vibrato: 0.6, attack: 0.05 }
export const whistle = { place: 0.34, mute: 0, vibrato: 0.2, press: 0.5, attack: 0.12, release: 1.1, slide: 0, fingers: 'Harmonics' }
/** text said n times */
export const times = (n, text) => Array(n).fill(text).join(" ")
