# MIDI and OSC learn

`ControlSurface` maps MIDI controllers, OSC messages and computer keys to
faders, sends, device parameters, macros, the transport and your own actions.
You click Learn, move a knob, and it is bound. Mappings save to `localStorage`.

```ts
import { ControlSurface, MidiInput } from '@kieranklaassen/kkfonie-studio'

const surface = new ControlSurface({ engine })
surface.map({
  source: { kind: 'cc', channel: 1, controller: 74 },
  target: { kind: 'strip', track: 'synth', control: 'level' },
})
surface.beginLearn({ kind: 'device', device: 'reverb', param: 'mix' }) // the next knob you move is bound
surface.registerDevice('reverb', plate)
surface.persist(localStorage, { key: 'my-app:midi-map' }) // load now, save on every edit

const midi = new MidiInput()
await midi.open()
surface.connect(midi)
```

The mapping table, learn and saving need no engine. The input adapters read no
browser global at import time.

## Flow

```
MIDIInput.onmidimessage ─ MidiDecoder ─┐
                                       ├─ ControlEvent ─ ControlSurface.handle
WebSocket frame ─ decodeOscPacket ─────┘        │
                                                ├─ learn armed?  → bind target to event.source, consume
                                                ├─ mapped?       → resolveControlEvent → ControlChange[]
                                                │                    → binding.write (ramped) / fire
                                                │                    → LaneWriter.override on first write
                                                └─ otherwise     → not consumed (notes go to the synth)
```

## Targets

`ControlTarget` is plain data, keyed by `controlTargetKey`:

| Kind        | Shape                                    | Bound to                                                    |
| ----------- | ---------------------------------------- | ----------------------------------------------------------- |
| `strip`     | `{ track, control }`                     | `ChannelStrip.setLevel/setInputGain/setPan/setMute/setSolo` |
| `send`      | `{ track, send }`                        | the send's gain node (sends created with a `level`)         |
| `master`    | `{ control: 'level' }`                   | `engine.master.setLevel`                                    |
| `device`    | `{ device, param }`                      | `Device.setParam` on the instance registered under `device` |
| `macro`     | `{ macro }`                              | `Macro.set` on the macro registered under `macro`           |
| `transport` | `{ action: start\|stop\|pause\|toggle }` | `Transport`                                                 |
| `action`    | `{ id }`                                 | the function registered with `registerAction(id, run)`      |

Levels go from 0 to `levelMax` (default 1.5, unity 1). Pan is −1 to 1. On/off
targets are 0 or 1. Device parameters use their `ParamSpec` taper
(`normalizeParam`, `denormalizeParam`, the same as `useDeviceParam`). Strips are
found on the engine by track name (audio, live input, instrument, return,
group). Devices and macros are found through `surface.registerDevice(id,
device)` and `registerMacro(name, macro)`. Override any lookup with
`ControlSurfaceOptions.resolve`.

An action is anything your app does on a press: a button on the page, a jump to
a marker, launching a [session](./session.md) slot. `registerAction(id, run)`
says what; the resolver's `action(id)` answers for ids nothing registered. An
action has no value. A mapping to an id nothing answers waits, and still
consumes its source.

## Sources and events

`ControlSource`:

- `{ kind: 'note', channel, note }`, `{ kind: 'cc', channel, controller }`,
  `{ kind: 'cc14', channel, controller }` (MSB 0 to 31, LSB 32 to 63),
  `{ kind: 'pitchbend', channel }`, `{ kind: 'aftertouch', channel }`. Channel
  is 1 to 16; 0 is omni.
- `{ kind: 'osc', address, arg }`. `address` may be an OSC 1.0 pattern (`?`,
  `*`, `[a-c]`, `[!x]`, `{a,b}`; none cross `/`).
- `{ kind: 'key', code }`: a computer key by `KeyboardEvent.code` (`Digit1`,
  `KeyQ`, `F5`), so it is the same key on every layout.

