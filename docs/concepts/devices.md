# Devices and the registry

A device is anything that processes sound on a strip, a bus, the master or
inside a rack. Every kind has the same shape, so a chain hosts any of them
without knowing which it is:

```ts
interface Device {
  readonly id: string // device type, e.g. 'plate-reverb'
  readonly params: Record<string, ParamSpec> // { id, name, min, max, default, taper: 'linear' | 'log', unit }
  readonly input: AudioNode
  readonly output: AudioNode
  readonly latencySec: number
  readonly latencySamples?: number // exact where known (limiter: 77 at 48 kHz)
  bypass: boolean // 5 ms dry/wet crossfade, the chain keeps running
  setParam(name: string, value: number): void // clamped, ramped
  getParam(name: string): number
  dispose(): void
}
```

| Kind      | Class           | Runs                                                                  | Where                                                                                               |
| --------- | --------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `node`    | `NodeDevice`    | Native Web Audio nodes                                                | core entry (`filter`, `eq3`, `parametric-eq`, `compressor`, `delay`, `utility`, `convolver-reverb`) |
| `wasm`    | `WasmDevice`    | C++ or Faust compiled to WebAssembly, one instance per worklet node   | `./dsp` ([catalogue](../devices.md))                                                                |
| `worklet` | `WorkletDucker` | A hand-written AudioWorklet processor                                 | `./dsp` (`ducker`)                                                                                  |
| `rack`    | `Rack`          | Parallel chains of other devices                                      | core entry (`rack`)                                                                                 |
| `wam`     | `WamDevice`     | A WebAudioModules 2.0 plugin                                          | `./wam` ([wam.md](../wam.md))                                                                       |
| `native`  | `NativeDevice`  | A VST3 or Audio Unit plug-in in a host process beside a desktop shell | `./native` ([native.md](../native.md)); not in a browser tab                                        |

Instruments are `NoteDevice`s: they add `noteOn(id, frequency, gain?)` and
`noteOff(id)` (`isNoteDevice` tells them apart). Every stock device also has
`onChange`, which `useDevice` in React listens to. A device with meters
(`isMeteredDevice`) posts its readings 30 times a second once something
calls `device.watchMeters()` or `useDeviceMeter`, and nothing while nobody
watches.

Each parameter table can be read before the device is built.
`normalizeParam` and `denormalizeParam` map a value to a 0..1 knob position
through its taper; the UI kit, control surfaces and macros all use them.

## Node devices

Node devices are Web Audio graphs. Every parameter change ramps over 5 ms.
Two things differ from the bare browser nodes:

- The Q of a low-pass or high-pass cut is set flat (Butterworth, 3.01 dB down
  at the corner) by default (`cutQDb`, `FLAT_CUT_Q_DB`). On the `filter`, `q`
  means the same for every shape: 0.707 is a flat cut, 2 is a 6 dB peak.
- The `compressor` takes off the browser's own make-up gain
  (`compressorNodeMakeupDb`), so `makeupDb` is all the gain there is. Its
  output is always stereo.

To make one, give a parameter table and a `build(context)` that returns the
chain and one function per parameter:

```ts
import { defineNodeDevice, NodeDevice } from '@kieranklaassen/kkfonie-studio'

const TILT = defineNodeDevice({
  id: 'tilt',
  params: {
    tilt: { id: 0, name: 'Tilt', min: -6, max: 6, default: 0, taper: 'linear', unit: 'dB' },
  },
  build(ctx) {
    const low = ctx.createBiquadFilter()
    low.type = 'lowshelf'
    const high = ctx.createBiquadFilter()
    high.type = 'highshelf'
    low.connect(high)
    return {
      input: low,
      output: high,
      nodes: [low, high],
      apply: {
        tilt: (value, ramp) => {
          ramp(low.gain, -value)
          ramp(high.gain, value)
        },
      },
    }
  },
})
const tilt = new NodeDevice(ctx, TILT, { params: { tilt: 2 } })
```

`createConvolverReverb` is a node reverb with a generated hall impulse.

## WASM devices and the C ABI

