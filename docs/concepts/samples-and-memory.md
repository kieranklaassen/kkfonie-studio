# Samples, memory and streaming beds

Decoded stereo audio takes about 23 MB per minute at 48 kHz
(`channels × frames × 4` bytes). On an iPhone a long session can run out of
memory. The engine has one sample store with an optional budget, and a way
to stream long beds without decoding them.

## SampleStore

`engine.samples` decodes each sample once and hands it out by id. Clips name
samples by `sourceId`. The store drops the least recently used samples when
it goes over its budget. The budget is off by default
(`budgetBytes: Infinity`).

```ts
const engine = createEngine({
  context,
  samples: {
    budgetBytes: 192 * 1024 * 1024, // about 8 minutes of stereo
    peaks: 256, // min/max buckets for waveforms (true = 512)
    analysis: true, // onsets, tempo and kind of sound at decode time (default false)
    fetchImpl: fetch.bind(globalThis), // your own fetch
  },
})

await engine.samples.load('stinger', '/music/stinger.mp3') // URL, ArrayBuffer or AudioBuffer
engine.samples.pin('stinger') // never dropped until unpin
const release = engine.samples.retain('intro') // held while a clip uses it
engine.samples.get('intro') // { kind: 'buffer', id, buffer, durationSec, bytes, peaks, analysis }
engine.samples.forget('intro') // drop it now
engine.samples.metrics // { bytes, budgetBytes, count, pinned, held, evictions, evictedBytes, loads, overBudget }
engine.samples.onChange(() => redraw())
```

Pinned and held samples are never dropped. A sounding voice keeps its own
buffer, so a playing track is never cut.

With `retainSamples` on (the default), each `AudioTrack` holds what it is
about to play and lets go `DEFAULT_RETAIN_GRACE_SECONDS` after the clip ends.
If you call `AudioTrack.play` yourself, pass `retainSamples: false` and hold
samples by hand.

## Streaming beds

`ElementSource` wraps one `<audio>` element, so a long bed streams instead of
being decoded. `ElementTrack` plays it with the same clip records:

```ts
const beds = engine.addElementTrack('beds') // feeds the master unless told otherwise
const forest = beds.addSource(
  new ElementSource(engine.context, { id: 'forest', url: '/beds/forest.mp3' }),
)
beds.clips.add({
  id: 'forest-1',
  sourceId: 'forest',
  startSec: 0,
  offsetSec: 0,
  durationSec: 2700,
  fadeInSec: 4,
  fadeOutSec: 8,
  fadeCurve: 'linear',
  gainDb: -6,
})
await beds.unlockAll() // call from the start gesture, so iOS allows play()
```

Element starts are accurate to the timer
(`ELEMENT_DRIFT_TOLERANCE_SECONDS`), not to the sample. Fades stay on the
audio clock. A source loops under a clip that is longer than it. Element
tracks have no strip and do not render offline. The differences from
`AudioTrack` and the iPhone checklist are in
[iphone-memory-and-element-source.md](../iphone-memory-and-element-source.md).

## Output on iOS

In `element` mode, `engine.output` plays through one `<audio>` element that
keeps going with the iPhone screen locked, with `MediaSession` metadata
([getting started](../getting-started.md)). After an interruption such as a
phone call, call `context.resume()` on the next gesture. The position
survives it.
