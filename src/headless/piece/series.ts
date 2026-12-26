// How loud something is over time, in one number for every tenth of a
// second. The parts of a piece are heard once, where they are rendered. From
// here on their levels, their places in the mix and what the report says of
// them are sums over these numbers, so nothing is heard twice.

import {
  ABSOLUTE_GATE_LUFS,
  ASLEEP,
  GATING_HOP_SECONDS,
  kWeightingCoefficients,
  LOUDNESS_OFFSET_LU,
  RELATIVE_GATE_LU,
} from '../../core/analysis/loudness'
import { type PlanarAudio } from '../../core/render/encode'

/** Seconds from one number to the next. */
export const HOP_SEC = GATING_HOP_SECONDS
/** Loudness is heard over this many of them: 400 ms. */
const WINDOW = 4
/** And the lift of a piece over this many: two seconds. */
const LONG_WINDOW = 20
/** What has this little of the power of the loudest is not heard beside it: 30 dB under it. */
const HARDLY_HEARD = 0.001

export const gainOf = (db: number): number => 10 ** (db / 20)
/** A gain in dB: -Infinity for none. */
export const dbOf = (gain: number): number => 20 * Math.log10(gain)

/** How strong a sound is in each tenth of a second, as the ear weighs it. */
export interface Heard {
  /** Its mean square, both channels together. */
  readonly power: Float32Array
  /** The mean of one channel times the other: how much of it they have in common. */
  readonly common: Float32Array
}

/** Hears a sound in two channels. */
export function hear({ channels, sampleRate }: PlanarAudio): Heard {
  const hop = Math.round(HOP_SEC * sampleRate)
  const { length } = channels[0]
  const power = new Float32Array(Math.ceil(length / hop))
  const common = new Float32Array(power.length)
  const { shelf, highpass } = kWeightingCoefficients(sampleRate)
  const { b0, b1, b2, a1, a2 } = shelf
  const { b0: c0, b1: c1, b2: c2, a1: d1, a2: d2 } = highpass
  const [left, right] = channels
  let [ls1, ls2, lh1, lh2] = [0, 0, 0, 0]
  let [rs1, rs2, rh1, rh2] = [0, 0, 0, 0]
  for (let n = 0; n < power.length; n += 1) {
    const end = Math.min(length, (n + 1) * hop)
    let sum = 0
    let both = 0
    for (let i = n * hop; i < end; i += 1) {
      // The two filters of each channel, as `Biquad` computes them.
      const x = left[i]
      const sl = b0 * x + ls1
      ls1 = b1 * x - a1 * sl + ls2
      ls2 = b2 * x - a2 * sl
      const l = c0 * sl + lh1
      lh1 = c1 * sl - d1 * l + lh2
      lh2 = c2 * sl - d2 * l
      const y = right[i]
      const sr = b0 * y + rs1
      rs1 = b1 * y - a1 * sr + rs2
      rs2 = b2 * y - a2 * sr
      const r = c0 * sr + rh1
      rh1 = c1 * sr - d1 * r + rh2
      rh2 = c2 * sr - d2 * r
      sum += l * l + r * r
      both += l * r
    }
    // The last may be a shorter one, with silence after it.
    power[n] = sum / hop
    common[n] = both / hop

    // Into silence the filters ring down to numbers so small that the machine takes many times as long to add
    // them. Each state is looked at once a hop and laid to rest once it is under `ASLEEP`, so up to about a hop
    // can still run on them. In `common` this can change the sign of a zero, and beside a sample that is infinite
    // it can give NaN or the other infinity for an infinity.
    if (-ASLEEP < ls1 && ls1 < ASLEEP) ls1 = 0
    if (-ASLEEP < ls2 && ls2 < ASLEEP) ls2 = 0
    if (-ASLEEP < lh1 && lh1 < ASLEEP) lh1 = 0
    if (-ASLEEP < lh2 && lh2 < ASLEEP) lh2 = 0
    if (-ASLEEP < rs1 && rs1 < ASLEEP) rs1 = 0
    if (-ASLEEP < rs2 && rs2 < ASLEEP) rs2 = 0
    if (-ASLEEP < rh1 && rh1 < ASLEEP) rh1 = 0
    if (-ASLEEP < rh2 && rh2 < ASLEEP) rh2 = 0
  }
  return { power, common }
}

