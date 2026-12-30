# Measuring

`@kieranklaassen/kkfonie-studio/analysis` measures a stretch of sound: how loud
it is, how high it peaks, how its level spreads from low to high, and how left and
right relate. It works on plain arrays, a chunk at a time, with no Web Audio and
no DOM. A worker can read a file in slices and measure it without holding all of
it.

Every figure is a number or null, so a result is valid JSON as it stands.

Nothing in `.`, `./dsp` or `./testing` reaches this entry, and it imports no
package.

## Using it

```ts
// In a worker, or anywhere else: a stretch as it is read.
import { Measurer } from '@kieranklaassen/kkfonie-studio/analysis'

const measurer = new Measurer(sampleRate, 2) // one or two channels
for await (const [left, right] of slicesOfTheFile) {
  measurer.push([left, right]) // a Float32Array a channel, all of one length
}
const measurement = measurer.finish() // once: a measurer is read once
postMessage(measurement) // plain numbers and nulls
```

```ts
// A whole buffer in hand.
import { measure } from '@kieranklaassen/kkfonie-studio/analysis'

const measurement = measure([left, right], sampleRate)
```

Push the sound in order, in chunks of any size. The result does not depend on
how you cut it: whole, 1,000 frames at a time or 16,384 at a time give the same
result to the last bit.

The entry exports `Measurer`, `measure` and the types `Measurement`,
`BandLevels` and `ShortTermSeries`.

`new Measurer(sampleRate, channels)` throws a `RangeError` for a channel count
other than one or two. `push` throws a `RangeError` for a chunk with another
channel count or with channels of unequal length. `push` and `finish` throw once
the measurer has been read.

A run holds its thread for as long as it takes, about 70 times faster than the
sound plays (ten minutes of stereo at 44.1 kHz took about 8 s in Node). Run it in
a worker.

## What comes back

A `Measurement`:

| Field              | Unit            | What it is                                                                                     | Null when                                                   |
| ------------------ | --------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `version`          |                 | The version of the measuring, 1. It changes when a figure's meaning or method does             | never                                                       |
| `sampleRate`       | Hz              | As given                                                                                       | never                                                       |
| `channels`         |                 | 1 or 2                                                                                         | never                                                       |
| `frames`           | frames          | How many were pushed                                                                           | never                                                       |
| `seconds`          | s               | `frames / sampleRate`                                                                          | never                                                       |
| `silent`           | true or false   | True when no sample is other than zero                                                         | never                                                       |
| `integratedLufs`   | LUFS            | Gated loudness of the whole stretch                                                            | under 400 ms, or no 400 ms of it is over -70 LUFS           |
| `maxMomentaryLufs` | LUFS            | The highest loudness of any 400 ms                                                             | under 400 ms, or silent                                     |
| `maxShortTermLufs` | LUFS            | The highest loudness of any three seconds                                                      | under three seconds, or silent                              |
| `shortTerm`        |                 | Short-term loudness over time, below                                                           | never. Its `lufs` is empty under three seconds              |
| `loudnessRangeLu`  | LU              | Loudness range                                                                                 | under three seconds, or no three seconds are over -70 LUFS  |
| `truePeakDbtp`     | dBTP            | The highest peak between samples, over every channel                                           | silent                                                      |
| `samplePeakDbfs`   | dBFS            | The largest sample, over every channel                                                         | silent                                                      |
| `rmsDbfs`          | dBFS            | The mean level: the mean square over every channel and frame                                   | silent                                                      |
| `crestDb`          | dB              | Crest factor: `samplePeakDbfs - rmsDbfs`                                                       | silent                                                      |
| `bands`            |                 | Seven `BandLevels`, lowest first, below                                                        | never                                                       |
| `widthDb`          | dB              | The side's level over the mid's, over the whole stretch                                        | one channel, or no side (left the same as right), or no mid |
| `correlation`      | -1 to 1         | The sum of left times right, over the root of the product of the two channels' sums of squares | one channel, or either channel silent                       |
| `dcOffset`         | 1 is full scale | The mean sample value of each channel, one entry a channel                                     | an entry is null when the stretch has no frames             |

