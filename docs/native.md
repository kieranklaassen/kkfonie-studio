# Hosted plug-ins: VST3 and Audio Units (`./native`)

In a desktop app you can use VST3 and Audio Unit plug-ins as devices. A small
native program, the plug-in host (`native/host`, built with JUCE), runs next to
your page, loads the plug-ins and processes the page's audio.
`@kieranklaassen/kkfonie-studio/native` talks to it. A hosted plug-in is a
`Device` like the built-in ones: it goes in a strip's inserts or on an
instrument track, takes `setParam`, is in the registry, is saved in a score and
renders offline.

```ts
import {
  findNativeHost,
  NativeHostClient,
  scanNativeDevices,
} from '@kieranklaassen/kkfonie-studio/native'

const client = await NativeHostClient.connect(findNativeHost()!) // findNativeHost() is null in a browser tab
await scanNativeDevices(client, { registry: engine.devices }) // registers every plug-in it finds

const reverb = await engine.devices.create('native:VST3-Bloom-…', context)
engine.master.addInsert(reverb)
```

The same host lets a page join an Ableton Link session and send Link Audio; see
[link](./link.md). Nothing in `.`, `./dsp` or `./react` depends on `./native`.

```
 desktop shell (Electron, Tauri, ...)
 ├── starts ──────────────►  live-mix-plugin-host          (native/host, JUCE)
 │                             loads VST3 / AU, owns their editor windows
 └── page (cross-origin isolated)
       NativeHostClient  ◄── JSON, ws://127.0.0.1:<port>/control ──►  host
       NativeDevice
         worklet ─ shared memory ─ pump worker ◄── float32, .../audio ──►  host
```

## What you need

- A desktop shell that starts the host and tells the page where it listens.
  `@kieranklaassen/kkfonie-studio/native/shell` is the Node side (build, start,
  stop).
- A cross-origin isolated page, served with `Cross-Origin-Opener-Policy:
same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. The worker and
  worklet scripts need the `Cross-Origin-Embedder-Policy` header too. The audio
  bridge needs `SharedArrayBuffer`. `NativeDevice.create` throws a clear error
  when `crossOriginIsolated` is false.
- The host binary, built once per machine. The npm package ships its source,
  not a binary.

## Building the host

```sh
node node_modules/@kieranklaassen/kkfonie-studio/native/host/build.mjs --out build/plugin-host
```

In this repository, `pnpm host:build` builds it with the two test plug-ins into
`tmp/plugin-host`. You need CMake 3.22 or newer, a C++20 compiler and, on Linux,
the X11 and ALSA development packages listed in
[`native/host/README.md`](../native/host/README.md). JUCE 9.0.2 comes from
`-DJUCE_DIR`, `$JUCE_DIR` or `~/JUCE`, or is fetched at the pinned tag. The
first build takes a few minutes.

Formats: VST3 on every platform, Audio Units on macOS too.

From Node:

```js
import { buildPluginHost, pluginHostBinaryPath } from '@kieranklaassen/kkfonie-studio/native/shell'

const binary = buildPluginHost({ buildDir: 'build/plugin-host' }) // runs CMake
pluginHostBinaryPath('build/plugin-host') // where an earlier build put it
```

| `BuildPluginHostOptions` | Default                           | What it does                                               |
| ------------------------ | --------------------------------- | ---------------------------------------------------------- |
| `buildDir`               | required                          | CMake's build directory                                    |
| `config`                 | `'Release'`                       | Or `'Debug'`                                               |
| `juceDir`                | `$JUCE_DIR`, `~/JUCE` or a fetch  | A JUCE checkout at the pinned version                      |
| `link`                   | true                              | Build Ableton Link into the host ([licensing](#licensing)) |
| `linkDir`                | `$LINK_DIR` or the pinned release | A Link checkout with its submodules                        |
| `testPlugins`            | false                             | Also build the test plug-ins and their Link peer           |
| `jobs`                   | CMake's default                   | Parallel compile jobs                                      |
| `stdio`                  | `'inherit'`                       | Where CMake's output goes                                  |

## The shell's side

```js
import { startPluginHost } from '@kieranklaassen/kkfonie-studio/native/shell'

