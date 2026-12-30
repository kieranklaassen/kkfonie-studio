# The session grid

The session grid is a table of clip slots: one column per audio track, one row
per scene. You launch a slot and its clip starts on the next bar. You launch a
scene and the whole row starts. Follow actions chain slots into each other.
Every launch is an operation on the [score](./score.md), so the arrangement
shows what you played and undo takes a launch back.

```ts
import { createEngine, loadScore, ScoreDocument, Session } from '@kieranklaassen/kkfonie-studio'

const engine = createEngine({ context: new AudioContext() })
const document = ScoreDocument.parse(json, { devices: engine.devices })
loadScore(engine, document)

const session = new Session({ document, engine }) // quantises on the document's tempo map
session.launchScene('verse') // every slot in the row, on the next bar
session.launchSlot('kick-chorus') // one slot; the track's playing slot ends on the same line
session.stopAll() // on the next bar
document.undo() // the launch never happened
```

## Model

```
Score (format 3)
├─ transport.quantize: LaunchQuantize          global launch grid, default 'bar'
├─ tempo[]                                     the TempoMap the grid quantises on
├─ scenes[]  { id, name }                       rows
└─ slots[]   { id, track, scene, clip: SlotClip | null, quantize?, launchMode, legato, follow? }
                                                one per audio track × scene

SlotClip         Clip without `id` and `startSec`: sourceId, offsetSec, durationSec, fades,
                 fadeCurve, gainDb, loop?, warp?, semitones?, reversed?, chance?, pan?, lowpassHz?, spaceDb?
LaunchQuantize   'none' | 'bar' | 'beat' | n (bars) | { seconds }
LaunchMode       'trigger' | 'gate' | 'toggle'
ScoreFollowAction { a, b: FollowActionKind, chance (P of A), time?: { unit: 'bars' | 'seconds', value } }
FollowActionKind 'none' | 'stop' | 'again' | 'previous' | 'next' | 'first' | 'last' | 'any' | 'other'
SlotState        'empty' | 'stopped' | 'queued' | 'playing' | 'recording'
```

A cell with no slot is empty, and a scene launch leaves that track alone. A slot
with `clip: null` is a stop button: launching it, or its scene, stops the track.
`recording` is reserved; the runtime never enters it yet.

