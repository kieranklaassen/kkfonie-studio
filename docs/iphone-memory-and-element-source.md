# iPhone checks: sample eviction and streaming beds

These are manual checks for a long session on an iPhone. They cover two
things that only show on a real device: memory staying bounded with a
`SampleStore` budget, and beds streamed through `ElementSource`. Run them in
Safari (a tab or a home-screen app) with the screen allowed to lock.

How the store and element tracks work is in
[samples and memory](./concepts/samples-and-memory.md). In short: with
`budgetBytes` set, the least recently used samples that are neither pinned
(`samples.pin(id)`) nor held (`samples.retain(id)`, or a track's
`SampleRetainer`) are dropped once a load passes the budget. The defaults are
`budgetBytes: Infinity` and `evictOnRelease: false`.

## Setup

```ts
import { ElementSource, createEngine, isIOSWebKit } from '@kieranklaassen/kkfonie-studio'

const context = new AudioContext()
const engine = createEngine({
  context,
  output: { mode: isIOSWebKit() ? 'element' : 'direct', mediaTitle: 'Session' },
  samples: { budgetBytes: 192 * 1024 * 1024 }, // about 8 minutes of stereo
})
// Holds what it is about to play: retainSamples is on by default.
const music = engine.addAudioTrack('music', { lookaheadSec: 5, preloadSec: 12 })

const beds = engine.addElementTrack('beds', { lookaheadSec: 5 })
beds.addSource(new ElementSource(context, { id: 'bed', url: '/beds/forest.mp3' }))
beds.clips.add({
  id: 'forest',
  sourceId: 'bed',
  startSec: 0,
  offsetSec: 0,
  durationSec: 2700,
  fadeInSec: 4,
  fadeOutSec: 8,
  fadeCurve: 'linear',
  gainDb: -6,
})

startButton.onclick = async () => {
  await context.resume()
  await engine.activateOutput() // element-mode output and MediaSession
  await beds.unlockAll() // lets the timer-driven element.play() through later
  engine.transport.start()
}
```

Then put a playlist of 3-minute tracks on `music.clips`.

## Checks

1. **Memory stays bounded.** Play 45 minutes of 3-minute tracks with
   `budgetBytes` at 192 MB. Log `engine.samples.metrics` every few minutes.
   `bytes` stays at or under `budgetBytes` (`overBudget` is true only while a
   track is held), `evictions` goes up by one per finished track, and
   `count` settles at 2 to 3. In Safari Web Inspector, Timelines, Memory (on
   the phone: Settings, Safari, Advanced, Web Inspector, with a Mac
   attached), the JavaScript heap levels off instead of climbing about 70 MB
   per track. Without a budget the same run keeps climbing.
2. **No decoding twice.** `metrics.loads` equals the number of different
   tracks played, plus one per repeat. If it is higher, a sample in the
   preload window was evicted: check the track's `SampleRetainer` and that
   its `graceSec` covers the fade.
3. **No audible seam.** Set the budget low enough (say 2 tracks) that every
   track boundary evicts, and listen through two boundaries. There is no
   dropout and no click.
4. **The bed plays through element output.** With `output.mode: 'element'`
   the bed comes out of the same `<audio>` as the mix: the lock-screen
   metadata shows, and pausing on the lock screen silences everything,
   including the bed. No second "now playing" card appears for the bed.
5. **Lock the screen.** The bed and music keep playing with the screen
   locked for at least 10 minutes. The bed's fade-out at `durationSec` is on
   time.
6. **Starts after unlock.** A bed clip whose `startSec` is minutes into the
   session starts by itself. If it stays silent, `unlockAll()` was not called
   from the start gesture, or Safari refused `play()`; `source.play()`
   resolves `false` then, so log it.
7. **Late join.** Seek into the middle of a bed clip
   (`transport.seek`). A linear clip plays from `offsetSec` plus the time
   late, with its fade slope; an equal-power clip plays from `offsetSec`.
8. **CORS.** A bed from another origin without
   `Access-Control-Allow-Origin` is silent in the graph. Serve beds from the
   same origin or with CORS headers. `crossOrigin: 'anonymous'` is the
   default.

## How element tracks differ from AudioTrack

Element tracks start and stop by timer (tens of milliseconds) and re-seek
when they drift. They play one voice per element, `loop` from 0 instead of
`offsetSec`, seek instead of `start(offset)` for a late join, and pause by
timer instead of `source.stop(at)`. Keep anything that must land on a beat on
an `AudioTrack`, and use elements for beds. The details are in
`src/core/sources/ElementTrack.ts`.

## Record the result

Write down the phone model, the iOS version, the metrics log from check 1,
and yes or no for each check.
