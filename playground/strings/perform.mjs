import { parse, tempo, curve, clamp, rng } from './player.mjs'
import { scenes, voices, END, lead } from './piece.mjs'
const beats = tempo(scenes)
// One player alone, `free`, holds the note a figure stands on and makes the time good before the
// next one: more at a bar, most where four bars begin. `free` is that in seconds, `figure` its beats.
export const when = (x) => {
    const scene = scenes.findLast((c) => c.at <= x + 1e-6)
    if (!scene?.free) return beats(x)
    const long = scene.figure ?? 2,
      at = (x - scene.at) / long,
      n = Math.floor(at + 1e-6),
      u = Math.max(at - n, 0),
      bars = (n * long) / (scene.bar ?? 4),
      much =
        (Number.isInteger(bars) ? (bars % 4 === 0 ? 1.5 : 1.1) : 0.6) + 0.35 * Math.sin(n * 2.4)
    return beats(x) + scene.free * much * Math.min(u * 8, 1) * (1 - u) ** 0.8
  },
  SECONDS = beats(END) + 2
// names of the ways in the devices
const WAYS = {
  section: {
    long: 'Long and joined',
    each: 'A bow for each',
    short: 'Short bows',
    reads: 'Reads the line',
    throw: 'Thrown bows',
    tremble: 'Tremolo',
    pluck: 'Plucked',
  },
  solo: {
    long: 'Long bow',
    each: 'Long bow',
    short: 'Short strokes',
    reads: 'Reads the line',
    throw: 'Thrown bow',
    tremble: 'Tremolo',
    pluck: 'Plucked',
  },
}
const smooth = (x) => ((x = clamp(x, 0, 1)), x * x * (3 - 2 * x))
// Where a line leans and where it lets go, from -1 to 1: from one breath to the next it goes to
// its highest and longest note, leaves it more slowly than it came, and its last note dies away.
function phrased(list, at) {
  const points = []
  let b = at,
    open = null
  for (const n of list) {
    const a = b
    b += n.beats
    if (!n.keys.length) continue
    open ??= { a, best: -1, top: a }
    const weight = n.keys.at(-1) / 3 + 2.2 * Math.min(n.beats, 3) + (a - open.a) * 0.15
    if (weight > open.best) ((open.best = weight), (open.top = a + 0.35 * n.beats))
    if (!n.marks.includes(',') && n !== list.at(-1)) continue
    const z = b,
      last = Math.min(n.beats * 0.6, 1.2)
    points.push([open.a, -0.55], [Math.max(open.top, open.a + 0.3), 0.8])
    if (z - last > open.top + 0.4) points.push([z - last, 0])
    points.push([Math.max(z - 0.05, open.top + 0.6), -1])
    open = null
  }
  points.sort((p, q) => p[0] - q[0])
  return points.length > 1 ? curve(points) : () => 0
}
// How much of the chance in a player's timing and touch is left where the bow plays. A trained
// player strays little by accident: what is heard of one is meant. The left hand has its own.
const CHANCE = { timing: 0.35, touch: 0.4 }
export function perform(name, choicesOf) {
  const v = voices[name],
    solo = v.id !== 'string-section',
    kind = solo ? 'solo' : 'section',
    r = rng(name.charCodeAt(0) * 131 + name.charCodeAt(1)),
    notes = [],
    steps = [],
    K = {}
  const key = solo
    ? { dyn: 'swell', way: 'stroke', strokes: 'strokeRate' }
    : { dyn: 'swell', way: 'way', strokes: 'strokes' }
  // The hand begins to roll sooner than the devices do by themselves.
  if (solo) steps.push([0, 'vibratoDelay', 0.2])
  for (const [k, x] of Object.entries(v.set)) steps.push([0, k, x])
  let off = 0
  const put = (k, t, x) => (K[k] ??= []).push([t, x])
  for (const s of [...v.segs].sort((a, b) => a.at - b.at)) {
    // No two voices swell as one: each comes to its top a little sooner or later than written, and breathes by itself.
    const list = parse(s.text),
      scene = scenes.findLast((c) => c.at <= s.at + 1e-6),
      line = s.way === 'long' || s.way === 'reads' ? phrased(list, s.at) : () => 0,
      heard = curve(s.dyn),
      soft = scene.soft ?? 1,
      ph = [r.u() * 6.3, r.u() * 6.3, r.u() * 6.3],
      slow = s.way === 'long' || s.way === 'reads' || s.way === 'tremble' ? 1 : 0.4,
      timing = s.way === 'pluck' ? 1 : CHANCE.timing,
      touch = s.way === 'pluck' ? 1 : CHANCE.touch
    const dyn = (x) => {
      const own =
          touch * slow * (0.6 * Math.sin(x * 0.55 + ph[0]) + 0.4 * Math.sin(x * 1.31 + ph[1])),
        v = heard(clamp(x + 0.25 * own, s.dyn[0][0], s.dyn.at(-1)[0])) * (1 + 0.17 * line(x))
      return clamp(
        (v < 0.6 ? v * (soft + ((1 - soft) * v) / 0.6) : v) *
          (1 + 0.05 * touch * slow * Math.sin(x * 0.83 + ph[2])),
        0.02,
        1,
      )
    }
    let b = s.at,
      before = [],
      way = WAYS[kind][s.way]
    if (!choicesOf(v.id, key.way).includes(way)) way = WAYS[kind].short
    const total = list.reduce((a, x) => a + x.beats, 0),
      first = list.findIndex((x) => x.keys.length),
      t0 = when(s.at + list.slice(0, first).reduce((a, x) => a + x.beats, 0)) - 0.05
    steps.push([t0, key.way, way])
    if (!solo) steps.push([t0, 'fingers', s.fingers ?? 'Pressed'])
    // A section that is well rehearsed joins its notes together. Its short strokes stay a little
    // apart, or they come down as one blow.
    if (!solo && v.set.apart === undefined)
      steps.push([t0, 'apart', s.way === 'long' || s.way === 'reads' ? 0.35 : 0.5])
    if (solo) steps.push([t0, 'leftHand', s.fingers ?? (s.way === 'each' ? 'Fresh bow' : 'Sings')])
    for (const k of ['attack', 'release', 'mute', 'slide'])
      steps.push([t0, k, s[k] ?? (k === 'slide' ? 0.2 : k === 'mute' ? 0 : 0.1)])
    if (s.strokes) steps.push([t0, key.strokes, s.strokes])
    const place = s.placeTo
        ? curve(s.placeTo)
        : (x) =>
            clamp(s.place + (s.place > 0.1 && s.place < 0.8 ? 0.22 * (dyn(x) - 0.5) : 0), 0, 1),
      vib = s.vibratoTo ? curve(s.vibratoTo) : (x) => clamp(s.vibrato * (0.3 + 1.0 * dyn(x)), 0, 1),
      press = (x) => clamp(s.press + 0.2 * (dyn(x) - 0.5), 0, 1)
    for (let x = s.at; x <= s.at + total; x += 0.25) {
      const t = Math.max(when(x) - 0.03, t0)
      put('place', t, place(x))
      put('vibrato', t, vib(x))
      put('press', t, press(x))
      if (!solo) put('swell', t, clamp(dyn(x) * 0.95, 0.03, 1))
    }
    // how many quick notes lie in each stroke of the bow, round and round
    const bows = new Set()
    if (s.bows) {
      let left = s.bows[0],
        k = 0
      list.forEach((n, i) => {
        if (n.beats > 0.3 || !n.keys.length) return
        if (--left > 0) return
        bows.add(i)
        left = s.bows[++k % s.bows.length]
      })
    }
    list.forEach((n, i) => {
      const a = b,
        z = b + n.beats
      b = z
      if (!n.keys.length) return
      const next = list[i + 1],
        len = when(z) - when(a),
        long = s.way === 'long' || s.way === 'tremble',
        M = n.marks,
        quick = clamp(len / 0.35, 0.3, 1)
      off =
        0.3 * off +
        timing *
          (solo ? (len < 0.2 ? 0.0025 : 0.0125) : 0.009) *
          clamp(r.g(), -2.2, 2.2) *
          (0.6 + 0.4 * quick)
      // the first of four is leant on and a little long, a high note a little stronger, the last of a line lighter
      const beat = a - scenes.findLast((c) => c.at <= a + 1e-6).at,
        on = Math.abs(beat - Math.round(beat)) < 0.01,
        strong = on ? (Math.round(beat) % (scene.bar ?? 4) === 0 ? 1 : 0.4) : 0
      const t = when(a) + (lead[name] ?? 0) + off + (len < 0.2 ? (on ? 0 : 0.003) : 0)
      const late = long && len > 0.9 ? timing * 0.03 * Math.abs(r.g()) * (scene.loose ? 2 : 1) : 0
      // Where a line is to have no holes a group breathes by turns, and one player only quickly.
      const more =
          scene.unbroken &&
          (next ? next.keys.length : v.segs.some((x) => Math.abs(x.at - z) < 1e-6)),
        over = more && long && !solo && (M.includes(',') || !next)
      const same = next?.keys.length === 1 && n.keys.length === 1 && next.keys[0] === n.keys[0]
      let end = when(a + n.sounds)
      if (long)
        end +=
          M.includes(',') && !over
            ? -0.05 - 0.1 * Math.min(0.4, len)
            : bows.has(i)
              ? -0.012
              : next && next.keys.length && !same
                ? 0.05
                : same
                  ? -0.03
                  : -0.02
      else if (s.way === 'pluck') end += 0
      else end = when(a) + Math.min(len * 0.6, M.includes("'") ? 0.11 : 0.18)
      if (s.way === 'each') end = when(a + n.sounds) - 0.03
      // As it is written down, and what the bow does is left to the player.
      if (s.way === 'reads') end = when(a + n.sounds)
      if (over) end = when(z) + (same ? -0.03 : 0.05)
      if (more && solo && (M.includes(',') || !next)) end = Math.max(end, when(z) - 0.16)
      // Read ahead: a quick note that has a bow to itself is a short stroke, and those that share one are slurred.
      if (solo && s.bows && s.way === 'long') {
        const begins = !list[i - 1]?.keys.length || bows.has(i - 1),
          alone = begins && bows.has(i) && len < 0.25
        if (alone) end = when(a) + 0.62 * len
        steps.push([t - 0.004, key.way, alone ? WAYS[kind].throw : way])
      }
      const prev = list[i - 1]?.keys[0],
        leap = prev && n.keys[0] ? clamp((n.keys.at(-1) - prev) / 12, -0.6, 0.8) : 0
      // a note in the middle of a bow is not struck: the arm goes on under it
      const inside =
          s.way === 'long' &&
          list[i - 1]?.keys.length &&
          (!list[i - 1].marks.includes(',') || (scene.unbroken && !solo)) &&
          !bows.has(i - 1),
        lean = inside ? 0.4 : 1
      const d = dyn(a),
        acc =
          0.06 * strong * lean +
          0.05 * leap * lean +
          (M.includes('>')
            ? s.way === 'reads'
              ? 0.08
              : solo && s.way === 'long'
                ? 0.3
                : 0.17
            : 0) +
          0.03 * touch * r.g() * lean -
          (!on && len < 0.3 ? 0.05 + (Math.abs(beat % 0.5) < 0.01 ? 0 : 0.03) : 0) * lean -
          (M.includes(',') && n.beats < 1 ? 0.06 : 0)
      n.keys.forEach((m, j) => {
        const o = {
          t: t + late + j * (s.way === 'pluck' && n.keys.length > 1 ? 0.018 : 0.002),
          end: Math.max(end, t + 0.05),
          m,
          gain: solo
            ? clamp(0.12 + 0.82 * d + 0.7 * acc, 0.05, 1)
            : clamp(
                0.66 + acc * 1.3 + (s.way === 'pluck' ? 0.35 * (d - 0.4) : 0),
                0.2,
                s.way === 'pluck' ? 0.9 : 1,
              ),
        }
        if (inside && list[i - 1].keys[0] !== n.keys[0]) o.joins = before
        if (bows.has(i) && len < 0.25) o.turns = true
        if (s.way === 'reads' && next?.keys.length && !M.includes(',')) o.turns = 0.002
        if (solo && (s.way === 'long' || s.way === 'reads') && len > 0.3) {
          // one line of touch: the phrase, and in it each note leans and lets go a little
          // A note that comes out of another one has its sound already, and hands it on.
          const amp = (0.825 + 0.75 * touch * (r.u() - 0.5)) * clamp(1.5 * len - 0.25, 0, 1),
            // under one line the arm hardly lets go between two notes
            line = s.way === 'reads' && list[i - 1]?.keys.length,
            from = inside || line ? 0.85 : 0,
            to = next?.keys.length && !M.includes(',') ? 0.8 : more ? 0.45 : 0.1,
            top = 0.475 + 0.35 * touch * (r.u() - 0.5),
            t1 = o.t,
            L = len,
            // the last of a breath is not cut off, it is let go of
            dies = to > 0.2 ? 0 : 0.5 * clamp(2 * len - 0.6, 0, 1)
          o.press = (tt) => {
            const u = clamp((tt - t1) / L, 0, 1),
              x = a + (z - a) * u
            const arch =
              u < top
                ? from + (1 - from) * Math.sin((0.5 * Math.PI * u) / top)
                : to + (1 - to) * Math.cos((0.5 * Math.PI * (u - top)) / (1 - top))
            return clamp(
              (dyn(x) * (0.94 + 0.42 * amp * (arch - 0.78)) + 0.6 * acc * (1 - 0.6 * u) + 0.02) *
                (1 - dies * smooth((u - 0.5) * 2)),
              0.02,
              1,
            )
          }
        }
        notes.push(o)
      })
      before = notes.slice(-n.keys.length)
    })
    if (Math.abs(total - (s.len ?? total)) > 1e-6) throw Error('length')
    s.total = total
  }
  // Where the bow changes in a quick line the last note is let go of before the next begins, however early that comes.
  notes.forEach((o, i) => {
    const next = notes[i + 1]
    if (o.turns && next)
      o.end = Math.max(o.t + 0.04, Math.min(o.end, next.t - (o.turns === true ? 0.008 : o.turns)))
  })
  // A joined note is there before the last one is let go of, however late it comes.
  for (const o of notes) if (o.joins) for (const p of o.joins) p.end = Math.max(p.end, o.t + 0.05)
  const knobs = Object.entries(K).map(([k, pts]) => {
    let i = 0
    pts.sort((a, b) => a[0] - b[0])
    return {
      key: k,
      f: (t) => {
        while (i < pts.length - 2 && t >= pts[i + 1][0]) i++
        const [a, x] = pts[i],
          [b, y] = pts[i + 1]
        return b - a > 1 ? (t < b ? x : y) : x + (y - x) * clamp((t - a) / (b - a || 1), 0, 1)
      },
    }
  })
  return { id: v.id, notes, knobs, steps }
}
