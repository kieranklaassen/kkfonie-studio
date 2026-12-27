// The voices of a piece into one hall, one desk and one level: node mix.mjs <piece> <dir>
import path from 'node:path'
import { readWav, wav, R } from './player.mjs'
import { device } from './player.mjs'
import { LOW } from './piece.mjs'
const [, , id, dir] = process.argv,
  { default: P } = await import(`./${id}.mjs`),
  W = path.resolve(dir, '../../w'),
  db = (x) => 10 ** (x / 20),
  M = { walls: 1.2, hall: 1.7, decay: 2.2, desk: 0.5, ratio: 2.2, loud: -16, body: 0.6, top: 0, ...P.mix }
// level, place from left to right, how much of it goes to the hall
const USUAL = {
  v1: [-1.5, 0, -6],
  v2: [0, 0, -6],
  va: [1.5, 0, -5.5],
  vc: [2, 0, -6.5],
  cb: [3, 0, -9],
  q1: [-5, -0.42, -5.5],
  q2: [-5, -0.16, -5.5],
  qa: [-3.5, 0.18, -5.5],
  qc: [-4, 0.42, -6],
  sb: [-3, 0.25, -9.5],
}
const n = Math.floor(P.seconds * R),
  m = [new Float32Array(n), new Float32Array(n)],
  w = [new Float32Array(n), new Float32Array(n)]
const shelf = (c, f0, g) => {
  // a wide tilt from f0 up
  const a = 1 - Math.exp((-2 * Math.PI * f0) / R),
    k = db(g) - 1
  let l = 0
  for (let i = 0; i < c.length; i++) {
    l += (c[i] - l) * a
    c[i] += k * (c[i] - l)
  }
}
for (const [k, v] of Object.entries(P.voices)) {
  if (!v.segs.length) continue
  const [own, pan, send] = v.mix ?? USUAL[k] ?? USUAL[k.slice(0, 2)],
    g = own + (M.level?.[k] ?? 0) - (v.id === 'string-section' ? LOW : 0),
    p = readWav(`${dir}/${k}.wav`)
  if (v.top) for (const c of p) shelf(c, 2500, v.top)
  const l = db(g) * Math.cos(((1 + pan) * Math.PI) / 4) * 1.414,
    r = db(g) * Math.sin(((1 + pan) * Math.PI) / 4) * 1.414,
    s = db(send + (M.send ?? 0)),
    late = Math.round((v.id === 'string-section' ? 0.006 : 0.001) * R),
    a = Math.exp((-2 * Math.PI * 130) / R),
    turn = v.ride && line(v.ride)
  let hl = 0,
    hr = 0,
    own2 = 1
  for (let i = 0; i < n && i < p[0].length; i++) {
    if (turn && i % 64 === 0) own2 = db(turn(i / R))
    const x = p[0][i] * l * own2,
      y = p[1][i] * r * own2
    m[0][i] += x
    m[1][i] += y
    hl = x + (hl - x) * a
    hr = y + (hr - y) * a
    if (i + late < n) {
      w[0][i + late] += (x - hl) * s
      w[1][i + late] += (y - hr) * s
    }
  }
}
// "bar:dB bar:dB", straight from one to the next
function line(text) {
  const pts = text
    .trim()
    .split(/\s+/)
    .map((x) => x.split(':').map(Number))
    .map(([b, d]) => [P.when(P.beat(Math.min(b, P.LAST))), d])
  return (t) => {
    if (t <= pts[0][0]) return pts[0][1]
    for (let i = 1; i < pts.length; i++)
      if (t < pts[i][0]) {
        const [a, x] = pts[i - 1],
          [b, y] = pts[i]
        return x + ((y - x) * (t - a)) / (b - a)
      }
    return pts.at(-1)[1]
  }
}
const h = await device('fdn-reverb', W)
h.set('decay', M.decay)
if (M.decay > 2.4) h.set('size', 0.6)
// What the walls and the floor give back first, before the hall itself is heard.
const walls = [
  [13.7, 0.27, 21.3, 0.23, 31.9, 0.2, 41.3, 0.16, 55.7, 0.14, 73.1, 0.1],
  [16.1, 0.26, 24.7, 0.22, 29.3, 0.19, 46.1, 0.16, 59.9, 0.13, 78.5, 0.096],
]
const soft = Math.exp((-2 * Math.PI * 5500) / R)
for (const c of [0, 1]) {
  let y = 0
  const near = w[c],
    far = w[1 - c]
  for (let i = 0; i < n; i++) {
    let x = 0
    for (let k = 0; k < walls[c].length; k += 2) {
      const at = i - Math.round((walls[c][k] / 1000) * R)
      if (at >= 0) x += walls[c][k + 1] * (k % 4 ? far : near)[at]
    }
    y = x + (y - x) * soft
    m[c][i] += M.walls * y
  }
}
for (let t = 0; t < n; t += 128) {
  const c = Math.min(128, n - t)
  h.v(h.d.device_in_left(), c).set(w[0].subarray(t, t + c))
  h.v(h.d.device_in_right(), c).set(w[1].subarray(t, t + c))
  h.d.device_process(c)
  const a = h.v(h.d.device_out_left(), c),
    b = h.v(h.d.device_out_right(), c)
  for (let i = 0; i < c; i++) {
    m[0][t + i] += M.hall * a[i]
    m[1][t + i] += M.hall * b[i]
  }
}
const bell = (c, f0, q, g) => {
  const A = db(g / 2),
    O = (2 * Math.PI * f0) / R,
    al = Math.sin(O) / 2 / q,
    a0 = 1 + al / A,
    b = [(1 + al * A) / a0, (-2 * Math.cos(O)) / a0, (1 - al * A) / a0],
    a = [(-2 * Math.cos(O)) / a0, (1 - al / A) / a0]
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0
  for (let i = 0; i < n; i++) {
    const x = c[i],
      y = b[0] * x + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    c[i] = y
  }
}
for (const c of m) {
  bell(c, 230, 0.7, M.body)
  for (const [f, q, g] of M.bells ?? []) bell(c, f, q, g)
  if (M.top) shelf(c, 5000, M.top)
}
// the hand of whoever recorded it
if (M.ride) {
  const to = line(M.ride)
  let g = 1
  for (let i = 0; i < n; i++) {
    if (i % 64 === 0) g = db(to(i / R))
    m[0][i] *= g
    m[1][i] *= g
  }
}
const loudest = (c) => {
  let top = 0
  for (const one of c) for (const x of one) top = Math.max(top, Math.abs(x))
  return top
}
// Everybody through one desk: it takes hold of what is loud, slowly enough to let a bow begin.
const desk = await device('glue-desk', W)
for (const [key, v] of Object.entries({
  place: 'Sum',
  amount: M.desk,
  threshold: -34,
  ratio: M.ratio,
  attack: 28,
  release: 0.35,
  auto: 0.7,
}))
  desk.set(key, v)
