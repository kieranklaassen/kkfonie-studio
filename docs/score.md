# The score

The score is a JSON document that holds a whole mix: tracks, clips, devices,
automation, modulation and the session grid. You change it with operations,
every operation is logged with who made it, undo and redo come for free, and a
`ScoreRenderer` makes a live `Engine` follow it.

```ts
import {
  createEngine,
  createScore,
  defaultStrip,
  loadScore,
  masterDestination,
  ScoreDocument,
} from '@kieranklaassen/kkfonie-studio'

const engine = createEngine({ context: new AudioContext() })
const document = new ScoreDocument(createScore({ id: 'song', name: 'Song' }))
const renderer = loadScore(engine, document) // the engine follows the document from now on

document.apply({
  type: 'track.add',
  track: {
    kind: 'live',
    id: 'voice',
    name: 'Voice',
    destination: masterDestination(),
    strip: defaultStrip(),
  },
})
document.apply({ type: 'strip.set', owner: 'voice', param: 'level', value: 0.6 })
document.undo() // back to 1

await renderer.whenIdle()
renderer.liveInput('voice').attach(stream) // live audio is yours; the score only declares the track

localStorage.setItem('score', document.serialize())
const again = ScoreDocument.parse(localStorage.getItem('score')!, { devices: engine.devices })
```

Live input and the phase of an `external-phase` modulator stay live: the score
declares them and your app drives them.

## Schema (`format: 3`)

Time is in seconds; the tempo map is a view on them. You choose every id;
`'master'` is reserved. Track, element track, group and return ids share one
namespace (they are also the engine names). Device instance ids share another.
Clip ids are unique per track.

```
Score
├─ format: 3, id, name
├─ meta?       JsonObject                              your app's own annotations
├─ transport.loop { enabled, lengthSec | null }       null = no end
├─ transport.quantize: LaunchQuantize                 session launch grid, default 'bar'
├─ transport.seed?: number                            what every clip chance is drawn from; absent = 0
├─ tempo[]     TempoSegment { atSec, bpm, beatsPerBar? }  ascending, first at 0 → engine.tempo (TempoMap)
├─ master { level, inserts: ScoreDevice[] }
├─ sources[]   { id, url?, durationSec?, analysis?, meta? }  what clips reference
├─ tracks[]    kind 'audio' | 'live' | 'instrument'
│    { id, name, destination, strip, …
│      audio:      lookaheadSec?, preloadSec?, stretch?, clips: Clip[]   stretch → StretchTrack (needs createStretch)
│                  loopLengthSec?   the track's own loop: clips and lanes repeat at it, whatever the transport's loop does
│      live:       (declared only, audio attached by the app)
│      instrument: device: ScoreDevice (a NoteDevice in the registry) }
├─ elementTracks[] { id, name, destination, lookaheadSec?, preloadSec?, clips: Clip[] }
│                  streamed beds (ElementTrack): no strip, clips need a source with a url
├─ groups[]    { id, name, destination, strip }        summing strips; a forest
├─ returns[]   { id, name, destination, strip, device: ScoreDevice }
├─ lanes[]     { id, target: ParamTarget, defaultValue?, breakpoints: Breakpoint[] }
├─ modulators[] { id, kind: 'lfo' | 'random' | 'macro' | 'external-phase', … }
├─ routes[]    { id, source: modulatorId, target: ParamTarget, depth, polarity }
├─ scenes[]    { id, name }                            session grid rows
└─ slots[]     { id, track, scene, clip: SlotClip | null, quantize?, launchMode, legato, follow? }

ScoreDestination  { kind: 'master' } | { kind: 'group', id }
ScoreStrip        { level, pan, inputGain, mute, solo, soloSafe, inserts: ScoreDevice[], sends: ScoreSend[] }
ScoreDevice       { id, deviceId (registry id), preset?, params: { name: number }, bypass, state?, tuning? }
ScoreSend         { target: returnId, level: number | null }   null = direct connection
ParamTarget       { kind: 'strip', owner: id | 'master', param: 'level' | 'pan' | 'inputGain' }
                | { kind: 'device', device: instanceId, param: name }
Clip              the core `Clip` record (id, sourceId, startSec, offsetSec, durationSec, fades, gainDb, loop?, loopStartSec?, loopEndSec?, warp?, semitones?, muted?, reversed?, chance?, turns?, pan?, lowpassHz?, spaceDb?, meta?)
Breakpoint        the core `Breakpoint` (timeSec, value, curve?)
```

A device's parameters are the descriptor defaults, then the named `preset`,
then `params`. Unknown params are ignored when rendering and reported by
`validateScore(score, { devices })`.

