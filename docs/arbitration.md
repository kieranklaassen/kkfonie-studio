# Controller arbitration

Many writers can move the same fader: you at the UI, a MIDI or OSC controller,
an AI agent, automation lanes, and the safety rails. The `Arbiter` sits in front
of `ScoreDocument.apply` and decides who wins by a fixed policy, so a hand on a
fader is never undone by automation. Every write is logged with its author.

```ts
import {
  AgentController,
  Arbiter,
  arbitratedControlWriter,
  ControlSurface,
  loadScore,
} from '@kieranklaassen/kkfonie-studio'

const renderer = loadScore(engine, document)
const arbiter = new Arbiter(document, { renderer }) // author defaults to the document's (the human)

const fader = { kind: 'strip', owner: 'music', param: 'level' } as const
arbiter.touch(fader) // pointer down
arbiter.apply(
  { type: 'strip.set', owner: 'music', param: 'level', value: 0.8 },
  { gesture: 'drag' },
)
arbiter.release(fader) // pointer up: held 5 s more

// MIDI and OSC write operations as the controller
const surface = new ControlSurface({ engine, write: arbitratedControlWriter(arbiter) })

// The agent's writes to a held target wait and land when the hand lets go
const agent = new AgentController({ engine, document, arbiter, roles })

arbiter.onChange((event) => {
  // 'held' | 'freed' | 'locked' | 'unlocked' | 'deferred' | 'landed' | 'dropped' | 'overridden' | 'resumed'
})
```

## Authors

`Author.kind` is the writer's class (`WriterKind`):

| kind         | who                                                                    | constant            |
| ------------ | ---------------------------------------------------------------------- | ------------------- |
| `human`      | the user at the UI or a knob (the hooks, `document.author` by default) | `LOCAL_AUTHOR`      |
| `controller` | a MIDI/OSC surface (`arbitratedControlWriter`)                         | `CONTROLLER_AUTHOR` |
| `agent`      | an AI tool call (`AgentController`, label `agent:<tool>#<callId>`)     | `AGENT_AUTHOR`      |
| `automation` | a lane, follow action or generator writing through the document        | `AUTOMATION_AUTHOR` |
| `system`     | the rails, restores, migrations: anything acting for the listener      | `SYSTEM_AUTHOR`     |

## Policy table

`DEFAULT_ARBITRATION_POLICY`. `policyTable()` returns it as data and
`formatPolicyTable()` prints this:

| writer ↓ / held by → | free  | system | human | controller | agent | automation | places hold   |
| -------------------- | ----- | ------ | ----- | ---------- | ----- | ---------- | ------------- |
| system               | apply | apply  | apply | apply      | apply | apply      | no            |
| human                | apply | drop   | apply | apply      | apply | apply      | yes (5000 ms) |
| controller           | apply | drop   | apply | apply      | apply | apply      | yes (5000 ms) |
| agent                | apply | defer  | defer | defer      | apply | apply      | no            |
| automation           | apply | drop   | drop  | drop       | drop  | apply      | no            |

The rules (`decide(policy, writer, holder)`):

- Ranks: system 4, human 3, controller 3, agent 2, automation 1. A writer at or
  above the holder's rank applies. A lower one follows its `onHeld` entry:
  `defer` for the agent, `drop` for the rest.
- Touch hold: a `human` or `controller` write holds the target for `holdMs`
  (5 s) after the last write or `release`. `touch()` holds until `release()`,
  then the timer runs.
- Within one rank the latest wins: a controller write over a human hold applies
  and takes the hold over.
- The agent waits: its write to a held target is queued (the latest per author
  and target; an older one is `dropped` as `superseded`) and lands when the
  hold ends, if it is younger than `deferTtlMs` (15 s). Older ones drop as
  `stale`. One that no longer fits (its clip is gone) drops as `failed`. With
  `onHeld: { agent: 'drop' }` the agent's tool call is `rejected` instead and
  names the holder.
- Automation drops: while a hand holds a target, automation writes are refused
  and the target's `LaneWriter` is overridden, so the hand's value goes to the
  graph. The lane resumes when the hold ends (`automationResume:
'after-hold'`), or on `releaseAutomation()` with `'manual'`.
- Rails always win: `system` writes land through any hold and never take one.
  `lock(target, { author: SYSTEM_AUTHOR, ttlMs, reason })` refuses everything
  ranked below until it lapses or you `unlock`, for example the listener's own
  fader during a fade-out. Locks by other kinds work the same at their rank.