A WASM device is C++ compiled with Emscripten to a flat C ABI. The same
source also builds natively. Every module exports this
(`cpp/common/device_api.h`):

```c
void   device_init(float sample_rate, int max_block_frames);
void   device_set_param(int param_id, float value);
float* device_in_left(void);  float* device_in_right(void);
float* device_out_left(void); float* device_out_right(void);
int    device_max_block_frames(void);
void   device_process(int frames);   // allocation-free
// instruments add: device_note_on(id, frequency, gain), device_note_off(id)
// those with "fingers" add: device_note_finger(id, axis, value)
// devices with meters add: float device_meter(int index)
```

Modules are built with
`emcc -O3 -fno-exceptions -fno-rtti --no-entry -s ALLOW_MEMORY_GROWTH=0`, with
no JS glue. `WasmDevice.create(ctx, definition, options)` compiles a module
once per page and gives each device its own node and instance. Parameters
are smoothed inside the C++. Every factory takes `{ processorUrl, wasm }` to
say where the assets are ([getting started](../getting-started.md)).

The committed `.wasm` files rebuild byte for byte with the pinned emsdk, and
`pnpm test:native` runs each device's C++ tests with the system compiler. To
add one, follow the [recipe](../recipes/adding-a-wasm-device.md). Faust
devices use the same ABI ([faust-devices.md](../faust-devices.md)).

## The registry and presets

`devices` is a `DeviceRegistry`: it maps an id to a descriptor with the
name, parameters, presets, version and factory, so you can list and create
any device the same way. Node devices are registered already. WASM devices
join with one call from `./dsp`, and a WAM joins after a probe
([wam.md](../wam.md)).

```ts
import { devices } from '@kieranklaassen/kkfonie-studio'
import { registerStockWasmDevices, wasmDeviceDescriptor } from '@kieranklaassen/kkfonie-studio/dsp'

registerStockWasmDevices()
devices.register(wasmDeviceDescriptor(MY_DEVICE, { name: 'Mine', category: 'reverb' }))

devices.list({ category: 'reverb' }).map((d) => d.name)
const plate = await devices.create('plate-reverb', ctx, {
  preset: 'Small plate',
  params: { mix: 0.2 },
})
const preset = devices.capturePreset(plate, 'Tonight') // { name, deviceId, deviceVersion, params }
localStorage.setItem('plate', serializePreset(preset))
applyPreset(plate, parsePreset(localStorage.getItem('plate')))
```

An engine can take its own registry (`createEngine({ devices })`). A preset
holds some or all parameters and the device version. On load, unknown
parameters are dropped and values clamped, so old presets still apply. A
descriptor with `experimental: true` is one a host may label or hide.

A preset is one device. A patch is an instrument with its effects, or an
effect chain: `validatePatch`, `createPatchEffects` and `replaceInserts` load
one, and `renderPatch` (`./dsp`) plays one without an audio context. The
factory bank is made of these ([factory.md](../factory.md)).

## Racks and macros

A `Rack` is a device made of parallel `Chain`s summed to one output, so it
goes anywhere a device does, including another rack. Each chain has its own
inserts, gain, pan and mute. An empty rack passes audio. `mix` is the
rack's dry/wet (linear, default wet).

```ts
import { Lfo, createCompressor, createFilter, createRack } from '@kieranklaassen/kkfonie-studio'

const rack = createRack(engine.context, { name: 'Space' })
const dry = rack.addChain({ name: 'Dry', gain: 0.8 })
const wet = rack.addChain({ name: 'Wet', pan: 0.3 })
const squash = createCompressor(engine.context)
const tone = createFilter(engine.context)
wet.addInsert(squash)
wet.addInsert(tone)
music.strip.addInsert(rack)

// Eight 0..1 macros (`macro1`…`macro8`) map onto inner parameters with a range and a curve.
rack.mapMacro(0, tone, 'frequency', { min: 200, max: 8000, curve: 'logarithmic' })
rack.mapMacro(0, squash, 'threshold', { min: -12, max: -36 }) // inverted range
rack.macros[0].name = 'Tone'
rack.setParam('macro1', 0.5) // same as rack.macros[0].set(0.5)

// Lanes and LFOs can drive a macro.
engine.modulation.attach(rack.macroTarget(0, { base: toneLane }))
engine.modulation.map(new Lfo({ rateHz: 0.1 }), rack.macroTarget(1), 0.3)
```