`meta` on a clip, a source or the document is any plain JSON object your app
wants saved and undone with the mix (a display name, a colour, a key). The
library checks it is JSON, stores it with sorted keys and never reads it. A
change to `meta` alone does not touch the audio graph.

### Clips

| Field                          | What it does                                                                                                                                                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `muted: true`                  | The clip keeps its place and never starts. Muting a sounding clip stops it.                                                                                                                                             |
| `chance` (0 to 1)              | The clip sounds on that share of the loop's passes, the same passes every time for one `transport.seed` ([time](./concepts/time.md)).                                                                                   |
| `turns: { sourceIds, every? }` | Plays `sourceIds[floor(pass / every) % sourceIds.length]` each time its start comes round (at most 64). Audio tracks only. `source.remove` refuses while turns name a source; `clip.update` with `turns: null` ends it. |
| `reversed: true`               | Plays its slice of the source backwards on an audio track. Fades stay where they are. `mirrorSlice` and `reversedSourceSec` give the mapping as numbers, for drawing.                                                   |
| `pan` (−1 to 1)                | Pan of this clip alone, ahead of the track's pan.                                                                                                                                                                       |
| `lowpassHz`                    | A low-pass on this clip alone.                                                                                                                                                                                          |
| `spaceDb`                      | How much of the clip goes into the track's room, in dB against its level after `gainDb`.                                                                                                                                |

A clip with `pan`, `lowpassHz` or `spaceDb` is placed: on an audio track it gets
its own trim, low-pass and panner, so two clips of one source on one track can
sit in different places at once, and its `gainDb` goes down to −60 dB instead
of ±12 dB. Changes to a placed clip's `pan`, `lowpassHz`, `spaceDb` or `gainDb`
are heard while it plays (level and send glide over 40 ms). A clip that becomes
placed while it plays takes its place at its next start. In `clip.update`,
`null` removes a placement field; `pan: 0` keeps the clip placed. Stretch and
element tracks play placed clips unplaced.

### The room

Every audio track has a room that placed clips send into. All tracks of an
engine use the same impulse, so they sound like one room. The room sits ahead
of the strip, so inserts, fader and mute act on it. A sound at 0 dB in the low
mids (150 Hz to 1.5 kHz) comes back as loud as it went in.

Set it with `createEngine({ space })` and change it while playing with
`engine.setSpace(options)`. `engine.space` is the current room;
`engine.spaceImpulse()` its impulse. An offline engine takes the same options.

| `SpaceOptions` | Range             | Default | What it does                                                   |
| -------------- | ----------------- | ------- | -------------------------------------------------------------- |
| `decaySec`     | 0.1 to 30         | 5       | Seconds for the tail to fall 60 dB                             |
| `predelaySec`  | 0 to 0.5          | 0.02    | Silence before the tail                                        |
| `attackSec`    | 0 to 0.5          | 0.04    | How long the tail takes to swell in                            |
| `brightHz`     | 200 to 20,000     | 7000    | Where the tail's top end starts                                |
| `darkHz`       | 100 to `brightHz` | 900     | Where the top end has fallen to by `decaySec`                  |
| `lowCutHz`     | 0 to 1000         | 160     | Below this the tail is thinned                                 |
| `seed`         | 0 to 2³²−1        | 0x5eed  | The same seed is the same room                                 |
| `levelDb`      | −24 to 12         | 0       | How loud the room comes back                                   |
| `grain`        | 0 to 1            | 0       | Smooth noise at 0, separate echoes (120 a second) at 1         |
| `driveDb`      | 0 to 36           | 0       | Saturation ahead of the room, level held for a steady −18 dBFS |
| `driftCents`   | 0 to 50           | 0       | How far the tail wanders in pitch, either way                  |
| `driftHz`      | 0.05 to 8         | 0.5     | How fast it wanders                                            |

A change to only `levelDb`, `driveDb` or the drift is ramped in place. Any other
change builds a new room, takes over the sends, and lets the old one ring out.
`spaceColour`, `spaceDrift`, `spaceDriveGains` and `grainEchoesPerSec` return
the same numbers for a drawing or a test.

When you turn a clip down, its track's room is turned down with it
(`SpaceRoom.tilt`), so the tail does not hang at the old level. A shared room
(`createEngine({ sharedSpace: true })`, one convolver per destination) is not
turned: there a clip, fader or mute that comes down leaves the room ringing.

`createEngine({ spaceKernel: true })` convolves rooms in WebAssembly on the
audio thread (`SpaceKernel`) instead of a `ConvolverNode` each, at a tenth of
the cost or less. It needs a live context on a cross-origin isolated page;
elsewhere the engine uses the browser's node. Untested in Safari and Firefox.

