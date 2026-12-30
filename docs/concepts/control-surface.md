# Control surfaces: MIDI and OSC learn

You can map MIDI and OSC controls onto the engine. A mapping binds a
`ControlSource` to a `ControlTarget`.

- Sources: a MIDI note, CC, 14-bit CC pair, pitch bend or channel pressure on
  a channel (0 is omni), or one argument of an OSC address pattern.
- Targets: a strip control (`level`, `pan`, `mute`, `solo`, `inputGain`) by
  track name, a send level, the master fader, a parameter of a registered
  device, a rack macro, or a transport action.

```mermaid
flowchart LR
  MIDI["MidiInput<br/>(Web MIDI, MidiDecoder)"] --> EV["ControlEvent<br/>absolute · trigger"]
  OSC["OscInput<br/>(OSC 1.0 over WebSocket)"] --> EV
  EV --> CS["ControlSurface<br/>table · learn · pickup · curves"]
  CS -->|ramped setters| ENG["strip / bus / device / macro / transport"]
  CS -->|override · release| LW["LaneWriter (automation yields)"]
  CS -->|persist| JSON[(mapping table JSON, format 2)]
```

```ts
import {
  ControlSurface,
  MidiInput,
  OscInput,
  controlEventsFromMidi,
  isMapped,
} from '@kieranklaassen/kkfonie-studio'
import { noteFrequency } from '@kieranklaassen/kkfonie-studio/dsp'

const surface = new ControlSurface({ engine })
surface.registerDevice('pad-filter', filter) // → { kind: 'device', device: 'pad-filter', param: 'frequency' }
surface.attachWriter({ kind: 'strip', track: 'pad', control: 'level' }, laneWriter) // automation yields

const midi = new MidiInput() // navigator.requestMIDIAccess, injectable
await midi.open()
surface.connect(midi) // every event goes to surface.handle
midi.onMessage((message) => {
  // Unmapped notes still play the instrument; a mapped pad never does.
  if (message.type !== 'note-on') return
  const [event] = controlEventsFromMidi(message)
  if (!isMapped(surface.table, event)) instrument.noteOn(message.note, noteFrequency(message.note))
})

const osc = new OscInput({ url: 'ws://localhost:8080' }) // OSC 1.0 over a WebSocket bridge
await osc.open()
surface.connect(osc)

surface.beginLearn({ kind: 'strip', track: 'pad', control: 'level' }) // the next CC, note or OSC arg binds
surface.persist(localStorage) // versioned JSON; bad entries are dropped
```

## How it behaves

- Every write ramps. It goes through `setLevel`, `setPan`, `setMute`,
  `setSolo`, `Device.setParam` or `Macro.set`.
- A target with a `LaneWriter` attached is overridden on the first controller
  move and given back only by `surface.release(target)`.
- Modes are `set`, `toggle` and `relative` (for endless encoders:
  two's-complement, binary-offset or signed-bit). Each mapping has an input
  range, an output span (reversed inverts it), a curve (`linear`, `exp`,
  `log`, `s`) and optional soft takeover (`pickup`): the control takes the
  target only once it crosses the target's current value.
- `handle(event).consumed` equals `isMapped`, so a mapped pad never reaches
  an instrument.
- Learn binds the next move or press. A 14-bit knob learned from its MSB
  becomes a `cc14` pair when the LSB follows. A re-learn keeps the mapping's
  mode unless you pass `beginLearn(target, { inferMode: true })`.
- `persist(storage)` saves after every change. `MidiInput` follows devices
  being plugged in and out. `fromMidiAccess(access)` wraps a `MIDIAccess` you
  already have.

The pure functions are `createMapping`, `mapTarget`, `resolveControlEvent`,
`learnFromEvent`, `serializeMappingTable` / `parseMappingTable` and
`loadMappingTable` / `saveMappingTable`. `ambientLiveMidiMapMigration(targetFor,
{ outputFor })` converts format-1 tables. `./react` adds
`useControlSurface(surface)` and `useLearn(surface, target)`.

The reference is [control-surface.md](../control-surface.md). The
[live instrument recipe](../recipes/live-instrument.md) puts it together with
a live input and a synth.
