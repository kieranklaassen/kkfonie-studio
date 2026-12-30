# The mixer: tracks, strips, groups, buses, master

The mixer has tracks, optional groups that sum them, buses, returns, and one
master that ends at one output. Every change while playing ramps or
crossfades, so nothing clicks.

```mermaid
flowchart LR
  A["AudioTrack<br/>clips"] --> SA[strip]
  E["ElementTrack<br/>streamed beds"] --> M
  I["InstrumentTrack<br/>NoteDevice"] --> SI[strip]
  L["LiveInputTrack<br/>MediaStream"] --> SL[strip]
  SA --> G["GroupTrack<br/>(summing strip)"]
  SI --> G
  G --> M["MasterBus<br/>gain → inserts → limiter → meter"]
  SL --> M
  SA -. send .-> R["ReturnTrack<br/>device + strip"]
  SL -. send .-> R
  R --> M
  B["Bus<br/>(plain summing node)"] --> M
  M --> O["OutputRouter<br/>direct | element"]
```

## Track kinds

| Kind              | Made by                                                    | What it plays                                                                                        |
| ----------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `AudioTrack`      | `engine.addAudioTrack(name, { lookaheadSec, preloadSec })` | Clips over decoded samples from the `SampleStore`                                                    |
| `ElementTrack`    | `engine.addElementTrack(name)`                             | Clips over `ElementSource`s: one `<audio>` element per bed, streamed                                 |
| `InstrumentTrack` | `engine.addInstrumentTrack(name, { device })`              | A `NoteDevice` (`noteOn(id, hz, gain)` / `noteOff`)                                                  |
| `LiveInputTrack`  | `engine.addLiveInputTrack(name)`                           | Any `AudioNode` or `MediaStream` attached later; nothing is buffered ([live-input](./live-input.md)) |
| `ReturnTrack`     | `engine.addReturnTrack(name, { device })`                  | The sum of every send to it, through one device, then its strip                                      |
| `GroupTrack`      | `engine.addGroup(name, { members })`                       | A summing strip its members feed, with its own inserts, sends and automation                         |
| `Bus`             | `engine.addBus(name)`                                      | A plain summing node with a fader and inserts, outside solo                                          |

Every kind has a `name`, a `destination` (the master by default, or a group,
bus or node) and `dispose()`. `engine.tracks`, `groups`, `buses`,
`liveInputs`, `instruments`, `returnTracks` and `elementTracks` list them.
`engine.track(name)` finds an audio track. `engine.onChange` tells you when
one is added or removed.

## Channel strips

Every track except `ElementTrack` has a `strip`: input gain, inserts, pan,
fader, mute/solo gate, destination, and post-fader `sends`.

```ts
const kick = engine.addAudioTrack('kick')
const snare = engine.addAudioTrack('snare')
const drums = engine.addGroup('drums', { members: [kick, snare] })

kick.strip.setPan(-0.3) // −1 … 1
drums.strip.setLevel(0.8) // linear gain; dbToGain/gainToDb for dB
kick.strip.setInputGain(1.2)
snare.strip.setMute(true)
kick.strip.setSolo(true) // solo-in-place
engine.solo.clear()
drums.strip.addInsert(plate) // any Device; removeInsert(plate) later
drums.strip.sends.add(hall, { level: 0.2 }) // post-fader
kick.strip.onChange((change) => {}) // level | pan | mute | solo | inserts | routing | members …
```

Changes ease in with `setTargetAtTime` (5 ms time constant by default; pass
`RampOptions` to change it).

`strip.setRide(value, { layer })` is a second gain after the fader, at 1
until moved. Use it to perform a mix without changing the stored level
(scenes and dials, [perform.md](../perform.md)). Sends follow the ride. A
ride with `arriveAt` reaches its value by then.

A strip makes no nodes until you first use it. Groups make theirs at once;
`group.input` is the summing node.

Mono and stereo play at the same level. At the centre a mono source comes out
at 0 dB on both sides. Panned hard, it is 6 dB up on its side, as two equal
channels are; turn it down or pan it less. A clip's own `pan` uses an
equal-power law with the centre at 0 dB.

Solo works in place: a soloed strip plays through its normal routing and the
others ramp to silence, unless they are soloed, inside or above a soloed
group, or `soloSafe` (returns are `soloSafe` by default). Mute always wins.
Plain `Bus`es are outside solo.

