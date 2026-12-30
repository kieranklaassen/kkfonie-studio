# WebAudioModules 2.0 host (`@kieranklaassen/kkfonie-studio/wam`)

`WamDevice` loads a WebAudioModules 2.0 plugin, the browser's plugin format,
and makes it a device. It sits on a strip, a bus or in a rack like any other
device, takes presets from the registry and lanes from the automation engine,
and a WAM synth plays on an instrument track. The step-by-step version is the
[recipe](./recipes/adding-a-wam.md).

## Install

The host is on its own entry, so `.` and `./dsp` never need the WAM SDK
(`pnpm pack:check` fails if they do). Install the two optional peers with
exact versions:

```sh
npm install @webaudiomodules/sdk@0.0.12 @webaudiomodules/api@2.0.0-alpha.6
```

| Package                | Pinned          | Role                                                                                                                                                      | Licence (npm metadata)                                                                          |
| ---------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `@webaudiomodules/sdk` | `0.0.12`        | Host bootstrap: `initializeWamHost` installs the `WamEnv` and a `WamGroup` in the worklet scope. Only `src/initializeWamHost.js` is imported (see below). | MIT; bundles `RingBuffer` from padenot/ringbuf.js under MPL-2.0 (file-level, not vendored here) |
| `@webaudiomodules/api` | `2.0.0-alpha.6` | Types only (`WamNode`, `WamParameterInfo`, `WamDescriptor`, events). Erased at build; the `.d.ts` of `./wam` references it.                               | MIT                                                                                             |

A plugin built against another alpha of the API still loads if it has the
same `WamNode` methods. `./wam` imports only the SDK's
`src/initializeWamHost.js`, because the SDK's index needs `AudioWorkletNode`
when it loads; so `./wam` imports in Node and in server rendering like every
other entry. Plugins bring their own `WamNode`.

## Load a plugin

```ts
import { createEngine } from '@kieranklaassen/kkfonie-studio'
import { WamDevice } from '@kieranklaassen/kkfonie-studio/wam'

const engine = createEngine({ context: new AudioContext() })
const music = engine.addAudioTrack('music')
const verb = await WamDevice.create(
  engine.context,
  'https://www.webaudiomodules.com/community/plugins/wimmics/kbverb/index.js',
  { params: { mix: 0.3 } },
)
music.strip.addInsert(verb)
```

`WamDevice.create(context, source, options)`:

1. installs the WAM host once per `AudioContext` (`ensureWamHost`, two
   `audioWorklet.addModule` calls). Pass `host: { groupId, groupKey }` to
   reuse a host your app already made, or `host: { groupId, initialize }` to
   pick the id or replace the initializer;
2. loads `source`: a URL through `importModule` (default `import(url)`,
   marked `/* @vite-ignore */`), or a constructor you already imported. Its
   default export must have `isWebAudioModuleConstructor === true` and
   `createInstance`;
3. calls `createInstance(groupId, context, initialState)`;
4. reads the parameter info and the compensation delay, mirrors the plugin's
   values and applies `options.params` in one round trip.

The other options are `id` (default `wam:<identifier>`), `latencySec`,
`rampSec` (the bypass crossfade, default 5 ms) and `mpe`.

Serve your page over HTTPS or localhost. A cross-origin plugin needs CORS
headers on its server; the community server has them.

The plugin sits between a wet and a dry gain:

```
input ─┬─► wam.audioNode ─► wet ─┬─► output
       └─────► delay ─► dry ─────┘
```

`bypass` crossfades to dry over 5 ms (`WAM_DEVICE_RAMP_SECONDS`) while the
plugin keeps running, and the dry path is delayed by the plugin's latency, so
bypass moves nothing in time. A plugin without audio input (an instrument:
`numberOfInputs === 0` or `descriptor.hasAudioInput === false`) gets nothing
from `input`.

## Parameters