/**
 * The power of a sound once it is panned. A strip hands what is taken from
 * one side to the other, where what they have in common adds up.
 */
export const pannedPower = (power: number, common: number, pan: number): number =>
  Math.max(0, power + 2 * common * Math.sin((Math.abs(pan) * Math.PI) / 2))

/**
 * The highest sample of a sound in two channels once it is panned. At a side
 * what both of them have comes out of one.
 */
export function pannedPeak({ channels: [left, right] }: PlanarAudio, pan: number): number {
  const turned = (Math.abs(pan) * Math.PI) / 2
  const [stays, goes] = [Math.cos(turned), Math.sin(turned)]
  const [from, to] = pan < 0 ? [right, left] : [left, right]
  let peak = 0
  for (let n = 0, count = to.length; n < count; n += 1) {
    peak = Math.max(peak, Math.abs(from[n] * stays), Math.abs(to[n] + from[n] * goes))
  }
  return peak
}

const loudnessFrom = (meanSquare: number): number =>
  LOUDNESS_OFFSET_LU + 10 * Math.log10(meanSquare)
const meanSquareAt = (lufs: number): number => 10 ** ((lufs - LOUDNESS_OFFSET_LU) / 10)

/**
 * The loudness of such a row in LUFS, with its quiet stretches left out as
 * BS.1770 leaves them out, so a sound that comes once a minute is as loud as
 * it is when it comes. -Infinity where nothing is heard.
 */
export function loudnessOf(power: ArrayLike<number>, from = 0, to = power.length): number {
  const count = Math.max(0, to - from)
  const width = Math.min(WINDOW, count)
  const windows = new Float64Array(count === 0 ? 0 : count - width + 1)
  for (let n = 0; n < windows.length; n += 1) {
    let sum = 0
    for (let i = 0; i < width; i += 1) sum += power[from + n + i]
    windows[n] = sum / width
  }
  const meanOver = (gate: number): number => {
    let sum = 0
    let heard = 0
    for (const each of windows) {
      if (each <= gate) continue
      sum += each
      heard += 1
    }
    return heard === 0 ? 0 : sum / heard
  }
  const ungated = meanOver(meanSquareAt(ABSOLUTE_GATE_LUFS))
  if (ungated === 0) return -Infinity
  const relative = meanSquareAt(loudnessFrom(ungated) + RELATIVE_GATE_LU)
  return loudnessFrom(meanOver(Math.max(relative, meanSquareAt(ABSOLUTE_GATE_LUFS))))
}

/**
 * The same of what is heard by itself, turned up. What was recorded so softly
 * that loudness counts all of it as silence has one too. -Infinity where nothing
 * is in it.
 */
export function ownLoudness(power: Float32Array | Float64Array): number {
  const loudness = loudnessOf(power)
  let most = 0
  for (const each of power) most = Math.max(most, each)
  if (Number.isFinite(loudness) || most === 0) return loudness
  return loudnessOf(Float64Array.from(power, (each) => each / most)) + 10 * Math.log10(most)
}

/**
 * How far the loudest two seconds of such a row stand over the softer half of
 * what is heard in it, in dB: what a big section lifts by. 0 when nothing is
 * heard, and in a row that is not longer than that.
 */
export function liftOf(power: ArrayLike<number>): number {
  const width = Math.min(LONG_WINDOW, power.length)
  const windows = new Float64Array(power.length - width + 1)
  for (let n = 0; n < windows.length; n += 1) {
    for (let i = 0; i < width; i += 1) windows[n] += power[n + i]
  }
  windows.sort()
  const loudest = windows[windows.length - 1]
  if (loudest === 0) return 0
  const heard = windows.filter((each) => each > loudest * HARDLY_HEARD)
  const softer = heard.subarray(0, Math.ceil(heard.length / 2))
  return softer.reduce((sum, each) => sum + 10 * Math.log10(loudest / each), 0) / softer.length
}

/** Adds `power`, which begins at `atSec`, to a row of a whole piece. One that goes round takes what is past its end at its start. */
export function addTo(
  row: Float64Array,
  power: ArrayLike<number>,
  atSec: number,
  gain: number,
  round: boolean,
): void {
  const start = Math.round(atSec / HOP_SEC)
  for (let n = 0; n < power.length; n += 1) {
    const at = round ? (start + n) % row.length : start + n
    if (at >= row.length) return
    row[at] += power[n] * gain * gain
  }
}