const host = await startPluginHost({ binary, dataDir: join(userData, 'plugin-host') })
// hand { url: host.url, token: host.token } to the page, then on quit:
await host.stop()
```

`startPluginHost` waits for the host's ready line
(`{"ready":true,"protocol":1,"port":…,"token":"…"}`). The host picks a free
loopback port and a random token unless you pass `port` and `token`. It keeps
the scanned plug-in list in `dataDir` (`plugins.xml`), so only the first scan is
slow. It exits when its parent goes away (its standard input closes).

Other options: `args`, `env`, `wrapper` (run it under another program, such as
`['xvfb-run', '-a']`), `timeoutMs` (default 15000), `onExit`, `onLog`. The
result has `url`, `token`, `port`, `protocol`, `pid`, `process`, `exit` and
`stop()`.

The page reads the address from `globalThis.liveMixHost`, which is where
`findNativeHost()` looks. In Electron that is one line in a preload script:
`contextBridge.exposeInMainWorld('liveMixHost', { url, token })`.

## The page's side

`NativeHostClient.connect(address, { createSocket?, timeoutMs? })` connects
(timeout default 5000 ms).

- `client.plugins()` returns the list the host already knows, without
  scanning. `client.known()` adds what scans left out.
- `client.scan(options)` searches the standard folders (and `paths`), reports
  each file on `scanProgress`, and returns `{ plugins, failed, crashed, names,
reasons }`.
- `client.stopScan()` ends a running scan: `scan()` resolves with what it found
  and `stopped: true`, and the next scan carries on from there.

| Scan option    | Default | What it does                                                                              |
| -------------- | ------- | ----------------------------------------------------------------------------------------- |
| `paths`        | none    | More folders to search                                                                    |
| `defaultPaths` | true    | With false only `paths` are searched, and Audio Units (listed by the system) are left out |
| `rescan`       | false   | Forget the list and everything left out before                                            |
| `retry`        | none    | Entries of `failed` or `crashed` to try again                                             |
| `idle`         | 10      | Seconds a plug-in may wait without using the processor before it is left out              |
| `timeout`      | 120     | Seconds one plug-in may take in all. The only limit for version 3 Audio Units             |
| `perProcess`   | 40      | Plug-ins per scan process before a fresh one takes over                                   |

Scans run in a separate process, so a plug-in that crashes while scanned is
left out and the scan goes on. A plug-in that stalls (for example one that waits
on a licence dialog) is left out by `idle`. Left-out plug-ins are in `crashed`;
files that held no plug-in are in `failed`, with `reasons` where the scan could
tell (no program in the bundle, built for another processor, the system's
error). `names` gives a display name for each, since Audio Units are listed by
code. Both lists are kept, so later scans do not open them again unless you pass
`retry` or `rescan`. A plug-in that crashes after others in the same process
gets a process to itself before it is left out.

On a Mac the scan process keeps its windows off screen and never comes to the
front. `LIVE_MIX_SCAN_WINDOWS=1` in the host's environment lets them show.

The list is saved during a scan. After a host quits half way,
`client.info.scanUnfinished` is true, `plugins()` has what was found, and the
next scan carries on. While scanning, the host and its scan process share two
files in the data directory (`live-mix-scan-….list` and `.results`); a host
killed during a scan leaves them behind.

`registerNativeDevices(client, plugins, { registry, defaults })` registers
without scanning. `defaults` are `NativeDevice` options for every plug-in, plus
`onLoadError(plugin, error)`. Each plug-in registers as:

| Field         | Value                                                                   |
| ------------- | ----------------------------------------------------------------------- |
| `id`          | `native:<plug-in id>`; the plug-in id holds format, name and two hashes |
| `kind`        | `'native'`                                                              |
| `category`    | `'plugin'` (listed as "Plug-ins"), or `'instrument'` for an instrument  |
| `params`      | `{}` with `dynamicParams: true`: the table is only known once loaded    |
| `description` | `"VST3 plug-in by KKFonie (Fx)."`                                       |

`NativeDevice.create(context, client, pluginId, options)` creates one without a
registry:

| Option                    | Default                     | What it does                                             |
| ------------------------- | --------------------------- | -------------------------------------------------------- |
| `id`                      | `native:<plug-in id>`       | `Device.id`                                              |
| `params`                  | none                        | Starting parameter values                                |
| `state`                   | none                        | Starting state (base64)                                  |
| `latencyFrames`           | `bridgeLatencyFor(context)` | Bridge latency, a multiple of 128 from 128 to 8192       |
| `connectTimeoutMs`        | 5000                        | How long to wait for the audio connection                |
| `panelParamCount`         | 12                          | How many parameters `panelParams` names                  |
| `rampSec`                 | 0.005                       | Bypass crossfade                                         |
| `mpe`                     | false                       | Send notes with fingers as MPE ([fingers](./fingers.md)) |
| `processorUrl`, `pumpUrl` | the package's               | Where the worklet and worker scripts are                 |

### Parameters

Every automatable parameter is a device parameter named `p<the plug-in's
parameter id>`, stable across sessions and plug-in versions, in the plug-in's
order. Values are normalised: continuous parameters are 0 to 1, stepped ones are
integer choices with the plug-in's labels in `spec.choices`. The plug-in's own
bypass is left out; the device's `bypass` (a 5 ms crossfade) replaces it.

`device.paramText(name)` is the plug-in's text for the value ("2.4 s",
"Plate"), rounded to about three figures when the plug-in prints every digit
(`tidyParamText`). `DevicePanel` shows it. `device.panelParams` names the first
12 parameters for a generated panel; automation, presets and scores reach all.

### The plug-in's own window

`device.hasEditor`, `openEditor()`, `closeEditor()`, `editorOpen`. The window
belongs to the host process. `DevicePanel` shows an Edit button for any device
with `openEditor`. Edits there arrive on `device.onEdit(({ name, value }) => …)`
and `device.onChange`.

`followNativeEdits(document, renderer, options)` writes those edits into a
score document, one undo step per drag:

| Option         | Default    | What it does                                                    |
| -------------- | ---------- | --------------------------------------------------------------- |
| `gestureGapMs` | 800        | Changes closer than this are one drag                           |
| `now`          | `Date.now` |                                                                 |
| `label`        | none       | `(deviceName, paramName) => string` for the undo label          |
| `state`        | true       | Also keep each plug-in's state in the document                  |
| `stateDelayMs` | 500        | Read the state this long after the last change from the plug-in |
| `statePollMs`  | 5000       | Read it this often while the window is open; 0 never            |
| `onStateError` | ignore     | Gets failed state reads                                         |

### State

`getState()` returns what the plug-in would save in its own preset file, as
base64. `setState(state)` or the `state` option restores it. Use it for what
parameters do not cover (a loaded sample, a mode without a knob). `setState`
with the state the device last read or loaded does nothing and resolves `false`.
`device.onStateChange(listener)` fires when the state may have changed without a
parameter moving (a program picked, a file loaded, the window closed). A hosted
plug-in is a `StatefulDevice` (`isStatefulDevice(device)`).

### Instruments

An instrument takes `noteOn(noteId, frequency, gain)` and `noteOff(noteId)` like
every `NoteDevice`, sent as the nearest MIDI note, and raw MIDI through
`sendMidi(bytes)`.

## Latency

A hosted plug-in reports `device.latencySamples`: the bridge's latency plus the
plug-in's own. The engine's delay compensation lines up the other tracks.

The bridge's share is `bridgeLatencyFrames`. The default,
`bridgeLatencyFor(context)`, is the audio device's buffer plus 512 frames (640
on a 128-frame device, 1024 on a 512-frame one), because the browser renders in
bursts as long as the device buffer. A late answer plays as silence for that
block and counts in `device.underruns`. Set `latencyFrames` to trade safety for
tightness. `device.onStats` reports round-trip times and underruns once a
second.

## Offline rendering

Hosted plug-ins render in an `OfflineAudioContext`. The devices on a context
share one `OfflineBridgeClock` that pauses the render every
`bridgeLatencyFrames` until the host has caught up. The result is exact and the
same every time.

- An `OfflineAudioContext` takes one `suspend` per block. If you also pause the
  render (to send a note at its time), use `holdRenderAt(context, timeSec,
task)` from the main entry, which shares the pause with the clock. A direct
  `context.suspend` will collide.
- Create the device before `startRendering()`.

Notes sent to a hosted instrument while the render is held reach the plug-in at
the start of that block. `await device.notesDelivered()` inside the hold's task
waits until they have gone.

## In a score

A hosted plug-in is a `ScoreDevice` like any other: `deviceId` is the registry
id and `params` holds the `p…` values.

- A plug-in missing on this machine (or in a browser tab):
  `registerMissingNativeDevices(score, registry)` registers a stand-in for each
  (`unavailable: true`, named "… (not available)"). Audio passes through, every
  parameter and the state are kept, and the score saves unchanged. Call it after
  registering the plug-ins that are there and before loading the score. Pickers
  skip `unavailable` descriptors.
- A plug-in that fails to load (removed file, refused sample rate, host gone)
  comes back from the registry as the same stand-in with a `notice` saying why,
  which `DevicePanel` shows. `defaults.onLoadError` hears about it. The
  stand-in takes notes and plays nothing, so the track stays in the document.
  `NativeDevice.create` called directly rejects instead.
- What no parameter shows lives in `ScoreDevice.state` (base64). The renderer
  creates the plug-in from it with `params` on top. `followNativeEdits` keeps it
  current: it reads the state when a plug-in first appears without one,
  `stateDelayMs` after the last change from the plug-in, when the plug-in says
  its state changed, when its window closes, and every `statePollMs` while the
  window is open. Each read that differs goes into the document as
  `device.setState` without an undo step. `await captureNativeState(document,
renderer)` reads every hosted plug-in now; call it before you save, export or
  close.

## When the host goes away

`device.status` is `'connecting'`, `'running'` or `'stopped'`
(`device.onStatus`). An effect passes its input through dry while connecting,
then crossfades to the plug-in. If the host crashes or quits, the device stops
and passes its input through dry, and the client's `close` event fires. Nothing
reconnects by itself: start the host again, connect a new client and create the
devices again.

## Limits

- Stereo in and out on the main bus only. No side-chain, no extra outputs.
- MIDI a plug-in sends out is dropped.
- Notes have fingers only with `mpe: true`, for a plug-in that reads MPE.
- A large state that reads differently every time grows the log while the
  window is open; `statePollMs: 0` stops the polling. Undo does not restore a
  plug-in's state.
- The play head has tempo and a running flag (`client.setTransport({ bpm,
playing })`), no song position.
- Sample rate and largest block are fixed when the plug-in loads.
- All loaded plug-ins run in one host process, so one crash takes down the
  others. Only scans get their own process.
- Windows builds are untested. Commercial macOS plug-ins with copy protection,
  plug-in windows on a real macOS desktop, and a signed or notarised host are
  untested.

## Testing an application without the host

`@kieranklaassen/kkfonie-studio/testing` has `FakePluginHost`: the control
protocol over a fake socket, with two plug-ins (`FAKE_REVERB`, `FAKE_SYNTH`)
and a record of what it was asked. It moves no audio.

```ts
const host = new FakePluginHost()
const client = await NativeHostClient.connect(FAKE_HOST_ADDRESS, {
  createSocket: host.createSocket,
})
registerNativeDevices(client, await client.plugins(), { registry })
host.emit('params', {
  slot: 's1',
  changes: [{ index: 0, value: 0.7, text: '7', origin: 'plugin' }],
})
```

## The protocol (version 1)

Two WebSocket paths on `ws://127.0.0.1:<port>`, both refused without
`?token=<token>`. The host listens on the loopback interface only.