`shortTerm` is a `ShortTermSeries`:

| Field          | What it is                                                                                                                                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `startSeconds` | 3: where the first point's three seconds end                                                                                                                                                                                                      |
| `hopSeconds`   | The time from one point to the next: 1, or `seconds / 120` when that is longer                                                                                                                                                                    |
| `lufs`         | At most 120 points. Point `n` is the loudness, in LUFS, of the three seconds that end at `startSeconds + n * hopSeconds`. A point is null where those three seconds hold no sound at all, at the head of the stretch or after its sound has ended |

Each of `bands` is a `BandLevels`:

| Field       | Unit | What it is                                           | Null when                                                    |
| ----------- | ---- | ---------------------------------------------------- | ------------------------------------------------------------ |
| `fromHz`    | Hz   | The band's lower edge, which is in the band          | never                                                        |
| `toHz`      | Hz   | The band's upper edge, which is not                  | never                                                        |
| `levelDbfs` | dBFS | The level in the band, as the mean over the channels | nothing is in the band, or it lies over half the sample rate |
| `midDbfs`   | dBFS | The level in the band of (left + right) / 2          | one channel, or the stretch has no mid there                 |
| `sideDbfs`  | dBFS | The level in the band of (left - right) / 2          | one channel, or the stretch has no side there                |

The bands run from 20 to 60 Hz, 60 to 250, 250 to 500, 500 to 2,000, 2,000 to
4,000, 4,000 to 10,000 and 10,000 to 20,000.

A level in dBFS here is ten times the logarithm of a mean square, so a sine that
reaches full scale reads -3.01, not 0. `rmsDbfs` and the bands use the same
scale: the seven `levelDbfs` added as powers give `rmsDbfs`, less what lies under
20 Hz and over 20 kHz. In each band `midDbfs` and `sideDbfs` added as powers give
`levelDbfs`.

## How each figure is taken

- **Loudness** follows ITU-R BS.1770-4: K weighting, 400 ms blocks every 100 ms,
  an absolute gate at -70 LUFS and a relative gate 10 LU under. The highest
  momentary and short-term values are read every 100 ms. Sound after the last
  whole 100 ms step is in no loudness figure.
- **One channel** is measured as one channel, so a mono sine reads 3.01 LU under
  the same sine in both channels. A mono file played at full level from two
  speakers is 3.01 LU louder than this figure.
- **The short-term series** takes the 100 ms reading nearest each point, so a
  point is at most 50 ms off. Just after a sound ends a point can read far under
  any sound, because the weighting still rings, and then the points are null.
- **Loudness range** follows EBU Tech 3342: short-term readings every 100 ms from
  three seconds in, gated at -70 LUFS and at 20 LU under the mean, then the value
  at 95% less the value at 10%.
- **True peak** uses four-times oversampling, as in BS.1770-4. **Sample peak** is
  the largest sample.
- **Bands** come from a half-sine windowed FFT with half overlap. A frame is the
  smallest power of two that holds a quarter of a second: 16,384 frames at 44,100
  and 48,000 Hz, so bins are 2.7 or 2.9 Hz apart. Mid and side come from one
  transform, so left equal to right gives a null side, not a tiny number.
- **Width** is 0 dB for two channels with nothing in common, and falls as they
  come to agree.
- **Silent** means every sample is zero. Low noise is not silent: its integrated
  loudness and range are null if it never reaches -70 LUFS, and its peaks and
  bands show how low it is.

## Limits

- The loudness figures are tested against signals whose answers follow from the
  BS.1770-4 and EBU Tech 3341 and 3342 definitions, not against those documents'
  own test files or another meter.
- It has run in Node only, not in a browser or a worker, and only on made-up
  signals at 8,000, 16,000, 44,100 and 48,000 Hz, up to ten minutes long.
- More than two channels are refused. There are no surround channel weights.