### Functions

- `createScore({ id, name })`: an empty document.
- `validateScore(input, { devices? })` returns `ScoreIssue[]` (path and
  message). `assertValidScore` throws `ScoreValidationError`.
- `parseScore(json | object, { devices? })`: migrate, validate, normalise.
- `serializeScore(score)`: stable output (canonical field order, clips sorted
  by start, defaults like `curve: 'linear'`, `loop: false`, `muted: false`,
  `reversed: false` and empty `meta` dropped), so equal documents diff cleanly.
- `migrateScore(raw)`: `1 → 2` adds `elementTracks: []` and the default tempo
  (120 BPM); `2 → 3` adds `scenes: []`, `slots: []` and
  `transport.quantize: 'bar'`. Newer formats throw.
- Lookups: `findTrack`, `findElementTrack`, `findGroup`, `findReturn`,
  `findStripHost`, `stripHosts`, `allDevices`, `findDevice`, `targetKey`,
  `normaliseTempo`, `sameTempo`, `findScene`, `findSlot`, `slotAt`.

## Operations

An operation is a plain JSON record with a `type`. `apply(score, op)` is pure
and returns a new score. `invert(score, op)` gives the undo against the state
before; `applyWithInverse` does both. An operation that does not fit throws
`ScoreOperationError` and changes nothing.

| Group                                                             | Operations                                                                                                                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Document                                                          | `score.rename`, `score.setMeta` (`patch`: a value sets an entry of `meta`, `null` removes it), `transport.loop`, `transport.seed`, `tempo.set`                                             |
| Sources                                                           | `source.add`, `source.update` (`url`, `durationSec`, `analysis`, `meta`; `null` clears), `source.remove` (refused while a clip uses it)                                                    |
| Tracks                                                            | `track.add`, `track.remove`, `track.move`, `track.loop` (`lengthSec`: an audio track's own loop length, `null` for the transport's loop)                                                   |
| Element tracks                                                    | `elementTrack.add`, `elementTrack.remove`, `elementTrack.route`, `elementTrack.setClips`                                                                                                   |
| Groups                                                            | `group.add`, `group.remove` (members re-route to where it fed), `group.move`                                                                                                               |
| Returns                                                           | `return.add`, `return.remove` (sends to it are dropped), `return.move`                                                                                                                     |
| Strips (any track/group/return; `'master'` for level and inserts) | `strip.rename`, `strip.route`, `strip.set` (level/pan/inputGain), `strip.mute`, `strip.solo`, `strip.soloSafe`                                                                             |
| Clips                                                             | `clip.add`, `clip.remove`, `clip.move`, `clip.trim`, `clip.update`, `clip.replaceFrom` (drop every clip from `fromSec` on and add new ones)                                                |
| Devices (by instance id)                                          | `device.add`, `device.remove`, `device.move`, `device.setParam`, `device.setParams` (`null` clears), `device.preset`, `device.bypass`, `device.setState` (`null` clears), `device.replace` |
| Sends                                                             | `send.add`, `send.remove`, `send.set`                                                                                                                                                      |
| Lanes                                                             | `lane.add` (one per parameter), `lane.remove`, `lane.setBreakpoints`, `lane.addBreakpoint`, `lane.removeBreakpoint`                                                                        |
| Modulators                                                        | `modulator.add`, `modulator.remove` (routes go with it), `modulator.update`                                                                                                                |
| Routes                                                            | `route.add`, `route.remove`, `route.update`                                                                                                                                                |
| Session grid ([session](./session.md))                            | `transport.quantize`, `scene.add`, `scene.remove` (its slots go with it), `scene.move`, `scene.rename`, `slot.add`, `slot.remove`, `slot.update`                                           |
| Composite                                                         | `batch { ops, label? }`: one step; its inverse is the reversed inverses                                                                                                                    |
| Whole document                                                    | `score.replace { score, label? }`: a restored version, validated on apply; the inverse holds the previous document                                                                         |

Removals take what hangs off them: a track takes its lanes, routes and session
slots, a group re-routes its members, a return drops the sends to it, a device
drops its lanes and routes, a modulator its routes, a scene its slots. Undo puts
every piece back where it was.

`device.replace { id, device }` puts another device in place of one. An insert
keeps its place in the chain; an instrument track or a return gets the new
device and keeps its strip. Lanes and routes on the old device go with it and
come back on undo, unless the new one has the same `id` and registry device, in
which case they stay. `patchInstrumentOps` ([factory](./factory.md)) uses it to
load an instrument preset as one undo step.

