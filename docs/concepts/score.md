# The score as the source of truth

A score is one JSON document that holds a whole session: the arrangement,
devices, strip settings, sends, automation lanes, modulators and routes.
Every edit, from a hand, an agent or automation, is an `Operation` applied to
it. The live mixer and the offline renderer both play the same document, so
undo, versions, bounces and tests all come from one place.

```mermaid
flowchart LR
  UI[UI gestures] --> OPS
  AGENT["agent tools"] --> OPS
  OPS["Operation<br/>{ type, … }"] --> DOC["ScoreDocument<br/>score · OperationLog · History"]
  DOC -->|loadScore| ENG["Engine (live)"]
  DOC -->|renderScore| OFF["OfflineAudioContext"]
  DOC -->|serialize| JSON[(JSON, format 3)]
  LIVE["live input, gestures in flight"] -.bypass.-> ENG
```

```ts
import { ScoreDocument, loadScore, renderScore } from '@kieranklaassen/kkfonie-studio'

const document = ScoreDocument.parse(json, { devices: engine.devices })
const renderer = loadScore(engine, document) // the live graph follows the document
document.apply({ type: 'strip.set', owner: 'kick', param: 'level', value: 0.6 }, { author })
document.undo()
const bounce = await renderScore(document.score, { durationSec: 240 }) // the same document, offline
```

## What is in it

A `Score` (`format: 3`) has:

- the transport loop, launch quantisation and tempo map;
- `master` (level, inserts);
- `sources` (sample ids to URLs);
- `tracks`: `audio` with clips, `live` (declared only), `instrument` with a
  `NoteDevice`;
- `elementTracks`, `groups`, `returns`;
- one `strip` per track, group or return (level, pan, inputGain, mute, solo,
  soloSafe, inserts, sends);
- `lanes`, `modulators` (`lfo | random | macro | external-phase`) and
  `routes`;
- `scenes` and `slots` for the [session grid](./session-grid.md).

Ids are strings you choose and are also the engine names; `'master'` is
reserved. Devices are `{ kind, id, params, … }` through the registry. An
audio track may set `loopLengthSec` to loop at its own length
([time](./time.md#loops-of-their-own-length)). All times are seconds.

`parseScore` migrates older formats and `validateScore` checks a score
against a registry.

## What is not in it

- Live-input audio. The track is declared; your app attaches the stream.
- The phase of an `external-phase` modulator. Your app drives it.
- A gesture in progress. While a knob is held its value goes straight to the
  graph, and the operation lands when you let go.
- Meter readings and the transport position.

## Operations and undo

Each operation has a `type` such as `strip.set`, `clip.replaceFrom`,
`device.setParam`, `lane.addBreakpoint`, `scene.add`, `slot.update` or
`batch`, and an inverse. `ScoreDocument.apply` records it in the
`OperationLog` with `author: { id, kind: 'human' | 'agent' | 'system' }` and
a time. Undo adds the inverse to the log. `History` undoes one step per
gesture: a fader drag folds into one step by target and author, within a
gesture id or 500 ms. The full list is in [score.md](../score.md).

## How it renders

`loadScore` builds and updates the engine through the same public API an app
would call. A modulation route beats a lane, and a lane beats the static
value. Clip edits move boundaries instead of cutting what is sounding.

An agent's tool call is also `document.apply(op, { author: { id: 'coach',
kind: 'agent' } })`, so it is checked, logged and undoable before anything
plays ([agent-api](./agent-api.md)).
