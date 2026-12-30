# Recipe: an offline bounce

Render an arrangement to a WAV file that matches what the live engine plays,
then stems, then the same from a score. This runs in a browser
(`OfflineAudioContext`) and in [Node](#5-in-node).

## 1. From code you already have

The `build` callback is the same code that builds your live session, run on
a new engine over an offline context:

```ts
import { renderOffline, wavBlob, type RenderBuild } from '@kieranklaassen/kkfonie-studio'
import { createPlateReverb, createTruePeakLimiter } from '@kieranklaassen/kkfonie-studio/dsp'

const build: RenderBuild = async (engine) => {
  await engine.master.installLimiter((ctx) => createTruePeakLimiter(ctx)) // works offline too
  const hall = engine.addReturnTrack('hall', {
    device: await createPlateReverb(engine.context),
  })
  const music = engine.addAudioTrack('music', { lookaheadSec: 5 })
  music.strip.sends.add(hall, { level: 0.3 })
  await engine.samples.load('a', '/music/a.mp3')
  music.clips.add({
    id: 'a',
    sourceId: 'a',
    startSec: 0,
    offsetSec: 0,
    durationSec: 180,
    fadeInSec: 2.5,
    fadeOutSec: 2.5,
    fadeCurve: 'equalPower',
    gainDb: -3,
  })
}

const bounce = await renderOffline({
  durationSec: 180,
  sampleRate: 48_000,
  engine: { samples: { peaks: false } },
  build,
})

const link = document.createElement('a')
link.href = URL.createObjectURL(wavBlob(bounce.audio, { bitDepth: 24 }))
link.download = 'bounce.wav'
link.click()
bounce.engine.dispose()
```

The renderer runs delay compensation so it matches the live mix, steps the
scheduler and automation through the whole length, then renders.
`bounce.latency` is the latency report. The main-thread `Ducker` and
analyser meters do not work offline; use `mode: 'worklet'` for a ducked
bounce. The other differences from live playback are in
[render](../concepts/render.md#offline-render).

## 2. Stems

```ts
import { renderStems } from '@kieranklaassen/kkfonie-studio'

const stems = await renderStems({ durationSec: 180, stems: ['music'], build })
stems.master.audio // the full mix
stems.music.audio // music soloed in place: its sends and returns follow
for (const result of Object.values(stems)) result.engine.dispose()
```

Stems render one after another, to keep memory down. The build runs again
each time with `info.stem` set, then that track is soloed in place. Stems
share the master's alignment, so they sum back to it. Pass
`includeMaster: false` to skip the master.

## 3. From a score

```ts
import {
  ScoreDocument,
  devices,
  renderScore,
  renderScoreStems,
} from '@kieranklaassen/kkfonie-studio'

declare const json: string // a score document, as JSON text

const score = ScoreDocument.parse(json, { devices }).score
const fromScore = await renderScore(score, {
  durationSec: 240,
  renderer: { resolveSource: (source) => source.url }, // how a score source is loaded (this is the default)
})
const scoreStems = await renderScoreStems(score, { durationSec: 240, stems: ['pad', 'keys'] })
```

`renderScore` loads the score onto the offline engine through the same
`ScoreRenderer` that `loadScore` uses live. Live-input and element tracks are
left out, with their lanes and routes. The playground's Render offline
button makes this call on its demo score.

## 4. Check that a render repeats

```ts
import { maxAbsDifference } from '@kieranklaassen/kkfonie-studio'

const a = await renderOffline({ durationSec: 30, build })
const b = await renderOffline({ durationSec: 30, build })
maxAbsDifference(a.audio, b.audio) // 0: the same build gives the same file
```

The library's own tests compare offline and live renders event by event
([render](../concepts/render.md#goldens)).

## 5. In Node

Node has no `OfflineAudioContext`. `headlessContext()` from `./headless`
makes one that renders in Node; pass it as `createContext`. Importing
`./node` makes the engine read its WebAssembly from disk. Nothing decodes
files there, so give `engine.samples.load(id, buffer)` an `AudioBuffer`
instead of a URL:

```ts
import { writeFileSync } from 'node:fs'
import { encodeWav, renderOffline } from '@kieranklaassen/kkfonie-studio'
import { createPlateReverb } from '@kieranklaassen/kkfonie-studio/dsp'
import { headlessContext } from '@kieranklaassen/kkfonie-studio/headless'
import '@kieranklaassen/kkfonie-studio/node'

const bounce = await renderOffline({
  durationSec: 4,
  createContext: headlessContext(),
  build: async (engine) => {
    const tone = engine.context.createBuffer(
      2,
      engine.context.sampleRate,
      engine.context.sampleRate,
    )
    for (let c = 0; c < 2; c++) {
      const data = tone.getChannelData(c)
      for (let i = 0; i < data.length; i++)
        data[i] = 0.2 * Math.sin((2 * Math.PI * 220 * i) / 48_000)
    }
    await engine.samples.load('tone', tone)
    const track = engine.addAudioTrack('tone')
    track.strip.addInsert(await createPlateReverb(engine.context, { params: { mix: 0.3 } }))
    track.clips.add({
      id: 'tone',
      sourceId: 'tone',
      startSec: 0,
      offsetSec: 0,
      durationSec: 1,
      fadeInSec: 0.01,
      fadeOutSec: 0.2,
      fadeCurve: 'linear',
      gainDb: 0,
    })
  },
})
writeFileSync('bounce.wav', new Uint8Array(encodeWav(bounce.audio, { bitDepth: 24 })))
bounce.engine.dispose()
```

For a score, `bounceScore` does all of this ([headless](../headless.md)).
`encodeWav` and `decodeWav` run anywhere.

To compare a render with live playback in a test, render on the recording
mock instead. Nothing sounds, and every start, stop and `AudioParam` event
is kept:

```ts
import { type OfflineContextLike } from '@kieranklaassen/kkfonie-studio'
import {
  createMockOfflineContext,
  scheduleSnapshotOf,
  type MockAudioContext,
  type MockOfflineAudioContext,
} from '@kieranklaassen/kkfonie-studio/testing'

declare const liveMockContext: MockAudioContext // the live engine's mock context, after the same build

const result = await renderOffline({
  durationSec: 8,
  createContext: (options) => createMockOfflineContext(options) as unknown as OfflineContextLike,
  build,
})
const offline = (result.engine.context as unknown as MockOfflineAudioContext).scheduleSnapshot()
const live = scheduleSnapshotOf(liveMockContext) // { sources, params }
expect(offline).toEqual(live)
```

One difference is expected: a strip or master value set before the render
starts (`strip.setLevel(0.8)`, `strip.setMute(true)`) is written as
`setValueAtTime(0.8, 0)` offline, where the live engine eases to it.
