# Rendering, stems, export and recording

You can render any session to a file without playing it. The offline render
builds the same engine you play live, so it makes the same source starts and
parameter events. It also runs in Node, which is how the library tests
itself.

## Offline render

```ts
import { renderOffline, wavBlob } from '@kieranklaassen/kkfonie-studio'

const result = await renderOffline({
  durationSec: 240,
  sampleRate: 48_000, // default
  numberOfChannels: 2, // default
  startSec: 0, // timeline position to start from
  engine: { samples: { peaks: false }, devices }, // any EngineOptions but context and clock
  build: async (engine, { stem, sampleRate, durationSec }) => {
    // Build what the app builds live: tracks, samples, clips, devices, lanes.
    await engine.samples.load('a', '/music/a.mp3')
    engine.addAudioTrack('music').clips.add(clipA)
  },
})
result.audio // PlanarAudio: { channels: Float32Array[], sampleRate }
result.buffer // the AudioBuffer
result.latency // LatencyReport after alignment
result.engine.dispose() // left for you to inspect; dispose it when done
download(wavBlob(result.audio, { bitDepth: 24 }))
```

| Option             | Default               | What it does                                                               |
| ------------------ | --------------------- | -------------------------------------------------------------------------- |
| `durationSec`      | required              | Length of the render                                                       |
| `sampleRate`       | 48000                 |                                                                            |
| `numberOfChannels` | 2                     |                                                                            |
| `startSec`         | 0                     | Timeline position to start from                                            |
| `tickSec`          | 0.05                  | Step of the virtual clock                                                  |
| `alignLatency`     | true                  | Run delay compensation after the build; `{ sends: true }` counts sends too |
| `engine`           |                       | Engine options other than the context and clock                            |
| `createContext`    | `OfflineAudioContext` | Make the context yourself (tests, Node, a frame)                           |
| `build`            | required              | `(engine, { stem, sampleRate, durationSec })`                              |

Things that differ from live playback:

- A level, pan, trim, mute or solo set before the render starts is there from
  the first sample. Live, the engine eases to it over 5 ms.
- The browser's compressor takes up to 0.2 s to open. Leave that much
  silence before the first sound of a render with a `compressor` in it.
- WASM device settings are sent by message, not as `AudioParam`s. A lane on
  one stands still in a browser render, and not always at the same value. An
  LFO on one does move.
- Main-thread followers (the legacy `Ducker`, `Meter` readings) have no clock
  offline. Use the worklet ducker for sidechain ducking in a bounce.
- Live-input tracks and element tracks play in real time only.
  `renderableScore` drops them, with their lanes and routes.

WASM devices and worklets do run offline in Chromium and Firefox.

### A bypassed device and an aligned strip

A device that a score marks bypassed is made bypassed: the renderer asks the
registry with `{ bypass: true }`, and it is dry from the first sample. A
factory that does not read `bypass` (a rack, the convolver reverb, the
worklet ducker, a WAM, a hosted plug-in, a WASM device on your own processor)
gets `device.bypass = true` set after it is made, and crossfades over 5 ms.

A strip that `alignLatency()` delays comes out late by the sample count in
the report, to the end of its sound. A mono sound through that delay comes
out the same in both channels.

Tested in headless Chromium on Linux only. A rack's own delay lines were not
part of the test.

### What comes back from a return, in time