`device.setState { device, state }` stores what a device holds besides its
parameters in `ScoreDevice.state`: opaque text only the device reads, such as a
hosted plug-in's chunk as base64 ([native](./native.md)). A device is created
from its state with its `params` on top.

`ScoreDevice.tuning` is the tuning an instrument plays in, as a patch has it
([tunings](./tuning.md)). The score only stores it; whoever plays the notes
tunes them with `tuningOf` and `tuneKey`.

`OPERATION_TYPES` lists the vocabulary, `isOperation` recognises a record, and
`describeOperation` gives a short label for a history list.

### A whole mix on one desk

`deskOperations(score, { desk: 'iron-desk', params })` returns the operations
that put a whole score on one console: a desk strip last on every track and
group, and the desk's sum first on the master. `DESKS` lists the desks
(`iron-desk`, `valve-desk`, `punch-desk`, `glue-desk`, `broadcast-desk`,
`cassette-desk`, `club-mixer`). Each strip has instance id `deskDeviceId(owner)`,
a `place` (0 channel, 1 group, 2 sum) and a `strip` number from 1 to 32 that
sets how far its parts drift. Pass `null` instead of a desk to remove it all.

- Applying the same desk again adds strips for new tracks and leaves the rest
  alone. It returns no operations when nothing changes.
- Another desk replaces the current one strip by strip with `device.replace`.
- `deskOf(score)` says which desk a score is on.

Apply them as one `batch` for one undo step.

## Log and history

`OperationLog` is append-only. Every `apply`, `undo` and `redo` adds an entry
`{ seq, op, inverse, author, atMs, kind, ref?, gesture?, label? }`, where
`author` is `{ id, kind: 'human' | 'controller' | 'agent' | 'automation' |
'system' }` ([arbitration](./arbitration.md)). Undo appends the inverse with a
`ref` to the entry it undoes, so the log is a full record. Full snapshots
every `checkpointEvery` entries (default 50) make `scoreAt(seq)` fast.
`serializeLog` and `parseLog` round-trip it.

`History` holds the undo and redo stacks. `ScoreDocument` ties score, log and
history together and calls `onChange` listeners.

| `ScoreDocumentOptions` | Default                          | What it does                                                 |
| ---------------------- | -------------------------------- | ------------------------------------------------------------ |
| `author`               | `{ id: 'local', kind: 'human' }` | Who `apply`, `undo` and `redo` are by                        |
| `now`                  | `Date.now`                       | Wall clock in milliseconds                                   |
| `coalesceWindowMs`     | 500                              | Untagged operations closer than this fold into one undo step |
| `limit`                | 500                              | Undo depth; the oldest steps fall off                        |
| `checkpointEvery`      | 50                               | Log entries between full snapshots                           |

`document.apply(op, options)` takes `author`, `atMs`, `gesture`, `label` and
`history`. `document.load(score | json)` replaces the document,
`canUndo`/`canRedo` say what is possible.

### Undo granularity for continuous gestures

A fader drag, knob turn, clip drag or lane stroke is one undo step.
Operations with the same target (`strip.set` on one strip parameter,
`device.setParam` on one device parameter, `send.set`, `clip.move`,
`clip.trim`, `lane.setBreakpoints`, `modulator.update`, `route.update`) from the
same author fold together:

- Tagged: `document.apply(op, { gesture: 'drag-42' })`. Operations with the same
  id fold whatever their timing. A new id, or a tagged operation after an
  untagged one, starts a new step.