`describeSource` gives a label (`CC 74 · ch 1`, `Key 1`); `keyCodeLabel(code)`
alone gives `1`.

`ControlEvent` is what decoders emit: `{ kind: 'absolute', value, raw? }` (MIDI
scaled to 0 to 1 with the wire value in `raw`; OSC arguments unscaled) or
`{ kind: 'trigger', on, value }` (notes, OSC `T`/`F`/`I`, messages with no
argument).

## Mappings

One `Mapping` per target. One source can drive several targets.

| Field      | Meaning                                                                                       | Default           |
| ---------- | --------------------------------------------------------------------------------------------- | ----------------- |
| `mode`     | `set` (position → value) · `toggle` (press / rise past midpoint flips) · `relative` (encoder) | `set`             |
| `input`    | raw controller range mapped onto 0..1 (OSC ints, e.g. `{ min: 0, max: 127 }`)                 | `{ 0, 1 }`        |
| `output`   | span of the target's normalised range the controller covers; `min > max` inverts              | `{ 0, 1 }`        |
| `curve`    | `linear` · `exp` (u²) · `log` (√u) · `s` (smoothstep)                                         | `linear`          |
| `pickup`   | soft takeover                                                                                 | `false`           |
| `encoding` | relative: `twos-complement` · `binary-offset` · `sign-magnitude`                              | `twos-complement` |
| `step`     | relative: normalised change per encoder step                                                  | `1/127`           |

- `set`: a position writes the shaped value. A press writes the velocity. A
  release does nothing.
- `toggle`: flips on a press, or on each rise past 0.5 from a knob. A
  continuous target jumps between the ends of its output span.
- `relative`: decodes the CC byte with `encoding` (OSC sends a signed step
  count) and moves by `steps × step`, within the output span.
- Transport targets fire on a press or a rise past 0.5 in any mode.
- Pickup: the controller takes over when it comes within one 7-bit step of the
  target's value or crosses it, then owns the target until something else
  moves it.
- A mapped source is consumed even when it changes nothing (a release, a
  blocked pickup), so a mapped pad never plays the synth.

Learn: `beginLearn(target, { mode? })`. The next position or press binds; a
release keeps waiting. A press on an on/off target learns `toggle`, anything
else `set`. A re-learn keeps the old mapping's curve, pickup, ranges and a
`relative` mode. A 14-bit knob sends its MSB first, so learn binds `cc` and
upgrades to `cc14` when the next event is the matching pair
(`upgradeLearnedSource`).

| `ControlSurfaceOptions` | Default                  | What it does                                                                               |
| ----------------------- | ------------------------ | ------------------------------------------------------------------------------------------ |
| `engine`                | none                     | Where strips, master and transport are found                                               |
| `write`                 | direct                   | A write hook, such as `arbitratedControlWriter(arbiter)` ([arbitration](./arbitration.md)) |
| `resolve`               | the engine               | Partial `ControlResolver` to override lookups                                              |
| `levelMax`              | 1.5                      | Top of every level control                                                                 |
| `now`                   | the engine's audio clock | Clock for ramps and overrides                                                              |
| `mappings`              | `[]`                     | Starting table                                                                             |
| `migrations`            | `[]`                     | For loading older stored tables                                                            |

Surface methods: `map`, `unmap`, `unmapSource`, `update`, `replace`, `clear`,
`mappingFor`, `beginLearn`, `cancelLearn`, `registerDevice`, `registerMacro`,
`registerAction`, `attachWriter`, `release`, `releaseAll`, `handle(event)`,
`set(target, unit)`, `read(target)`, `connect(input)`, `serialize`, `toJSON`,
`load`, `persist`, `onChange`, `dispose`.

## Automation

Attach the `LaneWriter` that drives a target with `surface.attachWriter(target,
writer)`. The first controller write calls `writer.override(now)`, which
cancels and holds the lane. The lane stays off until `surface.release(target)`
or `releaseAll()`; then the next automation tick ramps back onto it
(`LaneWriter.joinRampSec`). The override never times out.