A macro's first mapping takes the parameter's current position, so nothing
jumps. `capturePreset(rack)` and `applyPreset` cover macro and mix values.
To save the whole rack, use
`captureRackPreset(rack, 'Tonight', { registry: devices })`,
`serializeRackPreset` / `parseRackPreset`, and
`await createRackFromPreset(ctx, preset, { registry: devices })`. Pass
`deviceOptions: (id) => ({ processorUrl, wasm })` to hand asset options to
each device.

## Latency and delay compensation

Every device reports `latencySec`, and `latencySamples` where it is exact
(`deviceLatencySamples()` reads either). The true-peak limiter takes
`truePeakLimiterLatencySamples(sampleRate)`: 77 at 48 kHz.

- Inside a rack, compensation is automatic: each chain is delayed to match
  the longest one.
- Across the mix, call `engine.alignLatency()`. It gives every clip and
  instrument track an `AlignmentDelay` so all reach the output together. Call
  it again after inserts change.

```ts
const report = engine.latencyReport() // creates no nodes
report.masterSamples // inserts and limiter on the master
report.maxArrivalSamples // what alignLatency brings every alignable path to
for (const path of report.paths) {
  // { key: 'track/music', kind, ownSamples, compensationSamples, latencySamples,
  //   arrivalSamples, arrivalSec, deficitSamples, devices: [{ id, latencySamples, compensation }],
  //   destination: 'group/drums' | 'master' | null, alignable }
}
engine.alignLatency() // returns the report; alignable paths show deficitSamples 0
```

Limits:

- Live-input tracks are not delayed, so monitoring stays immediate. Pass
  `{ liveInputs: true }` to include them (the offline renderer does).
- A device's latency counts while it is bypassed too, so bypass never moves
  the sound. `registry.create(id, context, { bypass: true })` makes a device
  that is dry from its first sample.
- One delay is at most `PDC_MAX_DELAY_SECONDS` (1 s). The report shows what
  is missing.
- Recorded input is compensated by `maxArrivalSamples` when it becomes a
  clip.

### What is sent

Plain `alignLatency()` delays among a strip's inserts, so its sends leave
late and come back from a return later still. `engine.alignLatency({ sends:
true })` delays each way out of a strip instead (the strip's output and each
send), and makes every sum wait for its latest input. Then every path reaches
the output on the same sample. It is off unless you ask; a render asks with
`alignLatency: { sends: true }` ([render](./render.md#what-comes-back-from-a-return-in-time)).

```ts
const report = engine.alignLatency({ sends: true })
for (const path of report.paths) {
  // two more fields: { sounds, sends: [{ target, compensationSamples, arrivalSamples }] }
  // target: 'return/hall' | 'bus/fx' | null
}
```

With `sends`, a strip's fader, pan, mute and rides sit ahead of its delay,
so you hear them later by that much. Call it again after a send, insert or
track comes or goes. A new delay starts empty, so a strip that gets one while
playing goes silent once for that long. `sounds` is false for a return that
nothing is sent to.

Not delayed with `sends`:

- live inputs, unless `{ liveInputs: true }`;
- rings, such as returns that send to each other; a ring waits as one;
- nodes your app connects to a bus, group or return itself, and element
  tracks;
- what you read from a strip (`strip.output`, `strip.tap`: meters, a
  ducker's key), so a key can arrive before the sound it ducks;
- anything over `PDC_MAX_DELAY_SECONDS`.

This is tested in Node only, not in a browser.

## Real-time rules every device follows

- Nothing allocates inside `process()`. WASM memory is fixed.
- Denormals are flushed in software in every feedback path.
- Parameter changes ramp; nothing switches hard.
- The engine never touches `window`, `document` or `AudioContext` at import
  time. Asset URLs resolve inside factories.