- Untagged: operations within `coalesceWindowMs` of the last one fold.
- `document.endGesture()` (pointer up, the end of an agent's turn) and any undo
  or redo end the step.

Undo goes back to where the hand started; redo to where it let go. Add, remove,
route, mute, preset and batch never fold on their own.

Operations with the same `gesture` id from the same author join one step even
when their types or targets differ. A painted stroke that adds a clip, stretches
it and changes its neighbours' fades undoes in one go. Untagged operations never
join, so two quick edits stay two steps. If your UI knows when a pointer goes up,
tag gestures instead of relying on the window.

`document.apply(op, { history: false })` applies, logs and renders the operation
without making it an undo step, and leaves the redo stack alone. Use it for
facts your app learns, such as a decoded file's real length. It has to commute
with the steps on the stacks: change only fields no undoable step writes.

The `Arbiter` ([arbitration](./arbitration.md)) decides between human, agent
and automation on top of this. `VersionHistory` ([versions](./versions.md))
saves named snapshots that restore as one `score.replace` step.

## Rendering: the graph follows the document

`loadScore(engine, scoreOrDocument, options)` installs a `ScoreRenderer`, one
per engine (`scoreRendererOf(engine)`, `unloadScore(engine)`). Given a document
it renders on every change, folding bursts into one pass. Given a plain score it
renders once. `renderer.render(score)` runs one pass at a time, and
`whenIdle()` resolves when the engine matches the last request. The renderer
validates against the device registry first, so an unknown device or preset
never leaves the engine half changed.

The renderer diffs the last rendered score against the next and makes the same
calls you would make by hand (`addGroup`, `addAudioTrack`, `strip.connectTo`,
`setLevel`, `addInsert`, `clips.set`, and so on). Defaults are never written,
so an untouched strip creates no nodes.

| `ScoreRendererOptions` | Default                         | What it does                                                                                      |
| ---------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------- |
| `devices`              | the engine's registry           | Where devices are created from                                                                    |
| `createStretch`        | none                            | `SignalsmithStretch` factory for tracks with `stretch: true`; without it such a track is an error |
| `stretchConfigure`     | none                            | Quality and block settings for every stretch node                                                 |
| `createElementSource`  | an `<audio>` element per source | How an element track streams a source                                                             |
| `resolveSource`        | the source's `url`              | What the `SampleStore` decodes for a source; `undefined` leaves it to you                         |
| `onError`              | rethrow                         | Gets failures of renders a document change started                                                |
| `instrumentTailSec`    | 10                              | How long a replaced instrument stays wired so its release rings out                               |

Handles: `renderer.audioTrack(id)`, `stretchTrack(id)`, `clipTrack(id)`,
`liveInput(id)`, `instrument(id)`, `group(id)`, `elementTrack(id)`,
`returnTrack(id)`, `device(instanceId)`, `lane(id)`, `modulator(id)`,
`rendered`.

When an instrument track's device is replaced, the track stays: its strip,
inserts, sends and handle are kept, held notes are released, and the old
instrument rings for `instrumentTailSec`. A `StatefulDevice` given a new
`state` loads it, then gets the document's parameter values again; `whenIdle()`
waits for that.

### Parameter ownership

On one parameter, routes beat lanes, and lanes beat the static value. Routes
(`ModMatrix`) use the lane as their base if there is one, else the static
value. A parameter with a lane or a route belongs to it: `strip.set` on an
automated fader changes the document and the route's base but not the fader.
When the last lane or route goes, the parameter returns to the document's
value. A lane on a `NodeDevice` parameter is sample accurate (`LaneWriter`);
on other devices it runs through the matrix at control rate. Strip ranges for
modulation are `STRIP_PARAM_RANGES` (level 0 to 2, pan −1 to 1, inputGain 0 to
2). LFOs are anchored at audio-clock zero, so a re-render lands on the same
phase.

Routes alone (no lane) from `lfo` and `random` modulators onto a WASM device on
the stock processor (`isModulatedDevice`) are worked out on the audio thread by
the device itself (`device.modulate`), so they are smooth live and in an offline
render ([automation](./concepts/automation.md#a-device-that-moves-its-own-parameters)).
Add one `macro` or `external-phase` route, or a lane, and the whole parameter
goes back to the matrix. If you build devices yourself for a render, ask
`scoreDeviceModulations(score, deviceId)` what to pass
(`registry.create(id, context, { params, modulations })`).

### What stays live

- Live input: `kind: 'live'` tracks are created with strip, inserts, sends and
  routing. You attach the `MediaStream` or node with
  `renderer.liveInput(id).attach(...)`.
- External phase: you drive an `external-phase` modulator with
  `(renderer.modulator(id) as ExternalPhase).setPhase(p)`. Only its offset,
  depth and shape are in the document.
- Gestures in flight: apply operations as the gesture goes (they fold into one
  undo step), or write the engine directly and commit one operation on release.
  The `Arbiter` ([arbitration](./arbitration.md)) decides who wins.

### Bouncing a score

`renderScore(score, { durationSec, sampleRate, … })` renders the document on an
offline engine; `renderScoreStems` renders one file per track id. Live-input
and element tracks cannot render offline and are dropped first, with their
lanes and routes (`renderableScore`).

A render starts every strip at the score's value from the first sample: a muted
track is silent from the start, a soloed track is alone in the file, and a stem
is its track soloed. A playing engine eases to each value over 5 ms instead. A
bypassed device passes its input delayed by its reported latency
([render](./concepts/render.md#a-bypassed-device-and-an-aligned-strip)).

## Limits

- The score has no buses as destinations, no per-send lanes, no markers and no
  score-level presets.
