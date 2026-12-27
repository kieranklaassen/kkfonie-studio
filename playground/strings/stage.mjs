// Players on a stage before a pair of microphones: each one is heard straight and again from the
// floor, the walls and the ceiling, from where a listener would hear it. A bowed instrument is
// known as wood by what comes back from round it; heard straight alone, it is a string with a
// microphone on it.
const R = 48000,
  C = 343,
  ROOM = [15.3, 11.7, 7.4],
  PAIR = [7.65, 3.4, 2.5],
  APART = 0.42,
  MOST = 3
/** where a player sits: `pan` from -1 to 1 seen from the pair, `far` metres away */
const seat = (pan, far) => {
  const a = pan * 0.95
  return [PAIR[0] + far * Math.sin(a), PAIR[1] + far * Math.cos(a), 1.15]
}
const one = (hz) => Math.exp((-2 * Math.PI * hz) / R)
/** every way from there to the pair: [order, seconds, gain left, gain right] */
function ways(pan, far) {
  const at = seat(pan, far),
    out = [],
    span = (n, s, w) => (n % 2 === 0 ? n * w + s : (n + 1) * w - s)
  for (let i = -MOST; i <= MOST; i++)
    for (let j = -MOST; j <= MOST; j++)
      for (let k = -MOST; k <= MOST; k++) {
        const order = Math.abs(i) + Math.abs(j) + Math.abs(k)
        if (order > MOST) continue
        const p = [span(i, at[0], ROOM[0]), span(j, at[1], ROOM[1]), span(k, at[2], ROOM[2])],
          dx = p[0] - PAIR[0],
          dy = p[1] - PAIR[1],
          dz = p[2] - PAIR[2],
          // no wall is a mirror: each gives back a little less or more than the last
          rough = 1 + 0.25 * Math.sin(i * 12.9 + j * 78.2 + k * 37.7)
        const side = [-1, 1].map((s) => {
          const x = dx - (s * APART) / 2,
            d = Math.hypot(x, dy, dz),
            // two cardioids that look 50 degrees out to either side
            face = (x * s * 0.77 + dy * 0.64) / d
          return [d / C, (far / d) * (0.5 + 0.5 * face) * (order ? 0.84 ** order * rough : 1)]
        })
        out.push([order, side])
      }
  return out
}
/**
 * Lays one player into `mix` (two channels). `walls` is how much of what comes back is heard,
 * `gain` the level of it all. What it gives back goes to the hall by the caller.
 */
export function stand([left, right], mix, { pan, far, walls = 1, gain = 1 }) {
  const n = left.length,
    all = ways(pan, far),
    first = Math.min(...all.find((w) => w[0] === 0)[1].map((s) => s[0])),
    level = gain / Math.max(...all.find((w) => w[0] === 0)[1].map((s) => s[1])),
    dull = []
  let last = new Float32Array(n)
  for (let i = 0; i < n; i++) last[i] = 0.5 * (left[i] + right[i])
  // what comes back from a floor of wood and a wall of plaster has less at either end
  const a = one(6500),
    b = one(110)
  for (let o = 1; o <= MOST; o++) {
    const x = new Float32Array(n)
    let y = 0,
      low = 0
    for (let i = 0; i < n; i++) {
      y = last[i] + (y - last[i]) * a
      low = y + (low - y) * b
      x[i] = y - 0.5 * low
    }
    dull.push((last = x))
  }
  for (const [order, sides] of all)
    sides.forEach(([t, g], c) => {
      const late = Math.round((t - first) * R),
        to = mix[c],
        from = order ? dull[order - 1] : c ? right : left,
        by = g * level * (order ? walls : 1)
      for (let i = late; i < n; i++) to[i] += by * from[i - late]
    })
}