### `/control?token=…`: JSON text frames

A request is `{ "id": 1, "method": "load", "params": { … } }`; its answer is
`{ "id": 1, "result": { … } }` or `{ "id": 1, "error": { "message": "…" } }`.
A request without `id` gets no answer. A frame with an `event` field is a
notification from the host. Closing the connection unloads every plug-in it
loaded.

| Method         | Params                                                                     | Result                                                  |
| -------------- | -------------------------------------------------------------------------- | ------------------------------------------------------- |
| `hello`        |                                                                            | `NativeHostInfo` (protocol, formats)                    |
| `plugins`      |                                                                            | `{ plugins, failed, crashed, names, reasons }`, as kept |
| `scan`         | `{ paths?, defaultPaths?, rescan?, retry?, idle?, timeout?, perProcess? }` | `{ plugins, failed, crashed, names, reasons }`          |
| `stopScan`     |                                                                            | `{ stopped }`; the scan answers with what it found      |
| `load`         | `{ plugin \| file, name?, sampleRate, blockSize, state? }`                 | `NativeSlotInfo` (slot, params)                         |
| `unload`       | `{ slot }`                                                                 | `{}`                                                    |
| `setParam`     | `{ slot, index, value }` (normalised; usually sent without `id`)           | `{}`                                                    |
| `getParams`    | `{ slot }`                                                                 | `{ params }`                                            |
| `getState`     | `{ slot }`                                                                 | `{ state }` (base64)                                    |
| `setState`     | `{ slot, state }`                                                          | `{ params, latencySamples }`                            |
| `showEditor`   | `{ slot }`                                                                 | `{ showing }`                                           |
| `hideEditor`   | `{ slot }`                                                                 | `{}`                                                    |
| `setTransport` | `{ bpm?, playing? }` (a field left out keeps its value)                    | `{}`                                                    |

