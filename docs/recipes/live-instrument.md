# Recipe: a live instrument with MIDI

You paint clips onto a looping timeline, play a synth from a MIDI keyboard,
plug in a guitar and hear it through the same mix, and map knobs to
anything. This is the shape of a live performance tool, a looper or a small
DAW. The
[Faust device example](../examples.md#a-faust-device-on-an-insert-modulated-by-an-lfo)
shows the insert and modulation part on its own.

The steps are one file, in order. Your app supplies the dropped file's bytes
and a way to save a file:

```ts
declare const fileBytes: ArrayBuffer // an audio file the user dropped
declare function save(blob: Blob): void
```

## 1. A looping engine with the smallest buffer

```ts
import { createEngine } from '@kieranklaassen/kkfonie-studio'

// From the start gesture; `interactive` asks for the smallest output buffer.
const context = new AudioContext({ latencyHint: 'interactive' })
await context.resume()

const engine = createEngine({
  context,
  master: { gain: 0.8, meter: true },
  samples: { peaks: true }, // waveforms for the timeline (512 buckets)
  loop: { enabled: true, lengthSec: 32 }, // the canvas the timeline paints onto
  tickMs: 40, // scheduler period
})
```

## 2. Three tracks and one plate

```ts
import {
  createFeltPiano,
  createHallReverb,
  createPlateReverb,
} from '@kieranklaassen/kkfonie-studio/dsp'

const plate = await createPlateReverb(context, { params: { mix: 0.35 } })
engine.master.addInsert(plate) // dry·(1−mix) + wet·mix

const piano = await createFeltPiano(context, { params: { polyphony: 12 } }) // a NoteDevice
const synth = engine.addInstrumentTrack('synth', { device: piano })
const clips = engine.addAudioTrack('clips', { lookaheadSec: 0.2 })
const input = engine.addLiveInputTrack('input') // makes no nodes until a stream arrives
```

Your own instrument works the same way: any object that is a `NoteDevice`
(`input`, `output`, `params`, `setParam`, `getParam`, `bypass`,
`latencySec`, `noteOn`, `noteOff`, `dispose`).

## 3. Paint clips onto the loop

```ts
const loaded = await engine.samples.load('42', fileBytes) // decoded once, with peaks
clips.clips.add({
  id: 'region-1',
  sourceId: '42',
  startSec: 3.5, // where it was dropped on the 32 s canvas
  offsetSec: 0,
  durationSec: loaded.durationSec,
  fadeInSec: 0.05,
  fadeOutSec: 0.2,
  fadeCurve: 'equalPower',
  gainDb: 0,
})
engine.transport.start()
```

The scheduler hands each start to the graph in time, wraps into the next
pass, joins a clip partway when the transport lands inside it, and never
plays a start twice ([time](../concepts/time.md)). `TimelineView` in the UI
kit draws what is sounding and coming up ([react](../react.md)).

## 4. Keys

```ts
import {
  ControlSurface,
  MidiInput,
  controlEventsFromMidi,
  isMapped,
} from '@kieranklaassen/kkfonie-studio'
import { noteFrequency } from '@kieranklaassen/kkfonie-studio/dsp'

const surface = new ControlSurface({ engine, levelMax: 1.5 }) // mapped in step 6
const midi = new MidiInput() // navigator.requestMIDIAccess
await midi.open()
midi.onMessage((message) => {
  if (message.type === 'note-on' && !isMapped(surface.table, controlEventsFromMidi(message)[0])) {
    piano.noteOn(message.note, noteFrequency(message.note), message.velocity / 127)
  } else if (message.type === 'note-off') {
    piano.noteOff(message.note)
  }
})
```

A pad mapped to a control in step 6 never reaches the synth; that is what
`isMapped` is for.

## 5. Plug in a guitar

```ts
const stream = await navigator.mediaDevices.getUserMedia({
  audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
})
input.attach(stream) // heard through the same mix; nothing buffers it
input.strip.setMute(true) // monitoring off; setMute(false) to hear it
input.strip.addInsert(await createHallReverb(context, { params: { mix: 0.2 } }))
engine.ioLatency() // { baseSec, outputSec, inputSec, totalSec }: what the browser adds
```

Turn the browser's voice processing off as above, or it colours and delays
the instrument. To measure the real round trip, play a chirp through the
input and cross-correlate the capture. `engine.alignLatency()` never delays
a live input, so monitoring stays immediate.

## 6. Map the knobs

```ts
surface.registerDevice('plate', plate) // → { kind: 'device', device: 'plate', param: 'mix' | 'decay' | … }
surface.connect(midi) // every MIDI event goes to surface.handle

surface.beginLearn({ kind: 'device', device: 'plate', param: 'mix' }) // turn a knob to bind it
surface.beginLearn({ kind: 'strip', track: 'input', control: 'mute' }, { mode: 'toggle' }) // a pad: monitoring on and off
surface.map({
  source: { kind: 'cc', controller: 74, channel: 1 },
  target: { kind: 'master', control: 'level' },
  pickup: true, // soft takeover
})
surface.persist(localStorage, { key: 'my-app:midi-map' }) // versioned JSON, restored on load
```

Every write ramps. A knob on a parameter that a lane automates holds it until
`surface.release(target)`. OSC works the same way through
`new OscInput({ url: 'ws://…' })`
([control surfaces](../concepts/control-surface.md)).

## 7. Bounce the loop

```ts
import { createRecorder, renderOffline, wavBlob } from '@kieranklaassen/kkfonie-studio'

const bounce = await renderOffline({
  durationSec: 32,
  engine: { loop: { enabled: true, lengthSec: 32 } },
  build: async (offline) => {
    offline.master.addInsert(await createPlateReverb(offline.context, { params: { mix: 0.35 } }))
    const track = offline.addAudioTrack('clips', { lookaheadSec: 0.2 })
    await offline.samples.load('42', fileBytes)
    track.clips.set(clips.clips.all())
  },
})
save(wavBlob(bounce.audio, { bitDepth: 24 }))
bounce.engine.dispose()

// Live input is not in a bounce; record it instead.
const take = await createRecorder(context, input.strip)
take.start()
```

`take.stop()` gives the audio for a new clip source
([render](../concepts/render.md#recording)).

## 8. UI

Use `LiveMixProvider` with `MixerView`, `DeviceChainView` for the plate and
the input chain, `TimelineView` over `clips`, and `useLearn(surface, target)`
on each knob for its learn button. Or build your own components on
`useStrip`, `useDeviceParam`, `useSchedule` and `useMeter`
([react](../react.md)).
