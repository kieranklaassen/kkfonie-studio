# Time: seconds first, one clock, one scheduler

Everything in the engine is placed in seconds: clip positions, fades, lane
breakpoints, loop lengths and score fields. Bars and beats are a view on top.
A `TempoMap` adds them for the grid, quantised launches and warping, and you
can leave it out.

## The transport

`Transport` keeps one anchor, `contextTime ↔ positionSec`, set when it starts,
seeks or comes round a loop. The position is worked out from the audio clock
when you ask for it, so it never drifts.

```ts
const t = engine.transport
t.start() // play from the current position
t.position() // { positionSec, iteration, finished }
t.pause() // keeps the position
t.seek(42)
t.setLoop({ enabled: true, lengthSec: 32 })
t.stop({ fadeSec: 0.75 }) // fades what sounds, then goes back to 0
t.setRate(0.98) // the timeline runs 2% slow against the clock
t.onChange(({ reason, state, position, fadeSec }) => {})
```

`reason` is `start`, `pause`, `stop`, `seek`, `loop`, `end` or `rate`. With
the loop off and a `lengthSec` set, the transport pauses at the end (reason
`end`, `position().finished` is true). With no length it runs on.

`iteration` names one pass of the loop and is never reused, so a start is
known for ever by `clipId:iteration:startSec`. To count passes, use these:

| Call                     | What it gives                                                  |
| ------------------------ | -------------------------------------------------------------- |
| `t.elapsed()`            | Timeline seconds run since the origin, every pass counted      |
| `t.seekElapsed(sec)`     | Go to a point on that run                                      |
| `t.contextTimeAtElapsed` | The audio clock time of a point on the run                     |
| `t.pass()`               | The counted pass: 0 the first time, one more each time round   |
| `t.passOf(iteration)`    | The counted pass of an `iteration`                             |
| `t.setPass(n)`           | Go to pass `n`, at the same place in the loop                  |
| `t.nudge(deltaSec)`      | Move the anchor a fraction of a millisecond, to follow a clock |
| `t.rescale(ratio, len?)` | Stretch the timeline for a tempo change                        |

A pause and a seek keep the count and `elapsed()`. `stop()` puts both back
to 0.

## Loops of their own length

An audio track can loop at its own length, on the same timeline. Tracks of
different lengths start together and drift apart, like tape loops.

```ts
const a = engine.addAudioTrack('a', { loopLengthSec: 21 })
const b = engine.addAudioTrack('b', { loopLengthSec: 25 })
b.loopLengthSec = 29 // takes effect at once, while playing
b.loopLengthSec = null // back on the transport's loop
```

The track repeats its clips every `loopLengthSec` of `elapsed()`, whether or
not the transport loops. Its loop is a `Cycle`; `track.timebase.passOf()`
counts its own passes. In a score you set it with the `track.loop`
operation. Stretch tracks and element tracks follow the transport's loop.

## Rate

`transport.rate` is how many timeline seconds pass per second of audio clock.
It is 1 by default. `setRate` changes it while playing, like a hand on a tape
reel, without a jump.

- Audio tracks play linear clips at the rate, as tape does: higher and
  shorter, or lower and longer. `track.setRate(rate, at)` does the same for a
  track you play by hand.
- Lanes are written at the clock times the rate gives.
- Equal-power clips, stretch and element tracks, instruments and live input
  play at the clock's speed.
- The rate is not part of the score. `renderOffline` renders at the rate the
  engine's transport has.

## The scheduler

One `Scheduler` runs on a timer every `tickMs` (default 40; it never uses
`requestAnimationFrame`, so background tabs keep playing). Each tick it asks
every track for the clips that start in the next `lookaheadSec` (default
0.2 s per track) and hands each to the audio graph once. `preloadSec` on a
track sets how far ahead decoding starts.

What you can count on:

- After a stalled timer, the next tick schedules everything due at its true
  time. Nothing is skipped or played twice.
- A clip that should already be sounding starts partway in. This holds for
  pressing Play or seeking into a clip on audio and stretch tracks. It eases
  in over 5 ms. Equal-power clips wait for their next start.
- A linear clip with no fade of its own gets a 5 ms fade where it would
  otherwise click. Stop, pause and seek fade what sounds over 5 ms.
- On a real device the transport starts a little ahead of the clock
  (`startLeadSec(ctx)`, 10.7 ms at 48 kHz on a 128-frame buffer) so the first
  block is not cut. Offline it is 0, so a render is exact to the frame.