Each WAM parameter becomes one `WamParamSpec` in `device.params`, keyed by
the WAM id, so `setParam('mix', v)` sets the WAM param `mix`:

| `WamParameterInfo`              | `ParamSpec`    | Note                                                       |
| ------------------------------- | -------------- | ---------------------------------------------------------- |
| position in the table           | `id`           | The contract's numeric id; not sent to the plugin          |
| `label` (or `id`)               | `name`         |                                                            |
| `minValue`, `maxValue`          | `min`, `max`   | boolean → 0..1, choice → 0..choices−1 (SDK rule)           |
| `defaultValue`                  | `default`      | clamped into range                                         |
| `exponent > 0` and `min > 0`    | `taper: 'log'` | otherwise `'linear'`; the exact skew is kept as `exponent` |
| `units`                         | `unit`         |                                                            |
| `type`                          | `type`         | extra field: `float`, `int`, `boolean` or `choice`         |
| `discreteStep` (or 1 for `int`) | `step`         | extra field; `setParam` snaps to it                        |
| `choices`                       | `choices`      | extra field, labels indexed by value                       |

A param with `min >= max` or a value that is not finite is left out of
`params` but kept in `device.paramInfo`, the raw table. `setParam` clamps,
snaps discrete params, remembers the value for `getParam` and sends it; the
plugin smooths the change. `setParams({ … })` sends several in one message.

`getParam` returns the last value the device set or saw. A plugin GUI that
writes to the node directly goes around it, so call
`await device.syncParams()` before you capture a preset. Automation events
the plugin processes update it by themselves.

## Presets and state

- Library presets: `capturePreset`, `applyPreset`, `serializePreset` and
  `parsePreset` work as for every device. A preset is the param map above.
- Plugin state: `await device.getState()` and `await device.setState(state)`
  are the plugin's own state, which can hold more than params (samples,
  sequences). Pass an earlier `getState()` as `initialState` to `create` to
  restore it before the node exists.

For exact recall, save both.

## Registry: `kind: 'wam'`

A registry descriptor needs a param table before an instance exists, and a
WAM only tells it at run time. So you either probe it once or register what
you saved:

```ts
import { devices } from '@kieranklaassen/kkfonie-studio'
import { registerWamDevice, wamDeviceDescriptor } from '@kieranklaassen/kkfonie-studio/wam'

// Probe once (instantiate, read, dispose) and register: id `wam:<identifier>`.
const kbverb = await registerWamDevice(engine.context, KBVERB_URL, {
  presets: { Hall: { mix: 0.4, size: 0.8 } },
})
devices.list({ kind: 'wam' })
const verb = await devices.create(kbverb.id, engine.context, { preset: 'Hall' })

// Later, without a probe, from a saved `{ id, name, params, wam, url }`:
devices.register(wamDeviceDescriptor({ ...persisted, source: persisted.url }))
```

`describeWamDevice` probes without registering. A `WamDeviceDescriptor` has
`url` and the plugin's `wam` descriptor besides the usual fields; `category`
is `'instrument'` for a plugin that says `isInstrument` and `'other'`
otherwise. `devices.create` passes `preset`, `params` and the
`WamDeviceOptions` on to `WamDevice.create`, and reuses the probe's `host` and
`importModule`.

## Automation

WAM automation is timed point values (`wam-automation` events), not
`AudioParam` curves.

- `device.scheduleParam(name, value, contextTime)` sends one event;
  `device.clearScheduled()` drops the plugin's pending queue.
- `wamDeviceParam(device, name, { stepSec })` is a `ScheduledParam` for
  lanes (`LaneWriter`, `ParamRamper`): `setValueAtTime` is one event, and
  linear, exponential and `setTargetAtTime` ramps become a point every
  `stepSec` (default 20 ms, `WAM_AUTOMATION_STEP_SECONDS`) that the plugin
  smooths. `cancelScheduledValues` and `cancelAndHoldAtTime` clear the queue
  and start the next ramp from the remembered value.

