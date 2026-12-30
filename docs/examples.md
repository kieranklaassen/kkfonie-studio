# Examples

Each example is complete, except for the sounds and files it loads. Set up your app first with [Use it in your app](../README.md#use-it-in-your-app). All of them are files in [`examples/readme/`](../examples/readme), and the tests check that they still compile.

## Hello mix

A track with one clip, a reverb it sends to, and a microphone that turns the music down while you talk.

<!-- example: examples/readme/hello-mix.ts -->

```ts
import { createEngine } from '@kieranklaassen/kkfonie-studio'
import { createPlateReverb } from '@kieranklaassen/kkfonie-studio/dsp'

// Browsers start audio after a user gesture: run this from a click handler.
const engine = createEngine({ context: new AudioContext(), master: { meter: true } })

// A bus for everything that should duck under the voice, and a track on it.
// Clips are plain records in seconds; the scheduler hands them to the graph
// ahead of time and never plays one twice.
const music = engine.addBus('music')
const track = engine.addAudioTrack('track', { destination: music, lookaheadSec: 5 })
await engine.samples.load('intro', '/music/intro.mp3')
track.clips.add({
  id: 'intro-1',
  sourceId: 'intro',
  startSec: 0,
  offsetSec: 0,
  durationSec: 180,
  fadeInSec: 2,
  fadeOutSec: 2,
  fadeCurve: 'equalPower',
  gainDb: -3,
})

// A send into a reverb return. The plate is C++ compiled to WASM, running in an AudioWorklet.
const hall = engine.addReturnTrack('hall', { device: await createPlateReverb(engine.context) })
track.strip.sends.add(hall, { level: 0.3 })

// A live input — microphone, WebRTC voice, guitar — that ducks the music bus while it sounds.
const ducker = engine.addDucker(music)
const voice = engine.addLiveInputTrack('voice')
voice.onAttach((source) => ducker.key(source))
voice.attach(await navigator.mediaDevices.getUserMedia({ audio: true }))

engine.transport.start()
```

## An adaptive loop that crossfades two layers and ducks under a microphone

Call `setTension` from your game, a sensor or a slider.

<!-- example: examples/readme/adaptive-loop.ts -->

```ts
import { createEngine, type Clip } from '@kieranklaassen/kkfonie-studio'
import { loadDuckerProcessor } from '@kieranklaassen/kkfonie-studio/dsp'

// A 32-second loop with two layers: the transport re-pins on every pass, and
// a clip that starts at 0 restarts with it.
const engine = createEngine({ context: new AudioContext(), loop: { enabled: true, lengthSec: 32 } })
const music = engine.addBus('music')
const calm = engine.addAudioTrack('calm', { destination: music })
const tense = engine.addAudioTrack('tense', { destination: music })

await engine.samples.load('calm', '/loops/calm.mp3')
await engine.samples.load('tense', '/loops/tense.mp3')
const layer = (sourceId: string): Clip => ({
  id: sourceId,
  sourceId,
  startSec: 0,
  offsetSec: 0,
  durationSec: 32,
  fadeInSec: 0.02,
  fadeOutSec: 0.02,
  fadeCurve: 'equalPower',
  gainDb: 0,
})
calm.clips.add(layer('calm'))
tense.clips.add(layer('tense'))
tense.strip.setLevel(0)

// Crossfade the layers from game state, a sensor, a model. Every level change is a ramp.
export function setTension(amount: number): void {
  const angle = (Math.min(1, Math.max(0, amount)) * Math.PI) / 2
  calm.strip.setLevel(Math.cos(angle), { timeConstant: 1.5 })
  tense.strip.setLevel(Math.sin(angle), { timeConstant: 1.5 })
}

// Duck the whole music bus under a microphone, on the audio thread.
await loadDuckerProcessor(engine.context)
const ducker = engine.addDucker(music, { mode: 'worklet', holdMs: 150 })
const mic = engine.addLiveInputTrack('mic')
mic.strip.setMute(true) // the microphone keys the ducker; it is not played back
mic.onAttach((source) => ducker.key(source))
mic.attach(await navigator.mediaDevices.getUserMedia({ audio: true }))

engine.transport.start()
```

## A Faust device on an insert, modulated by an LFO

An LFO moves the mix of a reverb.

<!-- example: examples/readme/faust-device-lfo.ts -->

```ts
import { Lfo, createEngine, deviceParamTarget } from '@kieranklaassen/kkfonie-studio'
import { createHallReverb } from '@kieranklaassen/kkfonie-studio/dsp'

const engine = createEngine({ context: new AudioContext() })
const keys = engine.addAudioTrack('keys')

// Faust's hall-reverb, compiled to WASM and hosted in an AudioWorklet. Every
// device kind shares one contract: typed params, setParam, bypass, latency.
const hall = await createHallReverb(engine.context, { params: { mix: 0.25, midDecay: 3 } })
keys.strip.addInsert(hall)
hall.setParam('damping', 4000) // clamped to the ParamSpec range, smoothed inside the DSP

// A free-running LFO on the audio clock swings the mix by ±20 % of its range
// around the current value. The UI can draw the same curve with renderModulator.
const drift = new Lfo({ rateHz: 0.08, shape: 'sine' })
engine.modulation.map(drift, deviceParamTarget(hall, 'mix'), { depth: 0.2, polarity: 'bipolar' })
```

## A score: load it, edit it, undo, bounce

A score is a JSON document that holds the whole mix. Edit it and the sound follows. Every edit can be undone. More in [the score](./score.md).

<!-- example: examples/readme/score-undo.ts -->

```ts
import {
  ScoreDocument,
  createEngine,
  loadScore,
  renderScore,
  wavBlob,
} from '@kieranklaassen/kkfonie-studio'

const engine = createEngine({ context: new AudioContext() })

// A score is JSON: tracks, clips, sends, devices, lanes, scenes — everything
// except live input. The live graph follows the document from here on.
const json = await (await fetch('/scores/night-drive.json')).text()
const doc = ScoreDocument.parse(json, { devices: engine.devices })
loadScore(engine, doc)
engine.transport.start()

// Every edit is an operation: validated, logged with its author, undoable.
doc.apply(
  { type: 'strip.set', owner: 'pads', param: 'level', value: 0.6 },
  { author: { id: 'ui', kind: 'human' }, label: 'pads fader' },
)
doc.apply({
  type: 'clip.add',
  track: 'drums',
  clip: {
    id: 'fill-1',
    sourceId: 'fill',
    startSec: 30,
    offsetSec: 0,
    durationSec: 2,
    fadeInSec: 0.01,
    fadeOutSec: 0.05,
    fadeCurve: 'linear',
    gainDb: 0,
  },
})
doc.undo() // one step per gesture; the graph follows
doc.redo()

// The same document renders offline, identical to live playback, in a browser or in Node.
const bounce = await renderScore(doc.score, { durationSec: 120 })
Object.assign(document.createElement('a'), {
  href: URL.createObjectURL(wavBlob(bounce.audio, { bitDepth: 24 })),
  download: 'night-drive.wav',
}).click()
```

## An AI narrator steering the mix through the agent API

Give these tools to a model. It can't push the volume past the limits you set. More in [the agent API](./agent-api.md).

<!-- example: examples/readme/agent-narrator.ts -->

```ts
import {
  AgentController,
  ScoreDocument,
  createEngine,
  loadScore,
} from '@kieranklaassen/kkfonie-studio'

const engine = createEngine({ context: new AudioContext() })
const json = await (await fetch('/scores/night-drive.json')).text()
const doc = ScoreDocument.parse(json, { devices: engine.devices })
loadScore(engine, doc)
await engine.master.installLufsMeter() // arms the loudness rails

// Tracks the intensity ladder may pick from (1 grounding … 3 active, keys on
// the Camelot wheel); ids double as score source ids.
const library = [
  { id: 'dusk', title: 'Dusk', intensity: 1, camelot: '8A', durationSec: 214, url: 'dusk.mp3' },
  { id: 'ember', title: 'Ember', intensity: 2, camelot: '9A', durationSec: 198, url: 'ember.mp3' },
  { id: 'surge', title: 'Surge', intensity: 3, camelot: '8B', durationSec: 240, url: 'surge.mp3' },
]

const agent = new AgentController({
  engine,
  document: doc,
  // Score ids the intents act on and the rails protect: the music track the
  // narrator steers, the live-input track that carries its voice.
  roles: { music: 'music', voice: 'narrator' },
  library,
  author: { kind: 'agent', id: 'narrator' }, // every call is logged and undoable under this author
  // Rails the model cannot override. Defaults already keep faders in 0..1,
  // refuse muting the music or the voice while it speaks, and slew gain.
  rails: { maxShortTermLufs: -16, maxFadeSec: 20 },
})

// One JSON Schema per tool, listed only when a backend for it is present.
const tools = agent.toOpenAiTools() // or agent.toAnthropicTools()
console.log(tools.map((tool) => tool.name))

// Route the model's calls through the controller; the result is JSON for the model.
const steer = agent.call('steer_music', { direction: 'calmer' })
if (steer.ok) console.log(steer.result.nowPlaying, steer.operations.length, 'operations')

// Requested 3.0, applied 1.0: the clamp is reported to the model and logged.
const loud = agent.call('set_music_volume', { level: 3 })
console.log(loud.rails) // [{ rail: 'range', action: 'clamped', requested: 3, applied: 1, … }]
agent.undo(loud.callId)

// Instead of polling, the model reads a ≤ 2 KB snapshot, or only what changed since it last looked.
const snapshot = agent.snapshot()
console.log(snapshot.transport, agent.diffSince(snapshot.cursor))
```

## React

A transport and a mixer for an engine you already have. More in [React](./react.md).

<!-- example: examples/readme/react-mixer.tsx -->

```tsx
import '@kieranklaassen/kkfonie-studio/react/styles.css'
import { type Engine } from '@kieranklaassen/kkfonie-studio'
import { LiveMixProvider, MixerView, TransportBar } from '@kieranklaassen/kkfonie-studio/react'

// The hooks subscribe to the engine's change events; the kit is themed
// through --lm-* CSS variables. Pass `engine={null}` until the start gesture.
export function Studio({ engine }: { engine: Engine | null }) {
  return (
    <LiveMixProvider engine={engine}>
      <TransportBar />
      <MixerView returns={engine?.returnTracks} inputs={engine?.liveInputs} />
    </LiveMixProvider>
  )
}
```

## Motion

A title that pops in, drifts to the right and fades out. More in [motion](./motion.md).

<!-- example: examples/readme/motion.ts -->

```ts
import {
  type LayerMotion,
  motionAt,
  resolveLayerMotion,
} from '@kieranklaassen/kkfonie-studio/motion'

// A title on screen for four seconds: it pops in, drifts to the right on a
// spring and fades out. Motion is plain data, stored with the layer.
const motion: LayerMotion = {
  in: { preset: 'pop' },
  out: { preset: 'fade' },
  keyframes: {
    x: [
      { time: 0, value: 0.1 },
      { time: 0.6, value: 0.3, easing: { spring: { bounce: 0.2 } } },
    ],
  },
}

// Resolve once per change, read once per frame. A value depends on the time
// alone, so a preview, a still and an export draw the same picture.
const rest = { x: 0.1, y: 0.4, rotation: 0, opacity: 1 }
const resolved = resolveLayerMotion(motion, { length: 4, rest })

// Lengths are fractions of the output, so this plays the same at any size.
export function titleStyle(seconds: number, width: number, height: number) {
  const { x, y, scale, rotation, opacity, blur, offsetX, offsetY } = motionAt(resolved, seconds)
  const left = x * width + offsetX * height
  const top = (y + offsetY) * height
  return {
    opacity,
    filter: `blur(${blur * height}px)`,
    transform: `translate(${left}px, ${top}px) rotate(${rotation}deg) scale(${scale})`,
  }
}
```

## Visuals

A globe of dots with trails that follows the music. More in [visuals](./visuals.md).

<!-- example: examples/readme/visuals.ts -->

```ts
import { createEngine } from '@kieranklaassen/kkfonie-studio'
import {
  type FollowedStroke,
  VisualDesk,
  addVisual,
  createEar,
  emptyVisualSet,
  showVisuals,
} from '@kieranklaassen/kkfonie-studio/visuals'

// A piece's visuals are plain data, stored with the piece: here a globe of
// dots for the whole of it, and trails over what it draws.
let set = addVisual(emptyVisualSet(), 'dot-globe').set
set = addVisual(set, 'trails').set

// The sounds of the piece as the picture follows them: when each sounds and
// how loud, of which kind, in which colour, and where it sits in the room.
const strokes: FollowedStroke[] = [
  {
    id: 'pad-1',
    slot: 'pad',
    startSec: 0,
    durationSec: 60,
    fadeInSec: 2,
    fadeOutSec: 4,
    depth: 0.5,
    thickness: 0.2,
    gain: 0.8,
    colour: [0.9, 0.6, 0.3],
  },
]

export function showPiece(canvas: HTMLCanvasElement) {
  const engine = createEngine({ context: new AudioContext() })
  // A tap of its own on the master: the level and sixteen bands of the mix.
  const ear = createEar(engine.context, engine.master)

  // Once a frame the desk reads the piece and the music as they are now, and
  // answers with a frame: plain data any number of canvases can paint.
  const desk = new VisualDesk(() => ({
    set,
    strokes,
    playheadSec: engine.transport.position().positionSec,
    pieceSec: 60,
    beatSec: 0.5,
    playing: engine.transport.state === 'playing',
    heard: ear.read(),
    energy: 0.6,
    space: 0.5,
    tone: 0.5,
    input: 0,
  }))

  // Painted for as long as it is shown; null where there is no WebGL 2.
  return showVisuals(canvas, (now) => desk.frame(now))
}
```