| Event          | Fields                                                                                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scanProgress` | `format`, `file`, `name`, `progress` (0..1 within the format)                                                                                            |
| `params`       | `slot`, `changes: [{ index, value, text, origin }]`; `origin` is `client` (the echo of a `setParam`) or `plugin` (its editor, a preset, a state restore) |
| `latency`      | `slot`, `latencySamples`: the plug-in changed its latency                                                                                                |
| `editorClosed` | `slot`: the person closed the window                                                                                                                     |
| `stateChanged` | `slot`: the plug-in told its host its state changed in a way no parameter shows (a program, a loaded file); read it with `getState`                      |

The types are in `src/native/protocol.ts`. The Ableton Link messages (`link`,
`linkPing`, `linkStart`, `linkStop`, the `link` event and the `/link-audio`
and `/link-audio-in` paths) are in [link.md](./link.md#the-messages).

### `/audio?token=…&slot=…&out=2`: binary frames

One connection per loaded plug-in. Every frame starts with four little-endian
unsigned 32-bit integers, `[type, frames, channels, sequence]`, 16 bytes.

- Type 1, process. The page sends `channels` × `frames` float32 samples,
  planar (all of channel 0, then channel 1); the host answers with a frame of
  the same shape and `sequence`, holding the plug-in's output. At most 512
  frames a block.
- Type 2, MIDI. `frames` holds the byte count; the bytes follow, padded to
  four. The message is applied at the start of the next block processed.

The connection closes when the plug-in is unloaded.

## Licensing

kkfonie-studio is MIT. The host is built with JUCE, which has its own terms: the
**host binary** you build falls under the AGPLv3, or under the JUCE licence
you hold if you have one. That concerns the binary and distributing it, not
this package's JavaScript, which contains no JUCE code. Read JUCE's licence
before you ship a build of the host to anyone. VST is a trademark of Steinberg
Media Technologies GmbH.

The default build also contains Ableton Link, which is GPL (version 2 or
later) unless you hold Ableton's proprietary licence; `--no-link` leaves it
out. See [link.md](./link.md#licensing).