Validation checks that a slot's track is an audio track, its scene exists, its
cell is unique, its clip's source exists, and its settings are well formed.
Older documents migrate with `migrateScore` ([score](./score.md#functions)).

### Operations

| Operation            | Effect                                                                            |
| -------------------- | --------------------------------------------------------------------------------- |
| `transport.quantize` | `{ quantize }`: the global launch grid                                            |
| `scene.add`          | `{ scene, index? }`                                                               |
| `scene.remove`       | `{ id }`: takes the scene's slots with it; undo puts them back                    |
| `scene.move`         | `{ id, index }`                                                                   |
| `scene.rename`       | `{ id, name }`                                                                    |
| `slot.add`           | `{ slot, index? }`: the cell must be a free audio track × scene                   |
| `slot.remove`        | `{ id }`                                                                          |
| `slot.update`        | `{ id, patch }`: cell, clip, `quantize` or `follow` (`null` clears), mode, legato |

`track.remove` takes the track's slots with it. `source.remove` is refused while
a slot clip uses the source. None of these fold into one undo step.

## Launches are arrangement clips

A launch puts a clip on the track's arrangement lane. There is no separate
session lane.

- A launch is `clip.add` at the quantised time, with id `'<slot>@<n>'`. A
  looping clip is placed `openEndSec` long (default 3600 s), that is, until
  stopped. A one-shot gets its own length.
- A stop is `clip.trim` to the stop time, or `clip.remove` if the clip had not
  started. A scene launch or stop-all is one `batch`. Every launch is one undo
  step.
- A stop also fades the voice that is already sounding on the track: over the
  clip's `fadeOutSec`, or 5 ms when it has none.

What follows from that:

- Undo removes the placed clip and silences it at once. Redo puts the clip back
  as a plain arrangement clip; the session no longer tracks it.
- Transport stop, seek or a loop change trims every open launch at the playhead
  (one that never started is withdrawn) and clears the session's state. Pause
  keeps them. Seeking back into a placed clip plays it as arrangement audio
  while the slot reads `stopped`.
- With the transport loop on, launches quantise inside the pass, a grid line
  past the loop end wraps into the next pass, and placed clips replay every
  pass. Run a session with the loop off.
- An immediate launch (`'none'`, or a grid line already reached) is placed
  `immediateLeadSec` (default 50 ms) ahead of the playhead, because the
  scheduler skips a start that is already behind it.

## Quantisation

`quantizeLaunch(tempo, sec, grid)` returns the next grid line at or after `sec`.
The session uses the document's tempo map unless you pass `tempo`.

- `'bar'` and `'beat'`: `TempoMap.quantize`.
- A number `n`: the next multiple of `n` bars from zero.
- `{ seconds }`: the next multiple of that period.
- `'none'`: now.

The grid comes from the call's `quantize`, else the slot's, else the score's
`transport.quantize`. A launch 300 ms before the bar starts on the bar.

`followTimeSeconds(tempo, fromSec, { unit, value })` turns a follow time into
seconds: bars are counted on the tempo map from the launch, seconds pass
through. Without a `time`, the follow time is the clip's `durationSec`.

## Launch modes, legato, one clip per track

- `trigger`: press launches. Pressing a playing slot restarts it on the next
  grid line. Release does nothing.
- `gate`: press launches, `releaseSlot` stops, both quantised. A release
  before the start withdraws the launch.
- `toggle`: press launches when stopped (or when a stop is already placed), and
  stops when queued or playing.
- One clip per track: launching a slot withdraws the track's queued launch and
  trims its playing one to the new start.
- Legato: the new clip starts at the position the old one had reached (modulo
  the old clip's `durationSec` while it loops), wrapped into the new clip if it
  loops. A one-shot with nothing left only stops the old slot. A looping launch
  carries the slot's region as `loopStartSec` and `loopEndSec`.

## Follow actions

Follow actions run on the scheduler tick, `lookaheadSec` (default 0.5 s) before
the follow time. `drawFollowAction({ a, b, chance }, random)` picks A with
probability `chance` (pass a seeded `random` in tests).
`resolveFollowAction(kind, slot, column, random)` resolves it against the
column: the track's slots that hold a clip, in scene order.

| Kind                | Outcome                                                        |
| ------------------- | -------------------------------------------------------------- |
| `none`              | keep playing; the follow time comes round again                |
| `stop`              | stop at the follow time                                        |
| `again`             | restart the slot                                               |
| `previous` / `next` | the neighbour in the column, wrapping                          |
| `first` / `last`    | the column's ends                                              |
| `any`               | a random slot in the column, this one included                 |
| `other`             | a random slot in the column except this one (`again` if alone) |

A follow launch is placed exactly at the follow time, with no quantisation, and
stops the current slot there, so chains have no gaps. Removing a slot while it
plays leaves its clip sounding and drops its follow action.

## Runtime API

| `SessionOptions`   | Default        | What it does                                                    |
| ------------------ | -------------- | --------------------------------------------------------------- |
| `document`         | required       | The `ScoreDocument` the grid edits                              |
| `engine`           | none           | Without it the session only edits the document; you call `tick` |
| `tempo`            | the document's | A `TempoMap` to quantise on instead                             |
| `random`           | `Math.random`  | Draws for follow actions, in [0, 1)                             |
| `lookaheadSec`     | 0.5            | How early a follow action is evaluated                          |
| `immediateLeadSec` | 0.05           | How far ahead an immediate launch is placed                     |
| `autoStart`        | true           | A launch starts a stopped transport                             |
| `openEndSec`       | 3600           | Length of a looping launch until it is stopped                  |
| `author`           | the document's | Who launches and stops are logged as                            |

- `launchSlot(id, { quantize? })`, `releaseSlot(id)`, `launchScene(id)`,
  `stopSlot(id)`, `stopTrack(trackId)`, `stopAll()`, `setQuantize(grid)`.
- `status(slotId)` returns `{ state, clipId, startSec, endSec, stopping,
followAtSec }`. Also `statuses()`, `cellState(track, scene)`,
  `trackStatus(track)` (`{ playing, queued }`), `tracks()`, `quantize`,
  `tempo`, `score`, `version`.
- `onChange(listener)` fires after launches, stops, state changes on a tick, and
  document changes. `tick(positionSec)` runs one evaluation by hand; with an
  engine, `Scheduler.onTick` drives it. `dispose()`.

`Scheduler.onTick(listener)` gets `{ position, timelineSec, reason }` after every
pass, where `reason` is `timer`, `start`, `seek`, `loop`, `refresh`, `register`
or `manual`.

### React (`./react`)

`useSession(session)` returns `{ scenes, tracks, cells[scene][track], statuses,
quantize, version, launchScene, launchSlot, releaseSlot, stopSlot, stopTrack,
stopAll, setQuantize }`. `useSlot(session, id)` returns `{ slot, status, state,
playing, queued, stopping, launch, release, stop }`.

## Limits

- Warped slot clips play warped only on a `StretchTrack`: mark the audio track
  `stretch: true` and give `loadScore` a `createStretch` factory
  (`signalsmith-stretch`). Without it they play unwarped.
- No recording into slots.
- No scene tempo or time signature, clip launch offsets or velocity. To launch
  from a controller, register an action that calls `launchSlot` or
  `launchScene` ([control surface](./control-surface.md#targets)).
