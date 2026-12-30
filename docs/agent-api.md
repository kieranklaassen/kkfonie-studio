# The agent control API

`AgentController` lets an AI model run the mixer through tool calls. Every
score operation is a tool, and so are a few musical intents (music volume,
ducking, steering to calmer music), a state query and undo. Each tool has a
JSON Schema. Every call passes safety rails the model cannot override, is
applied through `ScoreDocument.apply` so the log knows who did it, and is kept
in an audit trail.

```ts
import {
  AgentController,
  createEngine,
  createScore,
  defaultStrip,
  loadScore,
  masterDestination,
  ScoreDocument,
} from '@kieranklaassen/kkfonie-studio'

const engine = createEngine({ context: new AudioContext() })
const document = new ScoreDocument(createScore())
loadScore(engine, document)
document.apply({
  type: 'track.add',
  track: {
    kind: 'audio',
    id: 'music',
    name: 'Music',
    destination: masterDestination(),
    strip: defaultStrip(),
    clips: [],
  },
})

const agent = new AgentController({ engine, document, roles: { music: 'music' } })

const tools = agent.toAnthropicTools() // or agent.toOpenAiTools()
// When the model calls a tool:
const result = agent.call('set_music_volume', { level: 0.5 })
// result: { ok: true, callId: 1, tool: 'set_music_volume', result: { level: 0.5 }, operations: [...], rails: [...] }

agent.snapshot() // a small JSON state for the prompt
```

## Options