const lift = 0.7 / loudest(m)
for (let t = 0; t < n; t += 128) {
  const c = Math.min(128, n - t),
    sides = [desk.d.device_in_left(), desk.d.device_in_right()]
  sides.forEach((p, k) => {
    const to = desk.v(p, c)
    for (let i = 0; i < c; i++) to[i] = m[k][t + i] * lift
  })
  desk.d.device_process(c)
  m[0].set(desk.v(desk.d.device_out_left(), c), t)
  m[1].set(desk.v(desk.d.device_out_right(), c), t)
}
/** how loud it is, as broadcasters count it (LUFS) */
function loud(c) {
  const biq = (x, b, a) => {
    const y = new Float32Array(x.length)
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0
    for (let i = 0; i < x.length; i++) {
      const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2
      x2 = x1
      x1 = x[i]
      y2 = y1
      y1 = v
      y[i] = v
    }
    return y
  }
  const k = c.map((x) =>
      biq(
        biq(x, [1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, 0.73248077421585]),
        [1, -2, 1],
        [-1.99004745483398, 0.99007225036621],
      ),
    ),
    hop = R / 10,
    e = []
  for (let t = 0; t + 4 * hop <= n; t += hop) {
    let s = 0
    for (const x of k) for (let i = t; i < t + 4 * hop; i++) s += x[i] * x[i]
    e.push(s / (4 * hop))
  }
  const L = (x) => -0.691 + 10 * Math.log10(x),
    mean = (l) => l.reduce((a, b) => a + b, 0) / l.length,
    a = e.filter((x) => L(x) > -70),
    over = L(mean(a)) - 10
  return L(mean(a.filter((x) => L(x) > over)))
}
// And the last peaks are held 3 ms ahead of time, so nothing is cut off.
const CEIL = 0.84,
  ahead = Math.round(0.003 * R),
  back = 1 - Math.exp(-1 / (0.15 * R))
let up = db(M.loud - loud(m)),
  out,
  held
for (let round = 0; round < 3; round++) {
  const need = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const x = Math.max(Math.abs(m[0][i]), Math.abs(m[1][i])) * up
    need[i] = x > CEIL ? CEIL / x : 1
  }
  for (let i = n - 2; i >= 0; i--) need[i] = Math.min(need[i], need[i + 1] + 1 / ahead)
  let hold = 1
  held = 1
  out = [new Float32Array(n), new Float32Array(n)]
  for (let i = 0; i < n; i++) {
    hold = need[i] < hold ? need[i] : hold + (need[i] - hold) * back
    held = Math.min(held, hold)
    out[0][i] = m[0][i] * up * hold
    out[1][i] = m[1][i] * up * hold
  }
  const got = loud(out)
  if (Math.abs(got - M.loud) < 0.1) break
  up *= db(M.loud - got)
}
// The last second goes to nothing by itself, or nearly so.
const end = Math.round(1.5 * R)
for (let i = n - end; i < n; i++) {
  const u = (n - i) / end
  out[0][i] *= u * u
  out[1][i] *= u * u
}
wav(`${dir}/${id}.wav`, out, 1)
console.log(id, P.title, `${P.seconds.toFixed(1)} s, ${loud(out).toFixed(1)} LUFS, limiter at most ${(20 * Math.log10(held)).toFixed(1)} dB`)