- `new Engine({ joinClips: true })` (or `addAudioTrack(name, { joinClips:
true })`) plays two clips of one source laid end to end as one clip would.
  It is off by default.

Edits while playing: clip-list changes call `refresh()`, which keeps what is
sounding and redoes what is pending. To hear an edited clip at once, call
`engine.scheduler.rejoin([clipId])`. The library never rejoins by itself.
Equal-power clips and clips on stretch tracks keep sounding as they were.

## Chance, the seed and turns

A clip with `chance` (0 to 1, absent is 1) sounds on some passes and sits
out others. The draw depends only on the seed, the clip id and the counted
pass, so the same seed always gives the same passes, live and in a render.

```ts
engine.scheduler.setSeed(7) // or `transport.seed` in a score
engine.scheduler.sounds({ id: 'pad', chance: 2 / 3 }) // on the pass the transport is in
soundsOnPass({ id: 'pad', chance: 2 / 3 }, 14, 7) // any pass, without playing to it
```

`seededUnit(seed, ...parts)` and `seededRandom(seed, ...parts)` are the same
draws for your own choices. After changing a clip's `chance`, call `rejoin`
for it.

A clip with `turns` plays a different source on each counted pass, `every`
passes to a turn (absent is 1):

```ts
const clip = { id: 'pad', sourceId: 'c', turns: { sourceIds: ['c', 'f', 'g'], every: 4 } }
clipSourceOnPass(clip, 0) // 'c', and on passes 1 to 3
clipSourceOnPass(clip, 4) // 'f'
clipSourceOnPass(clip, 12) // 'c' again
```

`turnsRound(turns)` numbers the different sources (`['c', 'f', 'c', 'g']`
gives `{ each: [0, 1, 0, 2], count: 3 }`). `nextOtherTurn(turns, pass)` is
the next turn with another source, or null. The slice (`offsetSec`, `loop`,
`reversed`, `warp`) is the same for each source, so keep them one length.

A render with the loop off has one pass. To render several passes, lay them
end to end and ask `soundsOnPass` which clips each has.

## Clips

A clip is a plain object:

```ts
interface Clip {
  id: string
  sourceId: string // key in the SampleStore
  startSec: number
  offsetSec: number // where playback enters the source
  durationSec: number
  fadeInSec: number
  fadeOutSec: number
  fadeCurve: 'linear' | 'equalPower'
  gainDb: number // clamped to ±MAX_CLIP_GAIN_DB (12)
  loop?: boolean // loop the source when the clip outlives it
  loopStartSec?: number
  loopEndSec?: number
  warp?: { sourceSec: number; beat: number }[] // stretch source only
  semitones?: number // stretch source only
  muted?: boolean
  reversed?: boolean
  chance?: number
  turns?: { sourceIds: string[]; every?: number }
  pan?: number
  lowpassHz?: number
  spaceDb?: number
}
```

`track.clips` is a `ClipList` with `add`, `update`, `remove`, `set`, `clear`
and `replaceFrom(fromSec, clips)`. `replaceFrom` replaces everything from
`fromSec` on without cutting what is sounding. The clip maths (`fadeGain`,
`clipsInWindow`, `computePeaks`, the equal-power curves) is exported for UIs
and tests.

## Tempo, warping and key

`TempoMap` holds BPM and meter in steps: `secondsToBeats`, `beatsToSeconds`,
`barBeatAt`, `quantize(sec, 'bar' | 'beat' | n)`. The score carries one, and
the [session grid](./session-grid.md) launches on it with `quantizeLaunch`.
The transport does not depend on it.

`StretchSource` plays a buffer through a
[`signalsmith-stretch`](https://www.npmjs.com/package/signalsmith-stretch)
worklet (MIT, an optional peer: you pass its factory in). It follows warp
markers and `semitones`. `engine.addStretchTrack(name, { createStretch })`
gives a clip track over it with the `AudioTrack` shape. In a score, an audio
track with `stretch: true` needs `loadScore(engine, doc, { createStretch })`,
or loading fails.

Key matching uses the Camelot wheel (same number or ±1, wrapping 1 to 12;
codes it cannot read match everything): `camelotCompatible`,
`camelotDistance`, `transposeCamelot`, `keyMatch(anchor, candidate, {
maxSemitones })`, `rankByKeyMatch`.

## Offline

`renderOffline` runs the same engine on an `OfflineAudioContext` with a
virtual clock, so it makes the same starts and parameter events as live
playback. One difference: a strip value set before the render starts at that
value, where a playing engine eases to it. See [render](./render.md).