```ts
import { ParamLane } from '@kieranklaassen/kkfonie-studio'
import { wamDeviceParam } from '@kieranklaassen/kkfonie-studio/wam'

const lane = new ParamLane({
  min: 0,
  max: 1,
  breakpoints: [
    { timeSec: 0, value: 0 },
    { timeSec: 8, value: 1 },
  ],
})
engine.automation.add(lane, wamDeviceParam(verb, 'mix'))
```

Two limits of the WAM API: `clearEvents()` clears every pending event of the
plugin (all params and MIDI), and a hold keeps the plugin where it is when
the clear lands, not where it would be at `cancelTime`. Lanes write inside
the lookahead, so both are small. Drive one WAM from one set of lanes.

`deviceParamTarget` for modulators works unchanged (it calls `setParam`).

## Instruments and MIDI

`WamDevice` is a `NoteDevice`. `noteOn(noteId, frequency, gain)` and
`noteOff(noteId)` send MIDI note on and off (the nearest note number, the
velocity from `gain`), so a WAM synth goes on an instrument track:

```ts
const synth = await WamDevice.create(engine.context, SYNTH_URL)
engine.addInstrumentTrack('synth', { device: synth })
```

`sendMidi(bytes, time?)` and `scheduleEvents(...events)` pass raw MIDI,
transport, sysex or OSC events through. Effects ignore MIDI.

With `mpe: true` each note goes on its own channel and `noteFinger` bends,
presses and slides it ([fingers.md](./fingers.md)). Use it only for a plugin
that reads MPE; without it the device has no `noteFinger`.

## GUI

```ts
const gui = await device.createGui() // Element | null
panel.append(gui)
device.destroyGui(gui) // or leave it: dispose() destroys every GUI it handed out
```

A plugin without a GUI returns `null`.

## Latency

`getCompensationDelay()` is in samples and becomes `latencySamples` (rounded),
so delay compensation sees it. `latencySec` is that divided by the sample
rate. Pass `latencySec` in the options for a plugin that reports it wrong.

## Dispose

`dispose()` removes the automation listener, destroys every GUI still out,
disconnects the gains and calls the node's `destroy()`. Calling it twice is
safe; after it, `setParam` sends nothing.

## Check a plugin in a browser

The tests run on a fake WAM (`src/wam/__tests__/fake-wam.ts`), so a real
plugin is checked by hand: the host installs, the plugin loads cross-origin,
`params` matches its GUI, `bypass` does not click, `getState()` round-trips
through `initialState`, a lane moves the GUI's knob, and `dispose()` silences
it.

## Faust effect → WAM

Your own Faust effects (`cpp/faust/*.dsp`) can be WAMs without touching this
repo's build: [faust2wam](https://github.com/fr0stbyter/faust2wam)
(`@shren/faust2wam`, LGPL-3.0 tool; the output is yours under the Faust
library exception) generates a static plugin directory:

```sh
npx @shren/faust2wam cpp/faust/hall-reverb.dsp out/hall-reverb-wam          # effect
npx @shren/faust2wam my-synth.dsp out/my-synth -poly                # polyphonic MIDI instrument
```

