# The session grid

The session grid is scenes by clip slots. A slot holds a clip and how to
launch it. Launching a slot puts its clip on its track at the next grid line
of the tempo map. A scene launches a whole row. Follow actions chain slots
together. The reference is [session.md](../session.md).

```ts
import { Session, ScoreDocument, createEngine, loadScore } from '@kieranklaassen/kkfonie-studio'

const engine = createEngine({ context })
const document = ScoreDocument.parse(json, { devices: engine.devices })
loadScore(engine, document)

const session = new Session({ document, engine }) // quantises on the document's tempo map
session.launchScene('verse') // every slot in the row, on the next bar
session.launchSlot('kick-chorus', { quantize: 'beat' }) // the track's playing slot ends on the same line
session.status('kick-chorus') // { state: 'queued' | 'playing' | 'stopped' | 'empty', clipId, startSec, endSec, stopping, followAtSec }
session.stopAll()
document.undo() // the launch never happened
```

## Launches are arrangement clips

A launch is a `clip.add` on the score at the quantised time, with the id
`<slot>@<n>`. A stop is a `clip.trim` to the stop line. So the grid plays
through the same path as the arrangement, and what you played is what the
arrangement now holds.

```mermaid
flowchart LR
  PRESS["launchSlot / launchScene"] --> Q["quantizeLaunch<br/>(tempo map · 'bar' | 'beat' | n | { seconds })"]
  Q -->|"clip.add { id: slot@n, startSec }"| DOC["ScoreDocument"]
  DOC -->|ScoreRenderer| TRACK["AudioTrack.clips"]
  TRACK -->|Scheduler window| GRAPH["source.start(when)"]
  STOP["stopSlot / stopAll"] -->|"clip.trim · voice fade"| DOC
  DOC -->|undo| DOC
```

- Undo removes the clip and silences it.
- A transport stop or seek trims every open launch to where the playhead was.
- A scene launch or stop-all is one `batch`, so one undo step.

## In the score

```
transport.quantize: 'none' | 'bar' | 'beat' | n (bars) | { seconds }   default 'bar'
scenes[]  { id, name }
slots[]   { id, track, scene, clip: SlotClip | null, quantize?, launchMode: 'trigger' | 'gate' | 'toggle', legato, follow? }
```

There is one slot per audio track and scene. A cell with no slot is empty,
and a scene launch leaves that track alone. A slot with `clip: null` is a
stop button. A `SlotClip` is a `Clip` without `id` and `startSec`. The
operations are `transport.quantize`, `scene.add`, `scene.remove`,
`scene.move`, `scene.rename`, `slot.add`, `slot.remove` and `slot.update`;
agents see them as `scene_add`, `slot_update` and so on.

## Launch modes and follow actions

- `trigger`: a press launches; a playing slot starts again.
- `gate`: a press launches; `releaseSlot` stops.
- `toggle`: a press launches or stops.

A track plays one clip at a time: a launch ends the track's queued and
playing launches. With `legato`, the new clip enters where the old one had
reached.

Follow actions are `stop`, `again`, `previous`, `next`, `first`, `last`,
`any` and `other`, with a chance between A and B and a time in bars or
seconds. They are worked out a tick ahead, so chains have no gaps. Without
an `engine`, a `Session` only edits the document.

## In React

`useSession(session)` gives scenes, tracks, `cells[scene][track]` with each
slot's state, `quantize`, and the launch controls. `useSlot(session, id)`
gives one cell. The playground has a small grid built on `useSession`
([react](../react.md)).

Slot clips play warped when their track has `stretch: true`
([time](./time.md#tempo-warping-and-key)). Recording into slots, scene tempo,
launch offsets, velocity and MIDI mapping of the grid are not built yet
([session.md](../session.md)).
