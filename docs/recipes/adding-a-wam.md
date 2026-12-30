# Recipe: adding a WAM (WebAudioModules 2.0 plugin)

A [WAM 2.0](https://www.webaudiomodules.com) plugin loads through
`@kieranklaassen/kkfonie-studio/wam` and becomes an ordinary device: an insert
on a strip, a device on a return, an instrument on an instrument track, or a
registry device every UI lists. Each step links to the part of
[wam.md](../wam.md) with the details.

## 1. Install the optional peers

```sh
npm install @webaudiomodules/sdk@0.0.12 @webaudiomodules/api@2.0.0-alpha.6
```

## 2. Load one plugin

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
console.table(verb.params) // WamParamSpec: ParamSpec + type / step / choices / exponent
verb.setParam('mix', 0.5)
panel.append(await verb.createGui()) // the plugin's own UI
```

Serve the page over HTTPS or localhost; a cross-origin plugin needs CORS on
its server. See [Load a plugin](../wam.md#load-a-plugin) and
[Parameters](../wam.md#parameters).

## 3. Make it a registry device

```ts
import { devices } from '@kieranklaassen/kkfonie-studio'
import { registerWamDevice, wamDeviceDescriptor } from '@kieranklaassen/kkfonie-studio/wam'

// Probe once (instantiates the plugin to read its parameters), register with kind 'wam':
const kbverb = await registerWamDevice(engine.context, 'https://…/kbverb/index.js')
kbverb.id // 'wam:<identifier>'
const another = await devices.create(kbverb.id, engine.context)

// Save { id, name, params, wam, url } to register it again with no probe. A score refers to a WAM the same way:
const { id, name, params, wam, url } = kbverb
localStorage.setItem('kbverb', JSON.stringify({ id, name, params, wam, url }))
const persisted = JSON.parse(localStorage.getItem('kbverb'))
devices.register(wamDeviceDescriptor({ ...persisted, source: persisted.url }))
```

A `DevicePanel` draws its controls from the probed params (switches and
dropdowns from `type`, `step` and `choices`). Call `syncParams()` before
`capturePreset` if the plugin's GUI was used; `getState` and `setState`
carry the plugin's own state. See [Registry](../wam.md#registry-kind-wam) and
[Presets and state](../wam.md#presets-and-state).

## 4. Automate it and play it

Lanes drive it through `wamDeviceParam(verb, 'mix')`, and a WAM synth goes on
an instrument track (`engine.addInstrumentTrack('synth', { device: synth })`).
A lane's cancel clears every pending event of that plugin, MIDI included. See
[Automation](../wam.md#automation) and
[Instruments and MIDI](../wam.md#instruments-and-midi).

## 5. Your own Faust effect as a WAM

`npx @shren/faust2wam cpp/faust/hall-reverb.dsp out/hall-reverb-wam` makes a
plugin directory to serve and load. See
[Faust effect → WAM](../wam.md#faust-effect--wam).

## 6. Before you ship it in an app

- Licence: several gallery plugins publish no licence file. Confirm each one
  with its author and host your own copy
  ([Licensing of the gallery](../wam.md#gallery-known-wam-20-plugins)).
- Latency comes from `getCompensationDelay()`; pass `latencySec` for a plugin
  that reports nothing.
- Check it by hand in a browser: [the list](../wam.md#check-a-plugin-in-a-browser).
