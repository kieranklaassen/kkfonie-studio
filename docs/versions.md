# Version history

`VersionHistory` saves named snapshots of a [score](./score.md). You save by
hand or at milestones, restore a version as one undoable step, and diff two
versions. It stores versions compactly in IndexedDB, `localStorage` or memory.

```ts
import {
  indexedDbVersionStorage,
  ScoreDocument,
  VersionHistory,
} from '@kieranklaassen/kkfonie-studio'

const document = ScoreDocument.parse(json)
const versions = new VersionHistory(document, {
  storage: indexedDbVersionStorage({ dbName: 'my-app' }),
})
await versions.open() // versions from earlier sessions, oldest first

const before = versions.save('before the drop')
versions.checkpoint('section', 'Settle') // an automatic save at a milestone
const after = versions.save('after the drop')
versions.list() // VersionSummary[]: id, label, kind, milestone?, atMs, author, seq, base, opCount, bytes
versions.restore(before.id) // one `score.replace` step: document.undo() brings back the current state
versions.diff(before.id, after.id) // { operations: StoredOp[] | null, fields: FieldChange[] }
```

## Saving and milestones

- `save(label, { kind?, milestone?, author?, atMs? })` snapshots the document.
  `kind` defaults to `manual`.
- `checkpoint(milestone, label?)` is a `kind: 'auto'` save named after a
  milestone: `start`, `section`, `end` or any string. With `autoCheckpoints`
  (default on) a `start` checkpoint is saved when the history is made and after
  every `document.load`. Call `checkpoint('section', name)` when your section
  changes and `checkpoint('end')` when the session ends.
- `withVersionCheckpoints(session, versions, { onAdvance?, onFadeOut?,
sectionLabel? })` wraps an agent's `AgentSession` ([agent API](./agent-api.md))
  so `advanceSection` saves a `section` checkpoint (label `Section <n>` by
  default) and `fadeOut` saves `end`. Both default on.
- `restore(id, { author?, label? })` applies `{ type: 'score.replace', score }`.
  With an `arbiter` it goes through the [arbiter](./arbitration.md) and returns
  its `ArbiterResult`, so a held fader defers it. Undo and redo treat it like
  any step.
- `remove(id)` forgets a version; `clear()` empties the history and the store.
- `onChange` reports `saved`, `removed`, `restored` and `opened`.

| `VersionHistoryOptions` | Default            | What it does                                                  |
| ----------------------- | ------------------ | ------------------------------------------------------------- |
| `storage`               | none (memory only) | A `VersionStorage` adapter                                    |
| `arbiter`               | none               | Restores go through it                                        |
| `author`                | the document's     | Default author of saves and restores                          |
| `now`                   | `Date.now`         | Clock in ms                                                   |
| `id`                    | time and counter   | Id generator                                                  |
| `budgetBytes`           | 256 KiB            | Largest delta per version; over it a full score is stored     |
| `totalBudgetBytes`      | 16 MiB             | Soft cap; over it the oldest automatic checkpoints are pruned |
| `fullEvery`             | 8                  | A full score at least every this many versions                |
| `autoCheckpoints`       | true               | Save `start` now and on every `load`                          |
| `onError`               | none               | Gets storage failures; they never throw into `save`           |

## Compact storage

Each version is one `StoredVersion` record (`format: 1`): id, label, kind,
milestone, time, author, its place in the log (`epoch` and `seq`), its
`parent`, and one or both of:

- `score`: the full document (a base);
- `ops`: the log entries since the parent, without inverses (`StoredOp`: seq,
  op, author, atMs, kind, label).

A version is stored as ops only when it has a parent in the same log, the ops
fit `budgetBytes` and are smaller than the full score, and fewer than
`fullEvery` deltas come before it. Otherwise it keeps the full score, plus the
ops when they fit, so diffs still work. `scoreOf(id)` rebuilds a version from the
nearest base. Removing a version merges its ops into its child, or makes the
child a base.

Over `totalBudgetBytes`, the oldest automatic checkpoints go first. The newest
version and named versions are never pruned, however far over budget. `bytes`
is the total; `byteLength` measures UTF-8 the way a storage quota does.

## Diff

`diff(fromId, toId)` returns:

- `operations`: the log entries between the two, oldest first, when `to`
  descends from `from`. It is `null` when a link has no ops stored, the
  versions are on different lines, or you ask in reverse.
- `fields`: `diffScores(before, after)`, every changed field with a path that
  names things by id (`tracks[music].strip.level`, `tracks[music].clips[c9]`),
  of kind `added`, `removed`, `changed` or `moved`. Lists without ids
  (breakpoints, tempo segments) diff by index. `describeFieldChange` gives one
  line per change.

## Storage adapters

A `VersionStorage` has five methods that return promises: `list()`, `get(id)`,
`put(record)`, `remove(id)`, `clear()`. Writes are queued; `flush()` resolves
when they are done. `open()` merges what the store holds with what was saved
so far.

- `memoryVersionStorage()`: for tests and server renders (`size`, `bytes`).
- `webStorageVersionStorage(localStorage, { key })`: any `StorageLike`. The
  default key is `live-mix:versions` (an index plus one item per version).
- `indexedDbVersionStorage({ dbName?, storeName?, indexedDB? })`: defaults
  `'live-mix'` and `'versions'`. Opens on first use, and rejects where
  IndexedDB is missing (on a server, in some private modes), so you can fall
  back.

## React

`<LiveMixProvider versions={history}>` provides it. `useVersions(history?)`
returns `{ versions, latest, bytes, save, checkpoint, restore, remove, diff,
scoreOf, open, history }` and re-renders on every history event. `VersionList`
renders a save row and the list newest first with Restore and Remove
(`manualOnly`, `showSave`, `showRemove`, `onRestore`, `formatTime`); its styles
are under `.lm-versions*`.

## Limits

- Concurrent versions do not merge; a restore is one linear step.
- No compression beyond the delta format.