- A writer's own hold never blocks it; each write refreshes it.

| `ArbiterOptions`                       | Default                      | What it does                                                         |
| -------------------------------------- | ---------------------------- | -------------------------------------------------------------------- |
| `rank`, `onHeld`, `holds`, `overrides` | the table above              | Per writer kind; partial objects merge with the default              |
| `holdMs`                               | 5000                         | How long a touch holds after the last write                          |
| `deferTtlMs`                           | 15000                        | How long a deferred write may wait                                   |
| `automationResume`                     | `'after-hold'`               | Or `'manual'`: the lane stays overridden until `releaseAutomation()` |
| `now`                                  | `Date.now`                   | Clock in ms                                                          |
| `setTimeoutFn`, `clearTimeoutFn`       | `setTimeout`, `clearTimeout` | So holds lapse and queued writes land on time                        |
| `renderer`                             | none                         | For lane overrides and device id lookup                              |
| `author`                               | the document's               | Default author of `apply`, `touch` and `lock`                        |

## Targets

A write is keyed by strings (`arbiterTargets(op)`). Parameters use `targetKey`
(`strip:music:level`, `device:verb:wet`, `strip:master:level`); mute and solo
use `strip:music:mute`; sends `send:music:hall`; clips `clips:music:<id>`
(`clip.replaceFrom` is `clips:music`). Structure edits key on the thing
(`strip:music` for remove, rename and route, `device:<id>`, `lane:<id>`),
document edits on `score`, and `score.replace` on every key. Keys conflict when
equal or nested (`strip:music` and `strip:music:level`), so an agent removing a
track you are riding waits. A `batch` takes all its children's keys and is
decided as one write.

## Results and events

`apply()` returns `{ outcome: 'applied' | 'deferred' | 'dropped', entry?,
targets, holder?, reason?, ticket? }`, where `reason` is `held`, `locked`,
`stale`, `superseded`, `failed` or `cancelled`. `stateOf(target)` returns
`{ hold, lock, holder, pending, overridden }` for a control's badge.

Also: `holds()`, `locks()`, `pending()`, `cancel(ticket)`, `clearHold(target)`,
`tick(atMs)` (for tests with an injected clock), `dispose()`, and `undo()`,
`redo()`, `endGesture()`, which pass through to the document. A `load` on the
document clears every hold and cancels every wait.

## Where each writer plugs in

- React hooks (`./react`): with `<LiveMixProvider engine arbiter>`,
  `useStrip`, `useTrack` and `useGroup` (level, pan, trim, mute, solo,
  solo-safe) and `useDevice` and `useDeviceParam` (values, bypass, presets,
  reset) apply operations as the human. `DeviceChainView` adds, removes and
  reorders inserts with `device.add`, `device.remove` and `device.move`. A strip
  or device the score does not have is written directly; `attributed` tells
  you which. `touch(param)` and `release(param)` bracket a drag with a new
  gesture id, so two drags are two undo steps. `ChannelStripView` and
  `DevicePanel` already call them. `useArbiter()` reads holds, locks and
  pending writes; `useArbiterTarget(target)` gives one control its `status`
  (`held by you`, `held by coach`, `coach pending`, `locked by rails`).
- Control surface: `new ControlSurface({ engine, write:
arbitratedControlWriter(arbiter) })`. Strip, send, master and device targets
  become `strip.set`, `strip.mute`, `strip.solo`, `send.set` or
  `device.setParam` by `CONTROLLER_AUTHOR`, with a gesture per target
  (`controller:<key>`) so one fader ride is one undo step. Macros, transport
  and devices the score lacks are written directly. Register devices under
  their score instance ids (or pass `deviceId`) so mappings resolve.
- Agent: `new AgentController({ document, arbiter })`
  ([agent API](./agent-api.md#arbitration)). A dropped write fails the call as
  `rejected` and rolls back what the call already applied. The `undo` tool is
  arbitrated too.
- Rails: write or `lock` with `SYSTEM_AUTHOR`.

## Limits

- A parameter the `ModMatrix` drives (a lane with modulation routes, or a lane
  on a device that cannot schedule its params) is not overridden by a touch.
  The routes keep moving it around the document value.
- Holds are not saved.
- `ScoreDocument.undo()` and `redo()` are not arbitrated.
