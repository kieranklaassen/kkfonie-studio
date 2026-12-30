# Recipe: adding a C++ or Faust device

This page adds a WASM device whose files you write by hand: a port of
existing C++ you want to keep unchanged, or a Faust device. The device lands
in the library with its `.wasm` and parameter table, and every app lists it
with a generated panel.

A new device written for this library is easier as a spec device: one
manifest, one class, and everything else generated. See
[adding-a-spec-device.md](./adding-a-spec-device.md). Its
[rules](./adding-a-spec-device.md#the-class) hold here too: no allocation in
`process()`, no exceptions or RTTI, smoothed parameters, denormals flushed in
every feedback path, bad input survivable.

For Faust the C++ is generated: follow
[faust-devices.md § Adding a Faust device](../faust-devices.md#adding-a-faust-device)
for the `.dsp` to C++ step, then continue from step 3 here.

## 1. The C++: `cpp/devices/<name>/`

```
cpp/devices/tilt-eq/
  TiltEq.h / TiltEq.cpp       the DSP (copied from its source unchanged, or new)
  tilt_eq_device.h / .cpp     livemix::TiltEqDevice: params enum, ramps, in/out buffers, process(frames)
  device_api.cpp              the flat C ABI over one static instance
  device.json                 id, name, wasm path, params path, source { repository, commit, files[{ path, copiedTo, sha256 }] }
```

Keep a ported source byte for byte where you can and put the changes in the
separate `*_device.{h,cpp}`. Record each source file and its SHA-256 in
`device.json`, so the copy can be checked against where it came from.

The device class owns four `float[kMaxBlockFrames]` buffers
(`kMaxBlockFrames` at least 2048; the worklet sends 128-frame blocks) and
exposes `init(sample_rate)`, `set_param(Param, float)`, `in_left/right()`,
`out_left/right()` and `process(frames)`. Stereo in, stereo out. For
`device_api.cpp`, copy `cpp/devices/stereo-widener/device_api.cpp` and
rename the type:

```cpp
extern "C" {
void   device_init(float sample_rate, int max_block_frames) { g_device.init(sample_rate); }
void   device_set_param(int id, float value) { g_device.set_param(static_cast<livemix::TiltEqParam>(id), value); }
float* device_in_left(void)  { return g_device.in_left(); }
float* device_in_right(void) { return g_device.in_right(); }
float* device_out_left(void)  { return const_cast<float*>(g_device.out_left()); }
float* device_out_right(void) { return const_cast<float*>(g_device.out_right()); }
int    device_max_block_frames(void) { return livemix::TiltEqDevice::kMaxBlockFrames; }
void   device_process(int frames) { g_device.process(frames); }
}
```

An instrument also exports `device_note_on(id, frequency, gain)` and
`device_note_off(id)`. Felt is the example: `EXTRA_EXPORTS` in the build
script, and `NoteDevice` on the TypeScript side.

## 2. The native harness: `cpp/test/<name>_test.cpp`

A test built with the system compiler, no browser. Feed a known signal and
compare with the source (a recorded golden, an analytic expectation, or the
original class run side by side). Assert what matters: exact zero after the
tail when the input stops, no NaN, a click-free parameter sweep. Add its
compile line to `scripts/test-native.sh`; `pnpm test:native` runs it. Print
the cost of a 128-frame block at 48 kHz too, for the
[CPU budget](../devices.md#cpu-budget).

## 3. The parameter table: `src/dsp/devices/<name>.ts`

```ts
import { type ParamSpec } from '../../core/params'
import { defineWasmDevice, WasmDevice, type WasmDeviceOptions } from '../WasmDevice'

// Ids must match the C++ enum. Keep in sync.
export const TILT_EQ_PARAMS = {
  tilt: { id: 0, name: 'Tilt', min: -6, max: 6, default: 0, taper: 'linear', unit: 'dB' },
  pivotHz: { id: 1, name: 'Pivot', min: 200, max: 4000, default: 1000, taper: 'log', unit: 'Hz' },
} as const satisfies Record<string, ParamSpec>

export type TiltEqParamName = keyof typeof TILT_EQ_PARAMS

export const TILT_EQ_DEVICE = defineWasmDevice({
  id: 'tilt-eq',
  // Static literal so Vite can rewrite it to a hashed asset URL at build time.
  wasm: () => new URL('../wasm/tilt-eq.wasm', import.meta.url),
  params: TILT_EQ_PARAMS,
  // latencySamples: (sampleRate) => … for lookahead/FIR stages (PDC reads it)
})

export type TiltEq = WasmDevice<typeof TILT_EQ_PARAMS>

export function createTiltEq(
  context: BaseAudioContext,
  options: WasmDeviceOptions<typeof TILT_EQ_PARAMS> = {},
): Promise<TiltEq> {
  return WasmDevice.create(context, TILT_EQ_DEVICE, options)
}
```

The `wasm` path is `../wasm/<name>.wasm` on purpose: it resolves from
`src/dsp/devices/` in the source tree and from `dist/dsp/` in the build.

## 4. Build the `.wasm` and commit it

```sh
# add a build_device block to scripts/build-wasm.sh
build_device tilt-eq \
  cpp/devices/tilt-eq/TiltEq.cpp \
  cpp/devices/tilt-eq/tilt_eq_device.cpp \
  cpp/devices/tilt-eq/device_api.cpp

pnpm build:wasm      # emsdk 4.0.15 → src/dsp/wasm/tilt-eq.wasm
```

The `.wasm` is committed, so users never run Emscripten. CI (and
`scripts/ci-local.sh`) rebuilds every device with the pinned emsdk and fails
if a byte differs, so build with exactly 4.0.15.

## 5. Register it

In `src/dsp/registry.ts`, write a descriptor and add it to
`STOCK_WASM_DEVICES` (add at the end; the order only grows):

```ts
export const TILT_EQ_DESCRIPTOR = wasmDeviceDescriptor(TILT_EQ_DEVICE, {
  name: 'Tilt EQ',
  category: 'eq',
  presets: { Flat: { tilt: 0 }, Bright: { tilt: 3 }, Warm: { tilt: -3 } },
  // experimental: true when over the CPU budget (docs/devices.md)
})
```

Then:

- export the params, device, factory and types from `src/dsp/index.ts`;
- update the tests that list devices: `src/__tests__/public-entry.test.ts`,
  `src/dsp/__tests__/device-contract.test.ts` (a row per device: contract,
  bypass, latency), and the registry and factory tests.

## 6. Document it

Add a row to [Devices not in the generated list](../devices.md#devices-not-in-the-generated-list)
with its params and where it came from, and a line under the
[CPU budget](../devices.md#cpu-budget) if it costs over 3 %. Over 5 % means
`experimental: true`. Add a changeset (`patch`) that names the device.

## 7. Use it

```ts
import { devices } from '@kieranklaassen/kkfonie-studio'
import { createTiltEq, registerStockWasmDevices } from '@kieranklaassen/kkfonie-studio/dsp'

const tilt = await createTiltEq(engine.context, { params: { tilt: 2 } })
music.strip.addInsert(tilt)

// or through the registry every UI lists:
registerStockWasmDevices()
const same = await devices.create('tilt-eq', engine.context, { preset: 'Bright' })
```

Every app sees it in `devices.list()` and gets a generated `DevicePanel` for
it with no change of its own.