By default a render lines up the tracks but not what they send. With
`alignLatency: { sends: true }` the sends are counted too
([devices](./devices.md#what-is-sent)), and a track and its returns land on
the same samples. `renderScore`, `renderStems` and `renderScoreStems` take
the option as `renderOffline` does. `bounceScore` and `renderPiece` in
`./headless` always use it, and take the shared delay off the start so the
piece sounds where it is written. Tested in Node only.

### A render that gives its memory back

Chromium keeps an `OfflineAudioContext` that loaded a worklet, and its
buffer, until the page closes: about 23 MB per minute of stereo at 48 kHz,
for every render with a WASM device or the worklet ducker in it. A context
made in a frame goes when the frame does. If you render more than once, make
the contexts in a frame:

```ts
import { createFramedOfflineContext, releaseOfflineContext } from '@kieranklaassen/kkfonie-studio'

const result = await renderOffline({
  durationSec: 60,
  createContext: createFramedOfflineContext,
  build,
})
const { audio } = result // the page's own copy of the samples
result.engine.dispose()
releaseOfflineContext(result.engine.context) // removes the frame, the context and its buffer
```

- Release after you have read the result and disposed the engine.
  `result.audio` is a copy and outlives it; `result.buffer` does not.
- Make every offline context that loads a worklet this way. After one made on
  the page itself, Chromium keeps some of the framed ones too.
- `renderOffline` uses the page's context unless you pass this.
- A render that fails releases its own context. A `renderStems` that
  succeeds gives you one context per stem to release.
- `setWorkletNodeConstructor` is for a host that makes its own frame.
- Nodes the library does not make (a stretch track's, a WAM's) use the
  page's constructor.

## Stems

`renderStems({ stems: ['music', 'voice'], …build })` renders the master and
one solo-in-place pass per named track. The build runs once per stem
(`info.stem` says which). Returns follow the solo, so a stem keeps its own
reverb tail, and the stems sum back to the master.

## Score bounces

`renderScore(score, { durationSec, … })` and
`renderScoreStems(score, { stems })` load a score onto the offline engine
through the same `ScoreRenderer` the live engine uses
([score.md](../score.md)).

## Encoding

`encodeWav(planar, { bitDepth: 16 | 24 | 32 })` writes PCM (16, the default,
or 24 bit) or float (32 bit) WAV. `wavBlob` and `audioBufferToWav` take the
same options. `decodeWav` and `readWavInfo` read one, and `interleave`,
`deinterleave` and `planarFromAudioBuffer` convert. For compressed formats,
use the recorder's `media-recorder` mode.

- A 16 or 24 bit file read with `decodeWav` and written again at its depth
  without dither is the same file, byte for byte.
- Samples past full scale are clipped, and the writer does not count them.
  Count them in the render if you need to. A sample of exactly 1 is written
  one step low. 32 bit float keeps every sample as it is.
- With no dither, each sample is rounded to the nearest step, so a fade
  below half a step becomes exact silence.

To dither, pass a seed: `encodeWav(planar, { bitDepth: 24, dither: { seed } })`.
It adds flat triangular noise of two steps peak to peak before rounding.
`seed` is a whole number that fits a `Uint32`; the same sound, depth and seed
give the same file. At 32 bits dither does nothing.

## Recording

Recorders tap the signal; nothing is put in the path you hear:

```ts
import { createRecorder, encodeWav } from '@kieranklaassen/kkfonie-studio'

const take = await createRecorder(engine.context, engine.master) // or a bus, a track.strip, any { output } or AudioNode
take.start()
const recording = await take.stop()
if (recording.kind === 'planar') {
  const { audio, durationSec } = recording // planar, sample-exact
  await engine.samples.load('take-1', encodeWav(audio)) // a new clip source
}
take.dispose()

const clip = await createRecorder(engine.context, voice.strip, {
  mode: 'media-recorder',
  mimeType: 'audio/webm',
})
clip.start()
const encoded = await clip.stop() // { kind: 'blob', blob, mimeType }: a Blob the browser encoded
```

The default `worklet` mode takes `channelCount` (default 2), `chunkFrames`
(default `DEFAULT_RECORDER_CHUNK_FRAMES`), `processorUrl` and `createNode`.
`media-recorder` takes `mimeType` and `audioBitsPerSecond`. Recorded input is
`report.maxArrivalSamples` early against the aligned mix
([devices](./devices.md#latency-and-delay-compensation)); shift it by that
much when the take becomes a clip.

## Goldens

The tests run in four layers:

- `pnpm test`: recording mocks check every `AudioParam` event, and
  render-equals-live tests compare an offline render with a live engine on
  the same build or score.
- `pnpm test:native`: each WASM device's DSP against its C++ origin. The
  committed `.wasm` must rebuild byte for byte.
- `pnpm test:browser` (Playwright over the installed Chrome): a real
  `OfflineAudioContext` gets the same calls the Node mocks record, audio
  flows through the real worklets and WASM, and a live capture matches the
  offline render within 1.5 dB RMS and 3 dB per band.
