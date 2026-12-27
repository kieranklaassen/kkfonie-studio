// The nine stems into one hall and one level. node mix.mjs stems out.wav
import { readWav, wav, device, R } from './player.mjs'
import { scenes, LOW } from './score.mjs'
import { when } from './perform.mjs'
const [, , dir, out] = process.argv,
  db = (x) => 10 ** (x / 20)
// level, place from left to right, how much of it goes to the hall
const L = {
  v1: [-1.5, 0, -6],
  v2: [0, 0, -6],
  va: [1.5, 0, -5.5],
  vc: [2, 0, -6.5],
  cb: [3, 0, -9],
  sv: [-5, -0.22, -5],
  sa: [-3, 0.1, -5],
  sc: [-4, 0.2, -5.5],
  sb: [-3, 0.35, -9.5],
}
// the hand of whoever recorded it, on the quiet scenes
const ride = { A: 5, B: 4.5, C: 3.5, D: 6.5, E: 2.5, F: 4, G: 5, H: 5, I: 7 }
// and on scene G, which goes from one player to everybody
const within = [
  [292, 1.5],
  [299, 0.5],
  [304.5, -1.5],
]
let m, w
for (const [k, [own, pan, send]] of Object.entries(L)) {
  const g = own - (k[0] === 's' ? 0 : LOW)
  const p = readWav(`${dir}/${k}.wav`),
    n = p[0].length
  m ??= [new Float32Array(n), new Float32Array(n)]
  w ??= [new Float32Array(n), new Float32Array(n)]
  const l = db(g) * Math.cos(((1 + pan) * Math.PI) / 4) * 1.414,
    r = db(g) * Math.sin(((1 + pan) * Math.PI) / 4) * 1.414,
    s = db(send),
    late = Math.round((k[0] === 's' ? 0.001 : 0.006) * R)
  let hl = 0,
    hr = 0
  const a = Math.exp((-2 * Math.PI * 130) / R)
  for (let i = 0; i < n; i++) {
    const x = p[0][i] * l,
      y = p[1][i] * r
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
const n = m[0].length,
  h = await device('fdn-reverb', 'w')
// What the walls and the floor give back first, before the hall itself is heard. Without it
// the players stand in one place and the hall in another.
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
    m[c][i] += y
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
    m[0][t + i] += 1.1 * a[i]
    m[1][t + i] += 1.1 * b[i]
  }
}
// a little more body, wide and shallow
const bell = (c, f0, q, g) => {
  const A = db(g / 2),
    W = (2 * Math.PI * f0) / R,
    al = Math.sin(W) / 2 / q,
    a0 = 1 + al / A,
    b = [(1 + al * A) / a0, (-2 * Math.cos(W)) / a0, (1 - al * A) / a0],
    a = [(-2 * Math.cos(W)) / a0, (1 - al / A) / a0]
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
  bell(c, 230, 0.7, 0.6)
}
const at = [
  ...scenes.map((s) => [when(s.at) - 0.6, ride[s.name[0]]]),
  ...within.map(([beat, d]) => [when(beat) - 0.2, d]),
].sort((a, b) => a[0] - b[0])
let g = at[0][1],
  k = 0
const slow = 1 - Math.exp(-1 / (0.45 * R))
for (let i = 0; i < n; i++) {
  while (k < at.length - 1 && i / R >= at[k + 1][0]) k++
  g += (at[k][1] - g) * slow
  if (i % 16 === 0) w[0][0] = db(g)
  m[0][i] *= w[0][0]
  m[1][i] *= w[0][0]
}
let top = 0
for (const c of m) for (const x of c) top = Math.max(top, Math.abs(x))
wav(out, m, 0.89 / top)
console.log('gain', (20 * Math.log10(0.89 / top)).toFixed(1))