## Master

`engine.master` is a `MasterBus`: fader, inserts, limiter, meter, then the
`OutputRouter`. The limiter and meter are not there by default. Each loads a
worklet, so you install it after the engine exists.

### Limiter

```ts
engine.master.installLimiter((ctx) => createTruePeakLimiter(ctx, options))
```

This puts the limiter after the fader and every insert. It is not an insert:
`removeInsert` cannot reach it and it has no bypass. The returned
`MasterLimiter` has `setParam`, `getParam`, `params` and `latencySec`.
`createTruePeakLimiter` (`./dsp`) is a stereo-linked lookahead brickwall that
detects true peak by ITU-R BS.1770-4, so the output never reads above the
ceiling. Its latency is 77 samples at 48 kHz.

| Parameter     | Range      | Default | Unit |
| ------------- | ---------- | ------- | ---- |
| `ceilingDb`   | −20 to 0   | −1      | dBTP |
| `releaseMs`   | 10 to 2000 | 100     | ms   |
| `inputGainDb` | −24 to 24  | 0       | dB   |

You can install any other `Device` the same way. `createFetLimiter` adds
character; put it in as an insert before the limiter.

### Meters

`LufsMeter.create(ctx, { intervalMs, processorUrl, createNode })` measures
BS.1770-4 momentary (400 ms), short-term (3 s) and gated integrated
loudness, sample peak and true peak. It posts a `MeterReading` every
`intervalMs` (33 to 1000, default 50). Read it at any time (`lufsShortTerm`,
`truePeakDb`, `maxTruePeakDb`, …) or `subscribe`. Feed it from a bus with
`bus.addTap(meter.input)`, or call `engine.master.installLufsMeter(options)`
to measure the limited output.

`Meter` is a cheap peak and RMS reader for any strip or the master
(`master: { meter: true }`, `engine.master.level()`). `LoudnessAnalyzer` runs
the BS.1770 maths on decoded buffers offline; it is tested against the EBU
Tech 3341 cases.

### Output

`engine.output` is the `OutputRouter`, where every path ends. In `direct`
mode it is `ctx.destination`. In `element` mode it is an `<audio>` element,
for lock-screen playback on iOS ([getting started](../getting-started.md)).
Never connect to `ctx.destination` yourself.

### Hearing the tracks without the mix

`engine.setHeard({ source: 'reference' })` plays the tracks' own sound in
place of the mix, so you can hear what the mix does to them.
`engine.setHeard({ source: 'mix' })` goes back. Both keep playing, and they
crossfade over 20 ms (`HEARD_CROSS_SECONDS`).

```ts
engine.setHeard({ source: 'reference', referenceGain: 0.7 }) // made on this first call
engine.heard // { source: 'reference', mixGain: 1, referenceGain: 0.7 }
engine.setHeard({ source: 'mix' })
```

- The reference is the sum of the clips on audio and stretch tracks, with
  their fades, trims and placement, before any strip. Instrument tracks, live
  inputs, element tracks and `sharedSpace` rooms are not in it.
- It is delayed to stay in time with the mix, and follows `alignLatency()`.
- `mixGain` and `referenceGain` are linear gains applied only while that side
  is heard. Meters and recorders on the master read the mix at its own level.
- It costs nothing until the first `setHeard`, and is never part of a render
  or a score.

Tested in Node only.

### Stats

`engine.stats` counts glitches from `AudioContext.renderCapacity` where the
browser has it (`supported`). Add your own with `stats.recordGlitch()`, and
read `snapshot()` or `subscribe`.

## Latency

`engine.ioLatency()` gives the context's base and output latency.
`engine.latencyReport()` and `engine.alignLatency()` are covered in
[devices](./devices.md#latency-and-delay-compensation).

## Stopping and disposing

`engine.stop({ fadeSec })` fades what sounds and stops the transport.
`engine.dispose()` disposes every track, device and stage it made and stops
its timers. It never closes the `AudioContext`; you own that.
`engine.onDispose` lets renderers and UIs let go. Remove things by name:
`engine.removeTrack('kick')`, `removeGroup`, `removeBus`,
`removeReturnTrack`, `removeLiveInputTrack`, `removeInstrumentTrack`,
`removeElementTrack`.
