# Faust devices

Two stock effects, `hall-reverb` and `fet-limiter`, are written in
[Faust](https://faust.grame.fr) and ship as WASM devices on the same C ABI as
the C++ ones (`cpp/common/device_api.h`). The worklet host cannot tell them
apart. Faust runs only when the library is built; no compiler, library or
runtime of it reaches your app.

## Use them

```ts
import { createFetLimiter, createHallReverb } from '@kieranklaassen/kkfonie-studio/dsp'

const hall = await createHallReverb(engine.context, { params: { mix: 0.25, midDecay: 3 } })
const limiter = await createFetLimiter(engine.context, { params: { inputGain: 12 } })
```

Both return a `WasmDevice`, like `createPlateReverb`. `HALL_REVERB_DEVICE`
and `FET_LIMITER_DEVICE` are the definitions, `HALL_REVERB_PARAMS` and
`FET_LIMITER_PARAMS` the tables.

| Device        | Source                                  | Params (id order)                                                                                                                                             |
| ------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hall-reverb` | `re.zita_rev1_stereo`, `fsmax = 96 kHz` | `preDelay` 20–100 ms (60), `crossover` 50–1000 Hz log (200), `lowDecay` 1–8 s (3), `midDecay` 1–8 s (2), `damping` 1.5–23.52 kHz log (6000), `mix` 0–1 (0.35) |
| `fet-limiter` | `co.limiter_1176_R4_stereo`, a ceiling  | `inputGain` 0–40 dB (0), `outputGain` −24–24 dB (0)                                                                                                           |

`hall-reverb` keeps its level as `mix` rises: the output stays within 0.2 dB
of the input on steady sound, and at `mix` 0 the gain is exactly 1. Its delay
lines are sized for 96 kHz; above that it runs, but the longest delays are cut
short.

`fet-limiter` has the Faust library's fixed "R4" law: 4:1 above −6 dB, 0.8 ms
attack, 0.5 s release, level read on `|L| + |R|`. Input gain drives the
signal into that threshold and output gain is make-up. A ceiling after the
compressor catches what the attack misses: below half scale it passes the
sound unchanged, above it a tanh knee approaches full scale and never passes
it. With output gain at 0 dB nothing leaves above 0 dBFS. The knee is not
oversampled.

## How a `.dsp` becomes a device

```
cpp/faust/<name>.dsp
   │  scripts/build-faust.sh   (Faust 2.88.0, pinned, built from the release tarball)
   ├─► cpp/faust/generated/<name>.h        generated C++ class, committed
   └─► src/dsp/devices/faust/<name>.ts     generated ParamSpec table, committed
cpp/faust/<name>.device.cpp                20-line hand-written ABI shim
   │  scripts/build-wasm.sh   (Emscripten 4.0.15, same flags as every device)
   └─► src/dsp/wasm/<name>.wasm            committed artefact, copied to dist/wasm/
src/dsp/devices/<name>.ts                  hand-written defineWasmDevice() + factory,
                                           same shape as plate-reverb.ts
```

CI rebuilds the pinned compiler (cached), reruns `build-faust.sh` and fails
on any diff in `cpp/faust/generated` or `src/dsp/devices/faust`, then
rebuilds every `.wasm` and compares bytes.

Faust can emit WebAssembly itself, but with its own exports and JavaScript
imports, which would need a second worklet processor. Going through C++ keeps
one processor and the same build, native tests and CI checks as every other
device.

The npm build of the compiler has no C++ backend, so `build-faust.sh` builds
the native compiler from the pinned release tarball: C++ backend only, no
LLVM, about a minute on four cores, checked by SHA-256, installed under
`tmp/faust-<version>/`. It uses only its bundled `libraries/`, so a Faust
installed on your machine cannot change the output.

The compiler runs with

```
-lang cpp -nvi -ftz 1 -scn FaustDsp -ns livemix::faust -cn <ClassName>
```

- `-nvi` removes `virtual`, so the DSP is a plain member and `clone()`, the
  one method that would allocate, is dropped at link time.
- `-ftz 1` flushes denormals in every recursive signal; WASM has no hardware
  flush-to-zero.
- `-scn FaustDsp -ns livemix::faust` derive the class from the empty stand-in
  in `cpp/faust/common/faust_runtime.h`, which also provides `UI` and `Meta`.
  None of Faust's architecture files are used.

`cpp/faust/common/faust_device.h` puts the class behind the stereo bus every
device has (2048-frame buffers, input consumed once, no allocation in
`process()`) and turns Faust widgets into `device_set_param` ids.

### Parameter ids

The `UI` stand-in records every active widget (`hslider`, `vslider`,
`nentry`, `button`, `checkbox`) in declaration order, and the position is the
parameter id. `scripts/faust-params-to-ts.mjs` builds the TypeScript table
from the compiler's `-json` output of the same tree, so both sides come from
the `.dsp`.

- Prefix labels with `[0]`, `[1]`, … so the order is explicit.
- The label is the display name; the TypeScript key is its camel case
  (`"Pre-delay"` → `preDelay`, `"Input gain"` → `inputGain`).
- `[unit:ms]` becomes `unit`; `[scale:log]` becomes `taper: 'log'`.
- `set_param` clamps to `[min, max]` and maps `NaN` to the default.
- Smooth anything audible in the `.dsp` (`si.smooth(ba.tau2pole(0.005))`, a
  5 ms time constant); values arrive unsmoothed. A float32 one-pole never
  quite reaches its target: a `1 - mix` dry gain settles around −100 dB, not 0.

## Adding a Faust device

1. Write `cpp/faust/<name>.dsp`: stereo in and out, `[N]`-prefixed labels,
   smoothing on audible parameters, `declare name "<ClassName>"`.
2. Add `build_device <name> <ClassName>` to `scripts/build-faust.sh` and run
   `pnpm build:faust` (the first run builds the compiler into `tmp/`).
3. Write `cpp/faust/<name>.device.cpp` by copying `hall-reverb.device.cpp` and
   changing the include, the class name and the idle hold (how long the
   device waits in silence before it sleeps; `faust_device.h` says what it
   has to cover).
4. Add `build_device <name> cpp/faust/<name>.device.cpp` to
   `scripts/build-wasm.sh`, run `pnpm build:wasm` (Emscripten 4.0.15) and
   commit `src/dsp/wasm/<name>.wasm`. Check the module memory still fits:
   `INITIAL_MEMORY` is 4 MB unless the build gives more.
5. Add a native harness under `cpp/test/` (as `hall_reverb_test.cpp`) and a
   block to `scripts/test-native.sh`; add a WASM test beside
   `src/dsp/__tests__/hall-reverb-wasm.test.ts` and a row to
   `src/dsp/__tests__/device-factories.test.ts`.
6. Write `src/dsp/devices/<name>.ts` (definition and factory, copy
   `hall-reverb.ts`), export it from `src/dsp/index.ts`, and register it as in
   [adding-a-wasm-device.md § 5](./recipes/adding-a-wasm-device.md#5-register-it).
   Add a changeset.

To move to a newer Faust, change `FAUST_VERSION` and `FAUST_TARBALL_SHA256`
in `scripts/build-faust.sh`, rerun it, review the diff in
`cpp/faust/generated`, rebuild the `.wasm` files and commit everything
together; the CI cache key follows the script's hash.

## Licences

- The Faust compiler is GPL. It is a build tool here: nothing of it is
  linked into or shipped with the library.
- The Faust libraries our devices import are LGPL-2.1+ (GRAME sections:
  `basics`, `signals`, `maths`, `delays`, `routes`, `platform`) with the
  libraries' explicit **exception to the LGPL**: "you may create a larger
  FAUST program which directly or indirectly imports this library file and
  still distribute the compiled code generated by the FAUST compiler … under
  your own copyright and license." The reverb (`re.zita_rev1_stereo`), compressor and filter
  functions are Julius O. Smith III's, under the MIT-style STK-4.3 licence, which asks that
  its notice go along: it is in [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md), beside
  that of the C library in the `.wasm` files.
- The `.dsp` sources, the shims and the generated C++ and TypeScript are
  therefore kkfonie-studio's and carry the repository's MIT licence. Each generated
  header keeps the library credits Faust emits in `metadata()`.