You can also export from the [Faust IDE](https://faustide.grame.fr) with
`Platform = web`, `Architecture = wam2-ts` or `wam2-poly-ts`. Serve `out/…`
and load its `index.js` with `WamDevice.create`; it comes with a generated
GUI. For the stock effects the WASM path (`./dsp`) is smaller and needs no
SDK. Use WAM to share an effect with other WAM hosts or to load someone
else's.

## Gallery: known WAM 2.0 plugins

The WAM Community index is `https://www.webaudiomodules.com/community/plugins.json`,
each `path` relative to `https://www.webaudiomodules.com/community/plugins/`.
Effects with audio in and out that fit a mixer:

| Plugin                              | Vendor          | Category                     | URL (relative to the community base)                                                    |
| ----------------------------------- | --------------- | ---------------------------- | --------------------------------------------------------------------------------------- |
| KBVerb                              | Wimmics         | Reverb                       | `wimmics/kbverb/index.js`                                                               |
| Grey Hole                           | Wimmics         | Reverb                       | `wimmics/greyhole/index.js`                                                             |
| OWLShimmer                          | Wimmics         | Reverb                       | `wimmics/OwlShimmer/index.js`                                                           |
| OwlDirty                            | Wimmics         | Reverb                       | `wimmics/OwlDirty/index.js`                                                             |
| Microverb                           | Sequencer Party | Reverb                       | `burns-audio/reverb/index.js`                                                           |
| PingPongDelay                       | Wimmics         | Delay                        | `wimmics/pingpongdelay/dist/index.js`                                                   |
| SmoothDelay                         | Wimmics         | Delay                        | `wimmics/SmoothDelay/index.js`                                                          |
| Simple Delay                        | Sequencer Party | Delay                        | `burns-audio/delay/index.js`                                                            |
| GraphicEqualizer                    | Wimmics         | EQ & filter                  | `wimmics/graphicEqualizer/index.js`                                                     |
| Simple EQ                           | Sequencer Party | EQ & filter                  | `burns-audio/simpleEQ/index.js`                                                         |
| SweetWah                            | Wimmics         | EQ & filter                  | `wimmics/sweetWah/index.js`                                                             |
| Stereo Enhancer                     | Wimmics         | Modulation / spatial         | `wimmics/StereoEnhancer/index.js`                                                       |
| StonePhaser, ThruZeroFlanger        | Wimmics         | Modulation                   | `wimmics/stonephaser/index.js`, `wimmics/ThruZeroFlanger/index.js`                      |
| Csound Pitch Shifter                | Wimmics         | Pitch                        | `wimmics/csoundPitchShifter/dist/index.js`                                              |
| DualPitchShifter                    | Wimmics         | Pitch                        | `wimmics/DualPitchShifter/index.js`                                                     |
| Big Muff, TS9 Overdrive, Temper     | Wimmics         | Distortion                   | `wimmics/BigMuff/index.js`, `wimmics/TS9_Overdrive/index.js`, `wimmics/temper/index.js` |
| Simple Distortion                   | Sequencer Party | Distortion                   | `burns-audio/distortion/index.js`                                                       |
| LiveGain, Oscilloscope, Spectrogram | Wimmics         | Visualisation (pass-through) | `wimmics/SRVisualizers/dist/<name>/index.js`                                            |

Instruments in the index (MIDI in, no audio in): Synth-101, Spectrum: Modal,
DRM-16 DrumComputer, Soundfont Player (all Sequencer Party). Not insertable:
Audio Input, Envelope Follower (no audio out), Randomizer, Step Sequencer, the
MIDI and video plugins. Some index entries have the wrong category, so trust
`descriptor.hasAudioInput && hasAudioOutput`, which `WamDevice` reads.

**Licensing of the gallery.** The index carries no licence field. The
`webaudiomodules/wam-examples` repository is MIT; `boourns/burns-audio-wam`
(Sequencer Party) and `boourns/wam-community` publish **no licence file**; the
Wimmics collection mixes sources (pedals exported from Faust — whose libraries
are LGPL with the library exception —, a Csound build, hand-written JS) and
must be checked per plugin. Treat the gallery as a demo catalogue: before a
plugin ships inside Breathwork Live or ambient-live, confirm its licence with
the author and pin a copy on our own origin (the community server is a
volunteer host). The adapter itself adds no licence obligation beyond the
SDK's MIT and the MPL-2.0 ring buffer it bundles.

Not supported yet: event routing between WAMs (`connectEvents`), the
engine's transport sent to plugins, cancelling one param's events, and
dropdowns for `WamParamSpec.choices` in the UI kit.
