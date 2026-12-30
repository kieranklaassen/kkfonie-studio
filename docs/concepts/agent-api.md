# Agent control and rails

A language model can run the mixer through tools. Each tool has a JSON
Schema, and the result and state come back as JSON. Safety rails sit between
the model and the sound: loudness ceilings, ducking under the voice, no
sudden silence or startle, and consent. A tool call cannot get past them.

`AgentController` is the one object you use. The full tables of tools,
intents, rails, results and snapshots are in [agent-api.md](../agent-api.md).

```mermaid
flowchart TB
  LLM["Model"] -->|"call(name, args, { author })"| CTRL
  subgraph CTRL["AgentController"]
    SCHEMA["JSON Schema validation"] --> CONSENT["consent · rate limit"] --> PLAN["tool.plan(args)<br/>rails → score operations + effects"]
  end
  PLAN -->|"document.apply(op, { author: agent, label })"| DOC["ScoreDocument<br/>validated · logged · undoable"]
  PLAN -->|effects| HOOKS["session hooks<br/>(sections, pace, dip)"]
  PLAN -->|effects| ENG["Engine<br/>(fade_out, device ranges)"]
  DOC -->|loadScore| ENG
  CTRL --> AUDIT["AgentAuditLog<br/>applied · rejected · dry-run"]
  ENG --> SNAP["snapshot() ≤ 2 KB<br/>diffSince(cursor)"]
  SNAP --> LLM
```

## One path for every call

```ts
import {
  AgentController,
  ScoreDocument,
  createEngine,
  loadScore,
} from '@kieranklaassen/kkfonie-studio'

const engine = createEngine({ context })
const document = ScoreDocument.parse(json, { devices: engine.devices })
loadScore(engine, document)

const agent = new AgentController({
  engine,
  document,
  roles: { voice: 'voice', music: 'music', ambience: 'ambience', ducker: 'voice-duck' },
  library: tracks, // { id, title, intensity, camelot, durationSec, url }
  session: { extendSection, advanceSection, setBreathPace, isSpeaking, describe }, // what the score does not know
  rails: { maxShortTermLufs: -16 },
})

realtimeSession.update({ tools: agent.toOpenAiTools() }) // or toAnthropicTools()
const result = agent.call(
  'set_music_volume',
  { level: 3 },
  { author: { kind: 'agent', id: 'coach' } },
)
// → { ok: true, tool, result: { level: 1 }, operations: [{ seq, type: 'strip.set' }],
//     rails: [{ rail: 'range', action: 'clamped', requested: 3, applied: 1, message }], dryRun: false }
agent.snapshot() // { cursor, atSec, transport, music, levels, meters, voice, devices, recent }
agent.diffSince(cursor) // only what changed since the model last looked
agent.undo(result.callId)
```

`call` is synchronous. It checks the schema, consent and the tool's rate
limit, applies the rails, turns the call into score operations and effects,
and applies them through `ScoreDocument.apply` with the agent as author.
If a later step fails, the operations are rolled back. Every call leaves an
`AuditEntry`. With `dryRun: true` nothing is applied and `result.compiled`
shows what would be.

## Tools

- One tool per score operation type (`OPERATION_TYPES`), named in snake case
  (`clip.replaceFrom` becomes `clip_replace_from`). Structural operations
  need the `structure` consent scope, arrangement edits need `arrange`, and
  parameter changes need none (`grantConsent`, `revokeConsent`).
- Intents act on roles (the voice, music, ambience, breath guide and ducker)
  or on your session hooks: `set_music_volume`, `set_ambience`, `duck`,
  `more_space`, `steer_music { calmer | stronger | more-intense | change |
brighter | darker }`, `set_intensity`, `match_key`, `extend_section`,
  `advance_section`, `set_breath_pace`, `fade_out`, plus `get_state` and
  `undo`. A tool is listed only when something can carry it out
  (`listTools()`).
- Intensity has three steps: 1 grounding, 2 settled, 3 active. `calmer`
  steps down and `stronger` up. The next track is picked at the new
  intensity with a compatible Camelot key, then any at that intensity, then
  a neighbour. The sounding clip fades over `STEER_CROSSFADE_SECONDS` (4) and
  the new tracks follow; the result reports `boundaryShiftSec`.

## Rails

The defaults suit a listener on earphones. You can override each field.

| Rail                   | Default                                                                       |
| ---------------------- | ----------------------------------------------------------------------------- |
| Fader range            | 0 to 1                                                                        |
| Loudness ceiling       | −14 LUFS short-term and −1 dBTP, with a LUFS meter installed; clamp or refuse |
| Gain slew              | 1.0 per second per parameter                                                  |
| While the voice speaks | no mute, no level under 0.25, no solo of others, no removal                   |
| No silence             | no mute or removal of music or ambience (fade instead); no empty steer        |
| Rate limits            | per tool, with `retryAfterMs`                                                 |
| `extend_section`       | at most 300 s per call, and 900 s in all when the session gives no headroom   |
| `fade_out`             | 2 to 30 s                                                                     |

A clamp is a `RailNote` in the result and in the audit entry, with the value
asked for. The call can still be undone.

## The snapshot

`snapshot()` is at most 2 KB: transport, the session's own description, now
playing and up to 3 upcoming, levels, meters, voice state, up to 12 devices
and the last 6 calls. `setCadence(ms)` and `onSnapshot` push it on a timer.
`diffSince(cursor)` returns only what changed.

## Sharing parameters

A hand on a control takes a parameter and keeps it until released
([automation](./automation.md#the-override)). A `ControlSurface` does this for
MIDI and OSC. An agent writes through the score, so the score's rule (route
over lane over static value) decides what you hear.

## Try it

Run `pnpm playground` and open the Agent console. It lists every tool, takes
JSON arguments, calls or dry-runs, and shows the result, snapshot and
operation log while the mixer follows.

The same operations are what a model writes when it makes a whole score
ahead of time. Render it with `renderScore`, then load it live and edit it
with the same tools.
