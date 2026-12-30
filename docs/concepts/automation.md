# Automation and modulation

A parameter can move by itself in two ways, and a hand can take it over.

- Automation is a `ParamLane` of breakpoints in seconds, written onto the
  `AudioParam` just ahead of the playhead. It is part of the score.
- Modulation is a `ModSource` (LFO, envelope follower, random, macro,
  external phase) applied to a `ModTarget` with a depth. Routes are part of
  the score; the source's phase is not.
- A live override (a knob, a MIDI controller, an agent) holds the parameter,
  and automation stays out of the way until the override is released.

## Lanes

```ts
import { ParamLane, nodeDeviceParam } from '@kieranklaassen/kkfonie-studio'

const cutoff = new ParamLane({ min: 20, max: 20_000 })
cutoff.add({ timeSec: 0, value: 400 })
cutoff.add({ timeSec: 8, value: 4_000, curve: 'exponential' }) // towards the next breakpoint
cutoff.add({ timeSec: 16, value: 400, curve: 'smooth' })
cutoff.valueAt(4) // what the lane says at 4 s
cutoff.onChange(() => redraw())

// Drive a device parameter while the transport plays.
const writer = engine.automation.add(cutoff, nodeDeviceParam(filter, 'frequency'))
```

Curves are `step`, `linear`, `exponential` and `smooth` (an S-curve made of
`SMOOTH_SEGMENT_STEPS` linear pieces). `engine.automation` ticks with the
scheduler and writes each segment the next `lookaheadSec` (default 0.2 s)
reaches into, so an edit is heard within one tick. On a seek or loop the
parameter is held at the lane's value for the new place (`holdParamAt`).

`LaneWriter` follows the transport: lane seconds are timeline seconds.
`ClockLaneWriter` follows the audio clock: lane seconds count from
`anchorSec`, and every event is written as it is. Use it to publish
automation you already schedule yourself as a `ParamLane`. You drive it with
`tick(nowSec, lookaheadSec)`; `override(t)` and `release(now)` hold and
resume; `onEdit: 'append'` keeps scheduled events when the lane only grows
(`'rewrite'`, the default, rewrites from now).

## The override

```ts
// Pointer down on a knob, a controller's first move, an agent's set:
writer.override(engine.now()) // hold at the current value
device.setParam('frequency', 1200) // the hand's value
// Pointer up:
writer.release() // the lane takes over again on the next tick
```

Nothing releases an override for you. `Knob` and `Fader` in the UI kit call
`onChangeStart` and `onChangeEnd` around a gesture for this. A
`ControlSurface` overrides on the first controller move and releases on
`surface.release(target)`.

## Modulators

| Source            | Class              | What it does                                                                               |
| ----------------- | ------------------ | ------------------------------------------------------------------------------------------ |
| LFO               | `Lfo`              | Runs on the audio clock: `rateHz`, `shape` (sine, triangle, saw, square), `depth`, `phase` |
| Envelope follower | `EnvelopeFollower` | One-pole attack and release; `push(level)` from a meter, or `process(block)` offline       |
| Random / S&H      | `Random`           | Seeded, repeatable steps at `rateHz`, with optional glide                                  |
| Macro             | `Macro`            | A 0..1 value set by hand, a lane, a rack macro or a control surface                        |
| External phase    | `ExternalPhase`    | A phase you drive from outside, such as breath progress; holds the last value              |

`renderModulator(source, fromSec, durationSec)` gives a modulator's curve, so
a UI can draw what the sound follows. An LFO's value is
`breathLaw(waveform, depth) = 1 − depth·(1 − waveform)`, the same formula the
`FdnReverb` uses in C++.

## The matrix

```ts
import { Lfo, ExternalPhase, deviceParamTarget } from '@kieranklaassen/kkfonie-studio'

const breath = new ExternalPhase({ phaseOffset: -0.25 }) // sine starts at its trough
const target = deviceParamTarget(filter, 'frequency') // min, max and taper from the ParamSpec
engine.modulation.map(breath, target, { depth: 0.6, polarity: 'unipolar' })
engine.modulation.map(new Lfo({ rateHz: 0.1 }), deviceParamTarget(plate, 'mix'), 0.2)

conductor.onBreathPhase((phase) => breath.setPhase(phase)) // 0..1 per cycle
```

A `ModTarget` is `{ min, max, base, apply }`. `base` is the value without
modulation: a number, or a `ParamLane` read at the playhead, so a lane and a
modulator stack. `depth` is −1 to 1 of the range (negative inverts);
`bipolar` swings around the base. `engine.modulation` is a `ModMatrix`: it
has `attach(target)` for a lane alone, `onChange`, and
`setRoute(route, { depth, polarity })`. Rack macros are targets
(`rack.macroTarget(i, { base })`) and sources.

## A device that moves its own parameters

The matrix sets device parameters every 40 ms. On a WASM device that is a
message, so the value moves in steps, and in an offline render it does not
move at all. A WASM device on the stock processor can move its own
parameters instead (`isModulatedDevice(device)`):

```ts
import { isModulatedDevice, modulatedParamValue } from '@kieranklaassen/kkfonie-studio'

if (isModulatedDevice(device)) {
  device.modulate('cutoff', {
    routes: [
      {
        source: { kind: 'lfo', shape: 'sine', rateHz: 0.2, depth: 1, anchorPhase: 0, anchorSec: 0 },
        depth: 0.25, // a quarter of the knob's travel each way
        polarity: 'bipolar',
      },
    ],
  })
  device.paramAt('cutoff') // where it is now; getParam('cutoff') stays where the knob is set
  device.modulate('cutoff', null) // back to its base
}
```

The worklet works out the value once per 128-frame block from the audio
clock, so it is the same live, in a render and on screen.
`modulatedParamValue(spec, base, modulation, timeSec)` is the formula,
`paramModSource(source)` turns an `Lfo` or `Random` into a route source
(null for any other source, which stays in the matrix), and
`paramModReach` says how far the swing goes. Depth is a share of the knob's
travel, so a log parameter swings as many octaves up as down. `setParam` on a
modulated parameter sets its base. A device with its own processor
(`definition.processor`) has `modulates: false`.

For a render, make the device already moving:
`registry.create(id, context, { params, modulations: { cutoff: … } })` (or
`WasmDevice.create` with the same option). The score renderer does this.

## Where it is stored

Lanes (`ScoreLane`), modulators (`lfo | random | macro | external-phase`) and
routes are fields of the [score](./score.md). `loadScore` creates the
writers and routes. A route beats a lane, and a lane beats a static value
([score.md](../score.md)). Your app drives an `external-phase` modulator.