## Saving

`serializeMappingTable(table)` returns `{ format: 2, mappings: [...] }`.
`parseMappingTable(input, { migrations })` never throws: bad JSON, an unknown
format or a non-object give `[]`, bad entries are dropped one by one, unknown
options fall back to defaults, and a later entry for a target wins. A migration
is `{ from, to?, migrate(payload) }`; they run in order up to the current
format. `ambientLiveMidiMapMigration(targetFor)` migrates a format 1 table
whose targets were string ids, given a function from id to `ControlTarget`.

`loadMappingTable` and `saveMappingTable` take any `StorageLike`
(`localStorage`, a `Map` wrapper) and swallow storage errors; an empty table
removes the key. `surface.persist(storage, { key, migrations })` loads now and
saves on every edit until you call the function it returns. To keep mappings in
the score, store `surface.toJSON()` in `meta` and restore with
`surface.load(json)`.

## Input adapters

`new MidiInput({ requestAccess?, ports?, sysex?, decoder? })`: `open()` calls
`navigator.requestMIDIAccess` (or your `requestAccess`), listens to every input
or the ids and names in `ports`, follows hot-plugging, and decodes per port
(running status, 14-bit pairs within `pairWindowMs`, default 50 ms). It
publishes `ControlEvent`s (`subscribe`) and raw `MidiMessage`s (`onMessage`, to
send unmapped notes to an instrument). `feed(bytes)` injects bytes.
`MidiInput.isSupported()` is false on the server.

`new OscInput({ url } | { transport })`: OSC over a WebSocket bridge, since
browsers have no UDP (TouchOSC Bridge, an `osc-js` relay, a small Node script),
or any `{ subscribe }` transport. It decodes messages and bundles (flattened;
time tags are ignored) and all OSC 1.0 argument types, and publishes one event
per numeric or boolean argument. Bad packets are dropped, counted (`dropped`)
and reported (`onError`). `encodeOscMessage` and `encodeOscBundle` are there for
tests.

`surface.connect(input)` routes either input into `handle`. The returned
function or `surface.dispose()` disconnects.

There is no keyboard adapter, because your page decides when a key is a
shortcut, a note or typing. Hand the surface the keys you want mapped:

```ts
window.addEventListener('keydown', (event) => {
  if (event.repeat || typing(event.target)) return
  const taken = surface.handle(triggerEvent({ kind: 'key', code: event.code }, true))
  if (taken.consumed) event.preventDefault()
})
```

A key is a button: a press toggles an on/off target, fires an action, and sets a
continuous target to the top of its span (learn it with `{ mode: 'toggle' }` to
flip between the ends). A table holds one source per target, so if a target
should answer to both a key and a knob, use two surfaces over the same resolver.

## React (`./react`)

- `useControlSurface(surface, { events })` returns `{ mappings, learning,
lastEvent, beginLearn, cancelLearn, map, unmap, unmapSource, update, replace,
clear, mappingFor, set, release, releaseAll, serialize, load }`. It re-renders
  on table and learn changes, and on every event with `events: true`.
- `useLearn(surface, target)` returns `{ armed, busy, mapping, label, begin,
cancel, toggle, unmap }` for one row of a mapping panel. `label` is the
  binding's `describeSource`; `toggle` is the Learn/Cancel button.

Both render on the server.

The kit's device views mark their parts so you can draw a mapping overlay and
find the target from the element clicked: `DeviceChainView` writes
`data-lm-strip` on its list and `data-lm-insert` on each item; `DevicePanel` and
`DevicePlate` write `data-lm-device` on their frame, `data-lm-param` on each
knob and `data-lm-power` on the power switch.

## Limits

- No MIDI feedback to controllers (LED rings, motor faders), except the Push 2
  and 3 driver ([push](./push.md)).
- OSC bundle time tags are not scheduled.
- No `momentary` mode (on while held).
- Program change and polyphonic aftertouch give no control events.
