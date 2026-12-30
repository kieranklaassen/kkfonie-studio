# Live input and ducking

A live input track plays a microphone, an instrument interface or any
`AudioNode` through the mixer, with inserts, sends, pan, fader, mute and
solo. Nothing buffers it, so the only delay is the browser's own.

```ts
const voice = engine.addLiveInputTrack('voice') // makes no nodes until attached
const stream = await navigator.mediaDevices.getUserMedia({
  audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
})
voice.attach(stream) // a second attach replaces the first
voice.strip.setMute(true) // monitoring off, without a click
voice.sends.add(hall, { level: 0.26 }) // pre-fader, from the raw source
voice.strip.sends.add(hall) // or post-fader, through the strip
voice.onAttach((source) => ducker.key(source)) // re-key on every connect
voice.detach()
engine.ioLatency() // { baseSec, outputSec, inputSec, totalSec }
```

For an instrument, turn off the browser's voice processing as above and open
the context with `latencyHint: 'interactive'`. `engine.alignLatency()` does
not delay live inputs unless you pass `{ liveInputs: true }`, so monitoring
stays immediate.

## Ducking under a voice

A ducker turns a bus down while a key signal (a voice) is present, and lets
it back up when the voice stops. Both kinds share one interface,
`SidechainDucker`: `key`, `unkey`, `stop`, `dispose`, `envelope`.

The default, `engine.addDucker(bus)`, runs on the main thread: it reads the
key every `ENV_POLL_MS` (60 ms) and writes the bus fader.

The worklet ducker runs on the audio thread, per sample, with no timers. Load
its processor once per context:

```ts
import { loadDuckerProcessor } from '@kieranklaassen/kkfonie-studio/dsp'

await loadDuckerProcessor(engine.context) // once, before the first worklet ducker
const ducker = engine.addDucker(music, { mode: 'worklet', holdMs: 120 })
voice.onAttach((source) => ducker.key(source))
ducker.setParam('depth', 0.5)
```

| Parameter      | Range        | Default |
| -------------- | ------------ | ------- |
| `depth`        | 0 to 1       | 0.68    |
| `attackMs`     | 1 to 2000    | 80      |
| `holdMs`       | 0 to 5000    | 0       |
| `releaseMs`    | 1 to 10000   | 800     |
| `gainScale`    | 0.1 to 32    | 4       |
| `timeConstant` | 0.001 to 1 s | 0.08    |

How the worklet ducker differs:

- `unkey()` releases to full level. The main-thread ducker stays where it
  was.
- It adds a node to the bus, so call `bus.removeInsert(ducker)` before you
  dispose it mid-session.
- Only the worklet ducker works in an offline render ([render](./render.md)).

`DuckerKernel` is the same DSP as a plain class over `Float32Array` blocks.
`createWorkletDucker(ctx, options)` makes a standalone device for
`bus.addInsert`; the registry lists it as `ducker`.

## Recording a live input

`await createRecorder(ctx, voice.strip)` records a strip, a bus or the master without
changing what you hear ([render](./render.md#recording)).