| `AgentControllerOptions`           | What it does                                                                                             |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `engine`                           | Meters, transport position, the `fade_out` fallback, device parameter ranges                             |
| `document`                         | The `ScoreDocument` the operation tools edit. Without it only hook-backed intents and queries are listed |
| `arbiter`                          | Route every operation through an `Arbiter` ([arbitration](#arbitration)). Must wrap the same `document`  |
| `session`                          | `AgentSession` hooks for what the score does not know (sections, pace, your own dip logic)               |
| `roles`                            | `AgentRoles`: strip ids of `voice`, `music`, `ambience`, `breathGuide`, and the `ducker` device instance |
| `library`                          | `AgentTrack[]` the steer intents pick from when the session gives none                                   |
| `rails`                            | Overrides for any rail ([safety rails](#safety-rails))                                                   |
| `author`                           | Default author of every call. Default `{ id: 'agent', kind: 'agent' }`                                   |
| `now`                              | Wall clock in ms. Default `Date.now`                                                                     |
| `setIntervalFn`, `clearIntervalFn` | Timers for the snapshot cadence. Default the engine's clock, else globals                                |
| `auditLimit`                       | Audit entries kept. Default 500                                                                          |
| `tools`                            | Your own `ToolSpec`s, registered after the built-in ones                                                 |
| `meters`                           | Meter reading for the snapshot, in place of the engine's                                                 |

`createAgentController(options)` does the same as `new AgentController(options)`.

Methods: `call(name, args, { author?, dryRun?, atMs? })`, `listTools()`,
`toOpenAiTools({ shape: 'responses' | 'chat' })` (flat Responses and Realtime
shape by default, nested Chat Completions with `'chat'`), `toAnthropicTools()`,
`snapshot()`, `diffSince(cursor)`, `setCadence(ms)`, `onSnapshot(listener)`,
`grantConsent(scope)`, `revokeConsent(scope)`, `undo(callId?)`, `audit`,
`rails`, `dispose()`.

A tool is listed only when one of its backends is there, so `listTools()` shows
what can run.

## The tools

Tool names follow `^[a-zA-Z0-9_-]{1,64}$` (`TOOL_NAME_PATTERN`). An operation's
tool is its type in snake case: `clip.replaceFrom` is `clip_replace_from`
(`toolNameForOperation`, `operationForToolName`).

There is one operation tool for each of the 67 entries of `OPERATION_TYPES`
([score](./score.md#operations)), including `batch` and `score_replace`. It
takes the operation's fields without `type`. `operationSchema(type)` is its
schema, with only the `$defs` it uses, so each is self-contained. Schemas
compile under Ajv 2020-12 strict mode; `validateSchema` is the built-in
validator `call` uses. Operation tools have a rate of 3 burst, 30 a minute.

Structural operations need the `structure` consent, arrangement edits need
`arrange`, parameter edits need none (`consentForOperation`). A `batch` needs
every consent its children need (`consentForBatch`).

| Consent     | Operations                                                                                                                                                                                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `structure` | `score.rename`, `score.replace`, `track.add/remove/move`, `elementTrack.add/remove/route`, `group.*`, `return.*`, `strip.rename/route`, `device.add/remove/move/replace`, `send.add/remove`, `lane.add/remove`, `modulator.add/remove`, `route.add/remove`, `scene.*`, `slot.*` |
| `arrange`   | `score.setMeta`, `transport.loop/seed/quantize`, `track.loop`, `tempo.set`, `elementTrack.setClips`, `source.*`, `clip.*`, `lane.setBreakpoints/addBreakpoint/removeBreakpoint`                                                                                                 |
| none        | `strip.set/mute/solo/soloSafe`, `device.setParam/setParams/preset/bypass/setState`, `send.set`, `modulator.update`, `route.update`                                                                                                                                              |

The other tools:

| Tool               | Category | Rate (burst / per min) | Arguments                                                                         | What it does                                                                               |
| ------------------ | -------- | ---------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `set_music_volume` | intent   | 5 / 30                 | `level` 0 to 1                                                                    | Sets the music level                                                                       |
| `set_ambience`     | intent   | 5 / 30                 | `level` 0 to 1                                                                    | Sets the ambience level                                                                    |
| `duck`             | intent   | 5 / 30                 | `depth` 0 to 1                                                                    | How deep the music dips under the voice                                                    |
| `more_space`       | intent   | 2 / 6                  | none                                                                              | Music down 3 dB and the duck 0.1 deeper, in one call                                       |
| `steer_music`      | intent   | 1 / 2                  | `direction`: `calmer`, `stronger`, `more-intense`, `change`, `brighter`, `darker` | Replaces the rest of the music with other tracks from the library                          |
| `set_intensity`    | intent   | 1 / 2                  | `level` 1 to 3                                                                    | Moves the music to a rung of the intensity ladder                                          |
| `match_key`        | query    | 10 / 60                | `anchor`, `candidates`, `maxSemitones?` (0 to 6)                                  | Ranks tracks by how well their Camelot key sits with the anchor (`rankByKeyMatch`)         |
| `extend_section`   | intent   | 2 / 6                  | `seconds`                                                                         | Gives the current section more time; the result says how much was added                    |
| `advance_section`  | intent   | 1 / 3                  | none                                                                              | Moves to the next section                                                                  |
| `set_breath_pace`  | intent   | 3 / 12                 | `direction`: `slower`, `faster`                                                   | Changes the breathing pace; never the music                                                |
| `fade_out`         | intent   | 1 / 1                  | `seconds`                                                                         | Fades the whole mix to silence and stops                                                   |
| `get_state`        | query    | 10 / 120               | none                                                                              | The snapshot                                                                               |
| `undo`             | control  | 3 / 10                 | `callId?`                                                                         | Reverts an earlier call (the latest applied one without `callId`) by applying its inverses |

Intent levels are described as 0 to 1 but not bounded in the schema. A value
out of range is clamped by the range rail, and the clamp is returned, so the
model learns what was applied.

## Intents: how each compiles

A session hook wins when you supply it. Without one, the intent compiles to
score operations on a role, or to an engine call.

| Tool                            | Session hook                                                                                                      | Without the hook                                                                                                                                                                              | Rails                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `set_music_volume { level }`    | `setMusicVolume(level)`                                                                                           | `strip.set { owner: roles.music, param: 'level' }`                                                                                                                                            | range, gain-slew, loudness, true-peak                                 |
| `set_ambience { level }`        | `setAmbience(level)`                                                                                              | `strip.set { owner: roles.ambience, param: 'level' }`                                                                                                                                         | range, gain-slew, loudness, true-peak                                 |
| `duck { depth }`                | `setDuckDepth(depth)`                                                                                             | `device.setParam` `depth` on `roles.ducker`, else the music strip's `'ducker'` insert                                                                                                         | range 0 to 1                                                          |
| `more_space {}`                 | the two above                                                                                                     | music level × 10^(−3/20) and duck depth + 0.1                                                                                                                                                 | as above                                                              |
| `steer_music { direction }`     | `steer(direction, target)`; else `library()` and `describe().nowPlaying`, then `replaceUpcoming(picks, headroom)` | one `batch` on `roles.music`: `source.add` for new tracks, the sounding clip fades over `STEER_CROSSFADE_SECONDS`, `clip.replaceFrom` at now with whole tracks chained by `CROSSFADE_SECONDS` | headroom (only the last clip is cut), no-silence (no fit is rejected) |
| `set_intensity { level }`       | as `steer_music` with that target                                                                                 | as `steer_music`                                                                                                                                                                              | as `steer_music`                                                      |
| `extend_section { seconds }`    | `extendSection(granted)` returns the seconds added                                                                | hooks only                                                                                                                                                                                    | at most 300 s a call and the session's headroom                       |
| `advance_section {}`            | `advanceSection()` returns the section index                                                                      | hooks only                                                                                                                                                                                    | rate limit                                                            |
| `set_breath_pace { direction }` | `setBreathPace(direction)` returns the multiplier                                                                 | hooks only                                                                                                                                                                                    | rate limit                                                            |
| `fade_out { seconds }`          | `fadeOut(seconds)`                                                                                                | `engine.stop({ fadeSec })`                                                                                                                                                                    | 2 to 30 s                                                             |
| `get_state {}`                  | `describe()` feeds it                                                                                             | `snapshot()`                                                                                                                                                                                  | rate limit                                                            |
| `undo { callId? }`              | none                                                                                                              | the call's inverses in reverse, applied as new operations by the same author                                                                                                                  | only applied calls not yet undone; `undo` never undoes an `undo`      |

The `AgentSession` hooks, all optional: `describe`, `library`, `playedIds`,
`steer`, `replaceUpcoming`, `headroomSec`, `extendSection`, `advanceSection`,
`setBreathPace`, `setMusicVolume`, `setAmbience`, `setDuckDepth`, `fadeOut`,
`isSpeaking`. An `AgentTrack` is `{ id, title, intensity, camelot,
durationSec, url?, gainDb?, energy? }`.

### The ladder

Intensities are 1 grounding, 2 settled, 3 active (`src/core/music/intensity.ts`).
`calmer` steps down (floor 1), `stronger` and `more-intense` step up (cap 3),
`change` stays. For each pick the ladder tries the target intensity in a
compatible Camelot key, then any key at the target, then the next intensity
over. Each pick sets the key for the next one. Ids in `playedIds()` are never
picked again. Camelot keys are compatible at the same number or ±1, either
letter; a key that does not parse matches everything. `brighter` and `darker`
keep the intensity: brighter prefers major (B) and +1 (a fifth up), darker
minor (A) and −1 (`rankTonal`). The result reports `boundaryShiftSec`, how much
the section grew.

## Safety rails

Rails run before anything reaches the document or the graph. A clamp is
returned in `result.rails` and logged; a refusal is a `rejected` result with
the reason. The defaults (`DEFAULT_RAILS`) are set for a listener on
earphones. Override any field with `new AgentController({ rails })`.

| Rail                             | Default          | What it does                                                                                                                                                                                                   |
| -------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `levelRange`                     | `[0, 1]`         | Faders (`strip.set` level and inputGain, master level, the level intents) clamp into this range. The score allows 0 to 2. Pan clamps to −1 to 1; device parameters clamp to their descriptor range.            |
| `maxShortTermLufs`               | `−14`            | A gain increase is predicted as the master's short-term LUFS plus the change in dB. Over the ceiling it is clamped to land on it, or refused.                                                                  |
| `maxTruePeakDb`                  | `−1`             | The same for true peak (dBTP). Decreases, silence and an unarmed meter never clamp.                                                                                                                            |
| `loudnessMode`                   | `'clamp'`        | `'clamp'` scales an increase down to the ceiling, `'reject'` refuses it.                                                                                                                                       |
| `loudnessReading`                | the master meter | Where the loudness rails read from; returning `null` disarms them.                                                                                                                                             |
| `maxGainChangePerSec`            | `1`              | At most this much linear gain per second per parameter (a token bucket). A full-scale move is fine; fast oscillation is slowed. `Infinity` turns it off.                                                       |
| `protectVoice` / `minVoiceLevel` | `true` / `0.25`  | While `session.isSpeaking()` (assumed true without the hook): no mute of the voice, no voice level below `minVoiceLevel`, no solo of another strip unless the voice is solo-safe, no removing the voice track. |
| `noSilence`                      | `true`           | No mute or removal of the music or ambience. Fading the level to 0 is allowed. A steer with no fitting track is refused.                                                                                       |
| `rateLimits`                     | see the tables   | `{ burst, perMinute }` per tool, `default` for the rest (`DEFAULT_RATE_LIMITS`). A `rate_limited` result carries `retryAfterMs`.                                                                               |
| `maxExtendPerCallSec`            | `300`            | `extend_section` per call.                                                                                                                                                                                     |
| `maxSessionGrowthSec`            | `900`            | Total seconds the agent may add (extensions and steer growth) when the session has no `headroomSec()`.                                                                                                         |
| `minFadeSec` / `maxFadeSec`      | `2` / `30`       | `fade_out` bounds.                                                                                                                                                                                             |
| `consent`                        | `[]`             | Scopes granted up front. `grantConsent` and `revokeConsent` change them at runtime.                                                                                                                            |

The loudness and true-peak rails need a meter: call
`engine.master.installLufsMeter()` or pass `loudnessReading`. Without one they
let everything through.

`call(name, args, { dryRun: true })` validates, runs the rails and compiles
(`result.compiled`) without applying anything, calling hooks or using rate or
slew budget. It is audited as `dry-run`.

### Arbitration

With `new AgentController({ document, arbiter })` every planned operation goes
through the `Arbiter` ([arbitration](./arbitration.md)). When the listener or
a controller holds a target, the write waits: the call succeeds with
`{ rail: 'arbitration', action: 'deferred' }` and `result.deferred`, and the
operation lands later under the call's label. With `onHeld: { agent: 'drop' }`
the call fails as `rejected`, naming the holder. A write that lands later is
added to its call's audit entry, so `undo` still reverts it. `undo` refuses a
call that still has a write waiting (`entry.waiting`).

## Results, audit and the operation log

`call` returns a JSON-serialisable `ToolResult`:

```ts
{ ok: true, callId, tool, result, operations: [{ seq, type }], rails: [RailNote], dryRun, compiled? }
{ ok: false, callId, tool, error: { code, message, retryAfterMs?, issues? }, rails, dryRun }
// code: unknown_tool | invalid_args | unavailable | consent_required | rate_limited | rejected | failed
```

A `RailNote` is `{ rail, action: 'clamped' | 'rejected' | 'deferred', message,
requested?, applied? }`, where `rail` is one of `range`, `loudness`,
`true-peak`, `gain-slew`, `voice`, `rate-limit`, `consent`, `headroom`,
`fade`, `no-silence`, `arbitration`.

Every call, applied, rejected or dry run, is an `AuditEntry` in
`controller.audit`: `{ callId, atMs, author, tool, args, outcome, code?, rails,
operations, inverses, result?, summary, undoneBy?, waiting? }`. The score
operations a call applied are also in the document's `OperationLog`, with the
same author and the label `agent:<tool>#<callId> <what>`. If a later step of a
call fails, the operations already applied are rolled back (inverses labelled
`rollback`) and the call is `failed`. `undoneBy` names the `undo` that
reverted a call; `controller.audit.isUndone(entry)` says whether it is undone
now.

## Snapshot

`snapshot()` is a compact state for the prompt, under 2 KB with a full session
and a busy log:

```ts
{
  cursor,                      // pass to diffSince
  atSec,                       // audio clock
  transport: { state, positionSec, loop } | null,
  session?: { sectionIndex, section, intensity, remainingSec, sections: [{ name, intensity, durationSec }], paceMultiplier },
  music?: { nowPlaying: { id, title, key, intensity, remainingSec }, upcoming: [{ id, title, camelot, startsInSec }] /* ≤ 3 */ },
  levels: { master, voice?, music?, ambience?, breathGuide? },   // linear faders (mute → 0)
  meters?: { shortTermLufs, momentaryLufs, truePeakDb },          // when a LUFS meter is installed
  voice: { speaking },
  devices: [{ id, deviceId, owner, bypass }],                     // engaged devices, master and roles first, ≤ 12
  recent: [{ callId, tool, author, outcome, summary }],           // last 6 calls
}
```

`session` and `music` come from `session.describe()`. Levels come from the
document, or from the engine's strips without one. `diffSince(cursor)` returns
`{ from, to, calls, changed, full }`: the calls since the cursor and the fields
that changed (`full: true` with the whole snapshot for an unknown cursor).
`setCadence(ms)` sends snapshots to `onSnapshot` listeners on a timer.

## Your own tools

`tools: [spec]` registers your own `ToolSpec`s:
`{ definition: { name, description, parameters, category, consent?, rateLimit? }, available(view), plan(args, ctx) }`.
A tool plans: it validates, runs the rails and returns score operations and
effects, and the controller applies them through the same apply and rollback
path. A spec's `rateLimit` holds unless `rails.rateLimits` names the tool.

`scriptTools()` (`author_script`, `preview_section`, `render_session`) is one
such set, for sessions a planner writes ([agent-authored scores](./agent-authored-scores.md)).
