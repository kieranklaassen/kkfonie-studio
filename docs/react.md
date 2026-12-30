# React

`@kieranklaassen/kkfonie-studio/react` connects the engine to React. It has hooks that re-render when the engine changes, and a styled kit of controls built on them: knobs, faders, meters, a mixer, device plates, a timeline and more. It is the only entry that imports React. `react >= 18` is an optional peer, with `react-dom >= 18` for the portal a picker opens in. Everything renders on the server too.

```tsx
import type { Engine } from '@kieranklaassen/kkfonie-studio'
import '@kieranklaassen/kkfonie-studio/react/styles.css'
import { LiveMixProvider, MixerView, TransportBar } from '@kieranklaassen/kkfonie-studio/react'

export function Studio({ engine }: { engine: Engine }) {
  return (
    <LiveMixProvider engine={engine}>
      <TransportBar />
      <MixerView />
    </LiveMixProvider>
  )
}
```

To see it all running, start [the playground](#the-playground) with `pnpm playground`.

## Hooks

Every hook subscribes to the engine's change events through `useSyncExternalStore` and re-renders only when its value changed. Values the engine does not announce, such as the playhead while playing and meter levels, are sampled on `requestAnimationFrame` (`fps`, default 30). Setters use the engine's own ramps.

```tsx
import type { Engine } from '@kieranklaassen/kkfonie-studio'
import {
  LiveMixProvider,
  useDeviceParam,
  useEngine,
  useMeter,
  useSchedule,
  useTrack,
  useTransport,
} from '@kieranklaassen/kkfonie-studio/react'

function App({ engine }: { engine: Engine | null }) {
  return (
    <LiveMixProvider engine={engine}>
      <Transport />
      <Strip name="pad" />
    </LiveMixProvider>
  )
}

function Transport() {
  const { playing, positionSec, toggle } = useTransport()
  const { peak, lufsShortTerm } = useMeter() // engine.master
  return (
    <button onClick={toggle}>
      {playing ? 'Pause' : 'Play'} {positionSec.toFixed(1)} s · {peak.toFixed(2)} ·{' '}
      {lufsShortTerm.toFixed(1)} LUFS
    </button>
  )
}

function Strip({ name }: { name: string }) {
  const pad = useEngine().track(name)
  const { level, pan, audible, setLevel, setPan, toggleMute, toggleSolo } = useTrack(pad)
  const { sounding, upcoming } = useSchedule(pad, { horizonSec: 8 })
  const cutoff = useDeviceParam(pad.strip.inserts[0], 'frequency')
  // cutoff: { value, normalized, spec, set, setNormalized, reset }
  // …
  return null
}
```

| Hook                                      | Reads                                                                                                                       | Writes                                                                                                                                  |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `useEngine()`, `useMaybeEngine()`         | The provided `Engine`; the first throws without one, the second returns null                                                |                                                                                                                                         |
| `useTransport(transport?, { fps })`       | `state`, `playing`, `positionSec`, `position`, `iteration`, `pass`, `loop`, `finished`                                      | `start`, `pause`, `stop`, `seek`, `setLoop`, `toggle`                                                                                   |
| `useStrip(strip)`                         | `level`, `pan`, `inputGain`, `mute`, `solo`, `soloSafe`, `audible`, `implicitlyMuted`, `inserts`                            | `setLevel`, `setPan`, `setInputGain`, `setMute`, `toggleMute`, `setSolo`, `toggleSolo`, `addInsert`, `removeInsert`, `touch`, `release` |
| `useTrack(track \| name)`                 | `useStrip` for any track kind, by object or name                                                                            | Same                                                                                                                                    |
| `useGroup(group \| name)`                 | `useStrip` plus `members`                                                                                                   | `add`, `remove`                                                                                                                         |
| `useMeter(source?, { fps, active })`      | `peak`, `rms`, `peakDb`, `lufs`, `lufsShortTerm`, `truePeakDb`                                                              |                                                                                                                                         |
| `useDeviceMeter(device, name, options?)`  | One of a device's own readings, such as gain reduction                                                                      |                                                                                                                                         |
| `useDevice(device, { registry, writes })` | `values`, `bypass`, `params`, `modulations`, `descriptor`, `presets`                                                        | `setParam`, `setMany`, `touchMany`, `releaseMany`, `setBypass`, `toggleBypass`, `applyPreset`, `capturePreset`, `reset`                 |
| `useDeviceParam(device, name)`            | `value`, `normalized` (taper-aware), `spec`                                                                                 | `set`, `setNormalized`, `reset`                                                                                                         |
| `useLane(lane)`                           | `breakpoints`, `version`, `valueAt`                                                                                         | `add`, `remove`, `replace`, `clear`                                                                                                     |
| `useModulation(matrix?)`                  | `routes`, `targets`, `routesFor`                                                                                            | `map`, `unmap`, `setRoute`, `attach`, `detach`                                                                                          |
| `useSampleStore(store?)`                  | `metrics`, `ids`                                                                                                            | `load`, `forget`, `pin`, `unpin`, `setBudgetBytes`, `evict`                                                                             |
| `useEngineStats(stats?)`                  | `glitches`, `underrunRatio`, `averageLoad`, `peakLoad`, `supported`, `loadSource`, `glitchSource`, `underrunSec`, `devices` | `reset`, `recordGlitch`                                                                                                                 |
| `useClips(track \| list)`                 | `clips`, sorted                                                                                                             | `add`, `update`, `remove`, `set`, `replaceFrom`, `clear`                                                                                |
| `useSchedule(track, { horizonSec, fps })` | `sounding`, `upcoming`, `positionSec`, `playing`; `horizonSec` 8 and `fps` 10 by default                                    |                                                                                                                                         |
| `useControlSurface(surface, { events })`  | `mappings`, `learning`, `lastEvent`                                                                                         | `beginLearn`, `cancelLearn`, `map`, `unmap`, `unmapSource`, …                                                                           |
| `useLearn(surface, target)`               | `armed`, `busy`, `mapping`, `label` (`CC 74 · ch 1`)                                                                        | `begin`, `cancel`, `toggle`, `unmap`                                                                                                    |
| `useSession(session)`                     | `scenes`, `tracks`, `cells[scene][track]`, `statuses`, `quantize`                                                           | `launchScene`, `launchSlot`, `releaseSlot`, `stopSlot`, `stopTrack`, `stopAll`, `setQuantize`                                           |
| `useSlot(session, id)`                    | `slot`, `status`, `state`, `playing`, `queued`, `stopping`                                                                  | `launch`, `release`, `stop`                                                                                                             |
| `useArbiter(arbiter?)`                    | `holds`, `locks`, `pending`, `revision`                                                                                     | `apply`, `touch`, `release`, `lock`, `unlock`, `cancel`, `undo`, `redo`, …                                                              |
| `useArbiterTarget(target, arbiter?)`      | `heldByMe`, `heldByOther`, `agentPending`, `status`                                                                         | `touch`, `release`                                                                                                                      |
| `useVersions(history?)`                   | `versions`, `latest`, `bytes`, `revision`                                                                                   | `save`, `checkpoint`, `restore`, `remove`, `diff`, `scoreOf`, `open`                                                                    |

`LiveMixProvider` takes:

| Prop       | What it is                                                                                                                    |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `engine`   | The `Engine`, or null                                                                                                         |
| `frame`    | A `FrameScheduler` for sampled hooks; `requestAnimationFrame` by default. Tests drive it with `ManualFrames`                  |
| `arbiter`  | An `Arbiter`. With one, strip and device setters write score operations as the human author ([arbitration](./arbitration.md)) |
| `versions` | A `VersionHistory` for `useVersions`                                                                                          |

- Hooks that default to a part of the engine (`useTransport()`, `useMeter()`) need the provider. Every hook also takes the object directly.
- All sampled hooks share one frame loop. Hooks with the same `fps` fire on the same frames.
- For your own hooks: `useExternalSnapshot(subscribe, read, isEqual?)`, `useFrameSampled(active, intervalMs, sample)`, `normalizeParam` and `denormalizeParam`.
- To update the DOM on frames without React state: `subscribeFrameSampled(scheduler, intervalMs, sample, onValue, isEqual?)` calls `onValue` with each changed value, and `subscribeFrames(scheduler, intervalMs, onFrame)` is the bare frame. Both return a stop function. `useFrameScheduler()` gives the scheduler.
- Under automation, call `writer.override(engine.now())` before `set` and `writer.release()` on pointer-up. The hooks do not reach the `LaneWriter`; do it in the kit's `onChangeStart` and `onChangeEnd` ([automation](./concepts/automation.md#the-override)).

## The kit

Styled components over the hooks, from the same entry. Import the stylesheet for the default theme, then use the components inside a `LiveMixProvider`:

```tsx
import type { Engine } from '@kieranklaassen/kkfonie-studio'
import '@kieranklaassen/kkfonie-studio/react/styles.css'
import {
  DeviceChainView,
  LiveMixProvider,
  MixerView,
  TimelineView,
  TransportBar,
} from '@kieranklaassen/kkfonie-studio/react'

function Studio({ engine }: { engine: Engine }) {
  return (
    <LiveMixProvider engine={engine}>
      <TransportBar />
      <MixerView returns={[hall]} onSelectStrip={(host) => select(host)} />
      <DeviceChainView strip={engine.track('pad')} />
      <TimelineView pixelsPerSecond={48} />
    </LiveMixProvider>
  )
}
```

| Component                                   | What it draws                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Knob`, `Fader`                             | Sliders (`role="slider"`), controlled (`value`) or not (`defaultValue`). Drag (Shift for fine), wheel, arrow keys, PageUp, Home, End; double-click or Delete resets. Tapers: `linear`, `log`, `skewed`, `fader`. `onChangeStart` and `onChangeEnd` wrap a gesture. A knob with two places (`wholeSteps`, one step over its whole travel) is an on/off switch pressed with a click or Enter |
| `Meter`                                     | Peak, RMS, LUFS and true-peak bars in dB with a peak-hold mark, from a `MeterSource` or a `reading`                                                                                                                                                                                                                                                                                        |
| `TransportBar`                              | Play/pause, stop, position (`m:ss.t`), loop toggle with length, loop pass                                                                                                                                                                                                                                                                                                                  |
| `ChannelStripView` (`MixerStrip`)           | Inserts, sends, pan, a dB fader (−60 to +6, unity tick, −∞ at the bottom), mute, solo and a meter (`meter` prop)                                                                                                                                                                                                                                                                           |
| `MixerView`, `MasterStripView`              | Tracks (plus `inputs`), groups, `returns` and the master. Lists default to the engine's `tracks` and `groups`                                                                                                                                                                                                                                                                              |
| `DevicePanel` (`DeviceView`), `DeviceFrame` | One knob per `ParamSpec` (`choiceLabels` for choices), bypass on the power switch, a preset picker. `DeviceFrame` is the frame alone                                                                                                                                                                                                                                                       |
| `DeviceChainView`                           | An insert chain as panels or [plates](#device-plates), with move, drag to reorder, remove and an add picker grouped by category                                                                                                                                                                                                                                                            |
| `DevicePlate`                               | A device drawn as an object of its own from a skin ([below](#device-plates))                                                                                                                                                                                                                                                                                                               |
| `TimelineView`, `Waveform`                  | Lanes of clips placed in seconds, `sounding` and `upcoming` from `useSchedule`, the loop, a playhead and waveforms. Click or arrow the ruler to seek                                                                                                                                                                                                                                       |
| `DeviceToggle`, `ToggleButton`              | The square power switch, and a pressed/unpressed button for mute, solo and loop                                                                                                                                                                                                                                                                                                            |
| `GridView`                                  | The session grid over `useSession`: a slot button per cell (`data-state` empty, stopped, queued, playing, recording, stopping), scene launch, stop per track, stop all, and quantise (`quantizeKey`, `quantizeLabel`)                                                                                                                                                                      |
| `VersionList`                               | The saved versions of a score                                                                                                                                                                                                                                                                                                                                                              |

`DeviceChainView` props:

| Prop            | What it does                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `strip`         | A track, a strip, or a bus such as `engine.master`                                              |
| `pinned`        | Hides the first `n` inserts your app owns and keeps them first                                  |
| `filter`        | Narrows the add picker                                                                          |
| `skin`          | Draws plates in place of panels (`deviceSkin`)                                                  |
| `upright`       | Stands every plate up                                                                           |
| `presetPicker`  | `(device, index) => node`, your own preset picker on each device                                |
| `deviceActions` | `(device, index) => node`, your own tool cells between the move and remove cells                |
| `dropAt`        | Where something dragged in from outside would land, among the devices shown; `null` for nothing |
| `knobHint`      | `(device, param) => string`, a line added to a knob's info text                                 |

- Under an arbiter, a chain on a strip the score holds (or the master) adds, removes and moves devices with score operations, so they are saved and undoable.
- The latency alignment stage `engine.alignLatency()` adds is never shown, moved or removed. Every index the chain uses counts only the devices shown. `useInserts` leaves it out too.
- To drag a device, take it by its title bar, its grip or a plate's face. Escape cancels. For a rack you draw yourself, use `useChainReorder` and mark the handle with `data-lm-drag-handle`.
- `chainDropIndex(chain, clientX)` reads the drop index for a pointer over `.lm-chain`. `dropIndex(spans, x)` and `dropMarkerPosition(spans, index)` do the same over `ItemSpan`s.

A knob with `modulation` shows a value that moves on its own: a dot, an arc for the swing and an arc to the current value, drawn on frames. `DevicePlate` and `DevicePanel` pass it for every parameter the device moves itself (`knobModulation(device, name, modulation)`), so an LFO a score routes onto a knob shows with nothing more from you.

The maths is exported for your own controls: `useParamControl`, `normalizeValue`, `quantize`, `faderDbToLevel`, `dbToMeterPosition`, `formatControlValue`, `paramStep` and more. Every value shown comes from the DSP's own formula: the fader is `gainToDb` of the strip level, and meters are `gainToDb` of the analyser peak.

Limits:

- `Engine` has no public list of returns or live inputs, so `MixerView` takes them as `returns` and `inputs`.
- `ChannelStripView` with `meter={true}` (the default) taps an analyser off `strip.output` on mount, which creates the strip's nodes. Pass `meter={false}` where that matters.
- The master `Bus` keeps no set level, so its fader is uncontrolled.

### Theming

Every colour, size and font is a `--lm-*` CSS variable. The stylesheet's default is JAXA-Zen: Paper White `#FDFDFB`, Ceramic Grey `#F4F4F0`, Obsidian `#1A1A1A`, Vermillion `#E63946`. Set a theme on any element:

```tsx
;<div data-lm-theme="graphite">…</div>
;<div className="lm-root" style={themeStyle(jaxaZenDark)}>
  …
</div>
```

| `data-lm-theme` | Object         | Ground | Palette                                                     |
| --------------- | -------------- | ------ | ----------------------------------------------------------- |
| `light`         | `jaxaZenLight` | light  | The default, also on `:root` and `.lm-root`                 |
| `dark`          | `jaxaZenDark`  | dark   | The same palette on Obsidian                                |
|                 | `ambientWater` | dark   | Water and moss, for `themeStyle` only                       |
| `graphite`      | `graphite`     | dark   | Green-grey surfaces, mint accent                            |
| `paper`         | `paper`        | light  | Off-white paper, ink rules, water-to-grass paint            |
| `water`         | `water`        | dark   | `ambientWater`'s deep water and moss                        |
| `dusk`          | `dusk`         | dark   | Indigo-grey surfaces, peach accent                          |
| `night`         | `night`        | dark   | Near black with a warm cast, dim amber accent               |
| `sand`          | `sand`         | light  | Oat surfaces, brown ink, terracotta accent                  |
| `groovebox`     | `groovebox`    | light  | Warm grey body, near-black ink, orange accent               |
| `chalk`         | `chalk`        | light  | White surfaces, black ink, grey rules, one blue accent      |
| `mist`          | `mist`         | light  | Cool off-white, blue-grey rules, slate ink, lavender accent |

`LM_TOKENS` lists every variable. `themes` holds the theme objects, and `tokenVar` and `tokenRef` name a token in CSS.

The stylesheet derives a second set of tokens from each theme with `color-mix`, so surfaces differ without colours of your own:

| Token                                        | What it is                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------ |
| `--lm-bar`, `--lm-pane`, `--lm-head`         | Three grounds: the lowest (a top bar, gaps), a pane on it, a pane's head |
| `--lm-edge`                                  | The line around a block                                                  |
| `--lm-line`, `--lm-line-strong`, `--lm-hair` | Quieter lines for inside a pane                                          |
| `--lm-well`, `--lm-slot`                     | A sunken well, and a fader's slot or an unlit meter bar                  |
| `--lm-cap`, `--lm-cap-edge`                  | A fader cap and its edge and grip lines                                  |
| `--lm-meter-warm`                            | The middle zone of a segmented meter                                     |
| `--lm-shade`, `--lm-shade-in`, `--lm-light`  | A shade under a block, a shade inside a well, light along a top edge     |

They are worked out on `:root`, on an element with `data-lm-theme`, or on one with the class `lm-root`. An element that sets tokens only inline with `themeStyle` needs `data-lm-theme` or `lm-root` too.

- `lm-pane` puts its content on the pane's ground. Put it inside the themed element, not on it.
- `lm-pane--raised` adds a light top edge and a soft shade under it.
- `lm-well` is a sunken box for a scale, a fader and a meter.

```tsx
<div data-lm-theme="graphite" style={{ background: 'var(--lm-bar)' }}>
  <section className="lm-pane lm-pane--raised">
    <div className="lm-well" style={{ display: 'flex', gap: 5, height: 220, padding: '10px 5px' }}>
      <Fader label="Level" look="cap" defaultValue={0} min={-60} max={6} taper="fader" unit="dB" />
      <Meter source={engine.master} look="segments" showReadout={false} />
    </div>
  </section>
</div>
```

| Prop           | Values                           | What it does                                                                                                                                                         |
| -------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Fader look`   | `'bar'` (default), `'cap'`       | `'cap'` is a console fader: a slot and a 15 px cap with grip lines. No fill and no `ticks`, so put a scale beside it. The lane is `--lm-fader-width`, at least 24 px |
| `Meter look`   | `'bars'` (default), `'segments'` | `'segments'` lights each bar in 2 px segments in three fixed zones, with a clip lamp. A LUFS bar keeps one colour                                                    |
| `Meter warmDb` | dB, default −12                  | Where the warm zone starts. `--lm-meter` below it, `--lm-meter-warm` up to `hotDb` (default −6), `--lm-meter-hot` above                                              |

A value sits at the same place in both fader looks, so one scale fits both. The clip lamp (`lm-meter__clip`, test id `<testId>-clip`) lights when a peak reaches 0 dB or a true peak passes it, and stays lit until you click the meter. It stands 6 px past the bars, so leave room.

`heldPeak(previous, db, now, holdMs)` is the meter's peak-hold rule, for printing the held peak as a number. Start from `{ db: -Infinity, at: 0 }`.

### Device plates

`DevicePlate` draws a device as an object of its own, the way pedals on a board are, from a `DeviceSkin`:

```tsx
import { DeviceChainView, deviceSkin } from '@kieranklaassen/kkfonie-studio/react'

;<DeviceChainView strip={track} skin={deviceSkin} />
```

| Field                    | What it sets                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `plate`, `ink`, `accent` | The plate's colour and its two inks, as `--lm-plate`, `--lm-plate-ink`, `--lm-plate-accent`. A plate keeps them in every theme |
| `finish`                 | `matte`, `grain`, `brushed`, `speckle`, `hammered`, `linen`, `fade` or `gloss`. SVG noise or a gradient, no image files        |
| `clearLettering`         | Keeps the finish off the lettering                                                                                             |
| `cap`                    | The knob cap: `disc`, `dot`, `skirt` or `pointer` (`arc` is the kit's own knob)                                                |
| `face`, `labels`         | The knobs on the face and short names for them. The rest are behind the `+n` cell, which widens the plate by 20 px cells       |
| `picture`                | `{ params, draw(at) }`: SVG in a 240 by 140 box, drawn from the named parameters (0 to 1) when one moves                       |
| `display`                | A live canvas in place of a picture ([displays](#displays))                                                                    |
| `sections`, `wide`       | For a spread plate: knobs in groups kept together, and a double-width display                                                  |
| `name`                   | The word on the name tag when the device's name is too long                                                                    |

- `DEVICE_SKINS` has a skin for every stock effect and instrument.
- `deviceSkin(device, skins?)` returns the device's skin, or `QUIET_SKIN` (theme colours, eight knobs in two rows), or null for a missing plug-in, which keeps its `DevicePanel` and says why. Pass your own table as the second argument, or your own function as `skin`.
- A plate is 140 px high. `plateLayout(knobs, pictured, display?, upright?, spread?)` gives its width and where everything stands.
- The plate keeps its own open state (`defaultOpen`, `onOpenChange`). Pass `open` to control it. `moreProps` puts your attributes on the `+n` cell.
- A plate costs nothing while it sits: finish and picture redraw only when a knob moves, and a display runs only while in view and the device is on.

`upright` stands a plate up, 220 by 300 px. The display or picture (204 by 100) is on top, two rows of knobs under it, then the `+n` cell and tools, a row for `presetPicker`, and the name tag and lamp. Opening it widens it by columns.

`spread` shows every knob at once with no `+n` cell, for an instrument:

```tsx
<DevicePlate
  device={instrument}
  skin={deviceSkin(instrument) ?? QUIET_SKIN}
  upright
  spread
  showBypass={false}
/>
```

Upright, C columns hold 4C − 8 knobs, so up to eight knobs is a 220 px pedal. A skin with `sections` keeps each section in a block two rows high. From nine columns, `wide: true` gives a 408 px display. `plateSections(skin.sections, params)` gives the sections a device has.

A plate has two looks. `flat` is the default. `studio` draws it as a photograph from above: satin paint, turned aluminium knobs, the display under glass.

```tsx
import { PlateLookProvider } from '@kieranklaassen/kkfonie-studio/react'

;<PlateLookProvider look="studio">
  <DeviceChainView strip={track} skin={deviceSkin} upright />
</PlateLookProvider>

;<DevicePlate device={device} skin={skin} look="studio" />
```

- Size, controls, test ids and layout are the same in both looks.
- One WebGL context draws every studio plate on the page (`StudioFace`). It redraws when a knob, the lamp, a part or a colour changes, never per frame.
- `studioPalette` keeps the lettering at 4.5:1 or better on the paint.
- A photographed plate has `data-lm-look="studio"`. Without WebGL, with a lost context, with more than 64 knobs, on the server and on the first render, the plate is flat.
- `usePlateLook()` reads the provider, `useStudioLook(look?)` says whether a plate here is photographed, `studioReady()` whether this machine can.
- A `presetPicker` element with `data-lm-pane` gets glass under it and should write in `--lm-studio-screen` on `--lm-studio-glass`.

A hosted plug-in (a device with `openEditor`) gets a plate too. `hostedSkin(device)` picks one of the eight `HOSTED_PLATES` by the plug-in's id, so the same plug-in always has the same colour. Its first four parameters are on the face, and the `Edit` cell opens the plug-in's window.

Presets: a plate shows the device's presets among its tools, and a panel in its title bar. Pass `presetPicker` to use your own: a node on `DevicePlate` and `DevicePanel`, a function on `DeviceChainView`. On a plate it sits on the foot beside the name, in a container named `lm-plate-presets`, so it can shrink with a container query. `null` shows none. A preset picked by name sets every knob (`useDevice().applyPreset(name)`): knobs it does not name go back to their defaults. A tool cell is `--lm-plate-tool` wide, 16 px by default. A plate touched with a finger or pen stays `lm-plate--held` and shows its tools until a press lands elsewhere.

```tsx
const [dropAt, setDropAt] = useState<number | null>(null)
// While your app drags a device over the chain:
const over = (event: PointerEvent) => {
  const chain = document.querySelector<HTMLElement>('[data-lm-strip="pad"]')
  setDropAt(chain ? chainDropIndex(chain, event.clientX) : null)
}

;<DeviceChainView
  strip={track}
  skin={deviceSkin}
  dropAt={dropAt}
  deviceActions={(device, index) => <SwapCell device={device} index={index} />}
/>
```

While `dropAt` is set the chain shows its marker in that gap and has the class `lm-chain--receiving`. Adding the device is up to you.

#### Displays

A display (`PlateDisplay`) is a canvas on a plate that shows what the device does while it does it: a compressor's curve and gain reduction, an EQ's response over the spectrum, a tremolo in step with the sound.

```ts
import { plateDisplay, displayKit, type PlateFace } from '@kieranklaassen/kkfonie-studio/react'

const sweep = plateDisplay({
  place: 'window', // or 'strip'
  columns: 1, // window only: columns of two knobs beside it
  params: ['frequency', 'q'], // a still display redraws when one moves
  live: { spectrum: true }, // left out, the display is still and costs nothing
  info: 'The response of the filter over the spectrum of what comes out.',
  draw(frame) {
    const box = displayKit.ground(frame)
    displayKit.spectrum(frame, box)
    // frame.value('frequency'), frame.meter('reduction'), frame.signal?.output.peak ...
  },
  handles: (view) => [
    /* points to drag: { key, name, x, y, drag(x, y) => params, wheel?, reset? } */
  ],
})

const faces: Record<string, PlateFace> = { filter: { display: sweep, face: ['type', 'gain'] } }
```

| Place    | Where it stands                                                                                                                  |
| -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `strip`  | 224 by 48 under a row of four knobs, on a 280 px plate. With more than twelve knobs, 184 by 100 beside two rows                  |
| `window` | 100 high beside two rows of knobs on a 280 px plate: 176, 128 or 80 wide beside one, two or three columns (`displayWindowWidth`) |

`live` says what a running display follows:

| Key        | What                                        |
| ---------- | ------------------------------------------- |
| `meters`   | The device's own readings (`MeteredDevice`) |
| `signal`   | Levels in and out, each with its `wave`     |
| `spectrum` | The spectrum                                |
| `stereo`   | The two sides apart                         |
| `notes`    | The notes an instrument was sent            |
| `fps`      | 30, or 60 for something small and fast      |

- Draw in `frame.colours`: ink for what is read, accent for what happens now.
- `displayKit` has the shared parts: `ground`, labels, `INK` strengths, dB and frequency scales, traces, `spectrum`, `History`, filter responses (`biquad`, `biquadDb`, `onePoleDb`), LFO shapes and `trackPhase`. `instrumentDisplayKit` has pitch positions, note names and a level foot for instruments.
- The input level needs the node feeding the device. `DeviceChainView` passes it; on a lone plate pass `source`.
- All displays share one frame loop. Each stops when out of view or when its device is off.
- A handle's `drag(x, y)` returns parameters in their units. The plate writes them with `setMany` between `touchMany` and `releaseMany`, so under an arbiter one drag is one undo step. Double press calls `reset`, the wheel calls `wheel`.
- For an instrument, `frame.notes` is `{ id, frequency, gain, age, released }[]`, oldest first, `released` null while held (`NoteWatchDevice.playedNotes()`). `frame.sampleSeconds` is the length of the sound a sampler was handed, or null.
- A meter marked `"display": true` in `device.json` is only for the display and stays out of the panel's title bar. Adding one must not change the sound: `node scripts/same-sound.mjs <id>` compares the device with `origin/main` sample for sample.
- `PLATE_FACES` holds the stock displays by device id, in `components/displays/`. `src/react/__tests__/displays.test.ts` holds all of them to the same rules, and `display-harness.ts` beside it has a recording canvas for your own tests.

The plate bench is `playground/plates.html` (`pnpm playground`, then `/plates.html`). It shows every stock effect with sound running. Query options: `?only=`, `?category=`, `?theme=`, `?open=1`, `?still=1`, `?chain=1`, `?upright=1`, `?preset=`, and `?instruments=1` for instruments (`&then=shimmer,tape-echo` adds pedals after). `node scripts/plates/shoot.mjs out.png "only=tremolo"` saves a picture of it from headless Chromium. `playground/fingers.html` is a surface of keys for a touch screen ([fingers.md](./fingers.md)).

### Lists to pick from, and the preset cell

A preset, an effect to add and a chain for a strip are all picked the same way: a cell names what is on, a press opens a searchable list. `PickCell` does all of it for a list of your own:

```tsx
import { PickCell, deviceItems, patchItems } from '@kieranklaassen/kkfonie-studio/react'

;<PickCell
  label="Effects"
  items={deviceItems(engine.devices.list({ kind: 'effect' }))}
  onPick={(item) => addEffect(item.id)}
  verb="Add"
  data-testid="add-effect"
>
  Add effect
</PickCell>

;<PickCell
  label="Chains for a voice"
  items={patchItems(VOICE_CHAINS)}
  current={chainOn?.id ?? null}
  onPick={(item) => applyChain(item.id)}
  verb="Apply"
>
  {chainOn?.name ?? 'Chains'}
</PickCell>
```

A `PickItem` is `{ id, name, detail?, more?, group? }`. `detail` shows dim beside the name, `more` are extra search words, and items of one `group` stand under one head. `deviceItems` groups devices by category in `DEVICE_CATEGORIES` order. `PickList` is the list alone, with `open`, `anchorRef` and `onClose`.

| The list              | How                                                                                                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opens                 | Above its cell, or below with `side="below"`; `align="start"` lines it up on the left edge. `rail` names another element to stand on. `pickerPlace` keeps it in the window |
| Starts                | On the `current` item, marked "on now", else the first row                                                                                                                 |
| Searches              | Every typed word must be in the name, detail or `more` (`searchRows`, `matchRanges`). Matches lead with letters marked; the rest follow dimmed                             |
| Walks                 | Up, Down, Page Up, Page Down, Home, End. Return picks and closes; Shift+Return picks and stays open                                                                        |
| Closes                | Escape, a press outside, the cell again, or a pick. Focus goes back. Tab stays inside while open                                                                           |
| Says what Return does | The action cell reads the verb and the row: "Apply Podcast voice"                                                                                                          |

- `filters` is a row of chips under the search. `rowTools` are cells at the end of a row, such as a star.
- `rowProps`, `cellProps` and `actionProps` put attributes on a row, the cell and the action cell. Any other `data-*` prop on a `PickCell`, `PresetCell` or `DevicePresetCell` goes to every control that picks; on a `DevicePlate` it goes to the plate. `DataAttributes` is their type.
- The panel's parts are exported for rows of another shape: `PickerPanel`, `PickerSearch`, `PickerGroup`, `PickerAction`, `Highlight`, `Keycap`, `cursorStep`, `tabStops`, `focusCell`, `useRowInView`. Their classes are `lm-picker*`.

`PresetCell` is the preset cell of one effect: the preset's name, step buttons for the one before and after, and the list. It reads the preset from the values each time (`presetLabel(presets, values, specs)`), so it shows the preset's name, `Default`, or `No preset` however the knobs moved. The matching functions `presetIsOn`, `currentPreset`, `atDefaults`, `stepPreset` and `retiredPresets` are in the root entry.

`DevicePresetCell` is that cell for a device, made for a plate's `presetPicker`:

```tsx
import {
  DevicePlate,
  DevicePresetCell,
  QUIET_SKIN,
  deviceSkin,
} from '@kieranklaassen/kkfonie-studio/react'

;<DevicePlate
  device={device}
  skin={deviceSkin(device) ?? QUIET_SKIN}
  writes={writes}
  presetPicker={
    <DevicePresetCell
      device={device}
      writes={writes}
      presets={VIDEO_PRESETS[device.id]}
      groupOf={(preset) => (isOurs(preset) ? 'For video' : 'Compressor')}
    />
  }
/>
```

`presets` are your own, in the `Preset` format, listed before the device's (`ownOnly` hides the device's). Yours wins on a shared name. A pick writes every parameter: the named ones to the preset, the rest to defaults. On a plate the cell shrinks with the room it has.

`writes` is for a host that keeps its own document. A `DeviceWrites` on `useDevice`, `DevicePlate`, `DevicePanel` and `DevicePresetCell` takes every change in place of the device:

| Call                | When                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| `touch(names)`      | A knob, slider or display handle is grabbed (optional)                                            |
| `set(params)`       | Every value while held, and once for a change that is not held: a preset, a reset, a typed number |
| `release(names)`    | It is let go (optional)                                                                           |
| `setBypass(bypass)` | The lamp is pressed                                                                               |

The plate still reads the device, so preview between `touch` and `release`, commit at `release`, and commit a `set` with no `touch` as one step. None of this is in the signal path.

### The info view

`InfoView` is a box that says the name and use of the control under the pointer. Give a control its entry with `infoProps`:

```tsx
import { InfoView, infoProps } from '@kieranklaassen/kkfonie-studio/react'

function Shell() {
  const shell = useRef<HTMLElement>(null)
  return (
    <main ref={shell}>
      <button {...infoProps('Loop', 'Plays the loop again each time it ends.')}>Loop</button>
      <InfoView root={shell} />
    </main>
  )
}
```

- `infoProps(title, text)` sets `data-lm-info-title` and `data-lm-info`. A null title uses the `aria-label`, label or text. A line break splits paragraphs (`infoText(a, b)` joins them).
- The view shows the nearest entry from the element under the pointer up to `root` (`resolveInfo`, `findInfo`), falling back to a `title` tooltip. `data-lm-info=""` leaves a part undescribed. Keyboard focus is followed too.
- The kit's controls describe themselves. `Knob`, `Fader`, `DeviceFrame`, `DeviceToggle`, `ToggleButton` and `Meter` take an `info` sentence. `DevicePanel` uses each `ParamSpec.description`, or the common meaning of the name (`paramInfo`). `STRIP_INFO` and `TRANSPORT_INFO` are there for your own strips and transport.
- `useInfo({ root, disabled })` gives the entry for a view of your own. `InfoView` also takes `idle`, `actions` and `entry`.

### The paint kit and the grid themes

The grid themes (`graphite`, `paper`, `water`, `dusk`, `night`, `sand`, `groovebox`, `chalk`, `mist`) put the kit on a module of `--lm-col` × `--lm-row` (40 × 20 px): square controls, 28 px knobs, a geometric sans in a regular weight (`Jost` first in the stack; load it yourself). Add `className="lm-dense"` for one-row device title bars, no body padding and sentence-case labels.

Every theme has eight brushes: `--lm-brush-N` to paint with and `--lm-brush-ink-N` for text on it. `BRUSH_COUNT` is 8 and a brush number wraps. Each brush is at least 3:1 on the lane, and its ink at least 4.5:1 on the brush. Grid lines are `--lm-grid-line`, `--lm-grid-line-strong` and `--lm-rule`.

Under `lm-dense` a `DeviceChainView` is a rack: panels edge to edge, knobs in cells 1.5 columns wide filling `--lm-rack-rows` rows (default 2). `className="lm-device--rack"` does the same for a lone `DevicePanel`.

```tsx
<div data-lm-theme="graphite" className="lm-dense">
  <PaintField columnPx={40} rowPx={20} style={{ height: 240 }}>
    <Stroke
      style={{ position: 'absolute', left: 80, top: 40 }}
      width={320}
      height={40}
      brush={2}
      name="Tabla loop"
      kind={sample.analysis?.kind}
      peaks={sample.peaks}
      repeats={4}
      hits={onsetFractions}
      fadeIn={0.1}
      automation={{
        label: 'Reverb',
        points: [
          [0, 0.2],
          [1, 0.8],
        ],
      }}
      tags={['96 bpm']}
    />
  </PaintField>
  <ChannelRowView strip={engine.track('tabla')} brush={2} />
</div>
```

| Component        | What it draws                                                                                                                                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Stroke`         | One sound as a pill around its waveform (`peaks`). Props: `repeats`, `phase`, `fadeIn`, `fadeOut`, `crossfade`, `hits`, `automation`, `selected`, `muted`, `reversed`, `gain`, `tags`, `turns`, `turn`, `next` |
| `SoundIcon`      | A 10 px glyph per `SoundKind`, plus loop and reverse; `SOUND_KIND_LABELS` names them                                                                                                                           |
| `PaintField`     | The grid under the strokes, with a stronger line every `majorColumns` and `majorRows`                                                                                                                          |
| `ChannelRowView` | A strip on its side in one row: swatch, name, mute, solo, a dB fader and a meter                                                                                                                               |

`Stroke` only draws. You give it a size in px and positions as fractions of its width, and you own dragging and trimming; pointer handlers and `data-*` pass through. The geometry is exported: `strokeLevels`, `levelsOutlinePath`, `fadePaths`, `fadeGainAt`, `repeatSeams`, `hitPositions`, `passPhase`, `strokeRepeats`, `automationPositions`, `strokeWavePaths`. The kind, hits and tempo come from the engine's sound analysis (`analyzeSound`, or `samples: { analysis: true }`).

For a sound that changes from pass to pass:

- `turns` is how many different passes it has (`turnsRound(clip.turns).count`), drawn as up to eight pips. Short or thin strokes draw none.
- `turn` is the pass sounding now, from 0; its pip is lit.
- `next` is the peaks of the next different pass (`nextOtherTurn`), drawn as a thin line on strokes 30 px high or more.
- `strokePips` and `strokeOutlinePath` give the pips and line for your own drawing.

```tsx
<Stroke
  width={320}
  height={40}
  brush={3}
  name="Pad"
  peaks={peaksOf(sounding)}
  turns={4}
  turn={1}
  next={peaksOf(comingNext)}
/>
```

### The video kit

The parts of a video editor's timeline, panels, sheets and notes, on the grid themes. Like `Stroke`, they only draw: you give px, fractions and words and own the data and gestures. Nothing reads the engine, so no provider is needed.

The rules they follow:

- Everything sits on the module. Neighbours touch with a 1 px line between. No shadows or gradients.
- Round is media, square is everything else.
- A colour means one thing: a brush is a source, the accent is a value or pressed state, the automation colour is automation, `--lm-note` is a note, `--lm-danger` is an error.
- Who did something is a shape (`WhoMark`): filled square for a person, outlined for the app's agent, dashed for an outside agent.

Wrap the app in `className="lm-app"` with its `data-lm-theme`: font, line height, border-box sizing and a 1 px `--lm-focus` ring.

```tsx
const { minorSec, majorColumns } = rulerScale(pxPerSecond)

;<div data-lm-theme="graphite" className="lm-app">
  <TimeRuler
    pxPerSecond={pxPerSecond}
    width={width}
    role="slider"
    aria-label="Playhead"
    onPointerDown={seek}
  >
    <Playhead x={playheadPx} flag />
  </TimeRuler>
  <LaneHead name="Display" brush={2} height={40} glyph={<Glyph kind="display" />} />
  <PaintField columnPx={minorSec * pxPerSecond} majorColumns={majorColumns} majorRows={0}>
    <Lane top={0} height={40} role="group" aria-label="Display track">
      <VideoStroke
        style={{ position: 'absolute', left: clip.start * pxPerSecond }}
        width={(clip.end - clip.start) * pxPerSecond}
        height={40}
        brush={2}
        name="Display"
        hits={clickFractions}
        tags={['1.5×']}
      />
    </Lane>
    <Lane top={40} height={20}>
      <TimelineItem
        style={{ position: 'absolute', left: zoom.start * pxPerSecond }}
        width={(zoom.end - zoom.start) * pxPerSecond}
        shape="envelope"
        glyph={<Glyph kind="follows" />}
        name="2.2×"
        rampIn={easeInPx}
        rampOut={easeOutPx}
      />
    </Lane>
    <Playhead x={playheadPx} />
  </PaintField>
</div>
```

Tokens every theme carries (set them yourself if you set every token by hand):

| Token                                                         | Use                                                                                              |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `stage`                                                       | Behind a picture                                                                                 |
| `scrim`                                                       | Over the window behind a sheet                                                                   |
| `removed`                                                     | Behind removed words                                                                             |
| `record`                                                      | The record dot                                                                                   |
| `note`, `note-soft`                                           | A note's tab, line and edge, and the wash behind its words; 4.5:1 or better on `bg` and `sunken` |
| `note-mark`, `mark-edge`                                      | A note's marks on a picture and the dark line around them                                        |
| `bar-height`, `panel-width`, `lane-head-width`, `handle-size` | 40 px, 320 px, 200 px, 7 px                                                                      |
| `read-size`                                                   | 13 px for text that is read; `.lm-read` sets it on a 20 px line                                  |

`.lm-time-large` is the transport time, `.lm-num` a mono readout and `.lm-lbl` a 9 px label.

Timeline:

| Component             | What it draws                                                                                                                                       |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TimeRuler`           | Ticks for `width` px from `start` seconds at `pxPerSecond`; labels via `format(seconds)`                                                            |
| `Playhead`            | A 1 px line; `flag` adds the flag. Leave out `x` and set `transform` on the ref to move it without a render                                         |
| `Lane`, `LaneHead`    | A row at `top`, 20 or 40 px high, and its head: `brush` swatch, `glyph`, name, mute and solo, and on 40 px a `meter` or `note`                      |
| `VideoStroke`         | A `Stroke` for picture: `frames` as thumbnails, `hits`, `name`, `tags`, `automation`, `selected`, `linked`, `muted`, `missing`                      |
| `TimelineItem`        | Anything that is not media. `shape="plate"` (glyph, name, readouts, `fadeIn`/`fadeOut` corners), `"envelope"` (`rampIn`/`rampOut` slopes), `"span"` |
| `LinkMark`            | The bracket on the lane heads of one link group                                                                                                     |
| `RangeSelection`      | A selected range of time                                                                                                                            |
| `CutSeam`, `CutNotch` | Where a gap was closed, through the lanes and on the ruler                                                                                          |
| `TransitionMark`      | A square with a cross over a cut, at least 12 px                                                                                                    |
| `Overview`            | The whole timeline in one row; a press or drag calls `onScroll(start)`                                                                              |

A constant speed is a `tags` entry and a ramp is `automation` labelled "Speed".

`timeline-math` exports `rulerScale`, `rulerLabels`, `zoomAround` (keeps the time under the pointer), `fitPxPerSecond`, `pageScroll` and `clampPxPerSecond` (2 to 400, default 20). Give a field `columnPx={minorSec * pxPerSecond}` and `majorColumns` from `rulerScale`.

Panels and controls:

| Component                               | What it is                                                                                                  |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `Panel`, `PanelHead`                    | A column and its head row: `glyph`, `title`, `actions`                                                      |
| `Tabs`                                  | A row of tabs; `selected` is null while the panel is closed. Arrow keys, Home and End                       |
| `SectionLabel`, `PropRow`               | A group label, and a property row with a 120 px label                                                       |
| `TextButton`                            | `variant`: `default`, `primary`, `quiet`, `danger`. `pressed` makes it a toggle; `cell`, `icon`, `shortcut` |
| `Input`, `Select`, `Segmented`, `Check` | Fields for a property row; `boxed` gives one its own border                                                 |
| `Menu`, `MenuItem`, `MenuSeparator`     | A list of items with shortcuts; `items` or `MenuItem` children; `checked`. Escape calls `onClose`           |
| `Sheet`                                 | A dialog on a scrim: head, body, foot. Escape calls `onClose`, Tab stays inside, focus returns              |
| `InlineNote`                            | An inline message: a title, a line, at most one `action`. `tone="danger"`; `role` is `status` or `alert`    |
| `Progress`, `StateMark`, `WhoMark`      | A 6 px bar; an 8 px square `off`, `on`, `busy` or `failed`; an 8 px square for who                          |
| `JobRow`, `LogRow`                      | Long-running work with Cancel, and a call somebody made with Undo                                           |
| `TranscriptWord`                        | A word as a button: `rest`, `selected`, `removed`, `filler`, `now`; `pause` shows a length                  |
| `Glyph`                                 | A 10 px glyph by kind (`GLYPHS`), or your own path as `d`                                                   |

Notes are what a person or an agent says about the work. A note is a numbered square tab: filled for a person's open note, with an arrow once sent, outlined in the note colour for an agent's, outlined grey with a tick when resolved.

| Component                   | What it draws                                                              |
| --------------------------- | -------------------------------------------------------------------------- |
| `NoteTab`                   | The tab alone                                                              |
| `NotePin`, `NoteSpan`       | A note on the timeline at `x`, with an optional `line`, and its span       |
| `PictureMark`, `NoteBubble` | A `box`, `arrow` or `line` on a picture in output px, and the note's words |
| `ContextChip`               | What goes with an ask, with an x to leave it out                           |
| `ReferenceChip`             | A moment, span or item named in an answer, as a button that goes there     |
| `ChangedMark`               | An 11 px square on something an agent changed                              |

`followStep` (root entry) keeps a video element in step with a clock it does not own. Paused, it seeks to the exact time. Playing, it nudges the rate, and past `FOLLOW_DRIFT_SEEK` it seeks.

`playground/video-kit.html` (`pnpm playground`, then `/video-kit.html`) shows every element. Add `?theme=paper` or another theme, and `?sheet=1` for the sheet.

### The block parts

Parts for laying out the blocks of a bar: the head of a block, a list to go into, one sentence and one main action, a few choices, the body, a settings sheet, and the groups of a one-row bar. They only draw; you own what is chosen and what a press does. No provider is needed. Each part passes unknown props (`infoProps`, `data-testid`, `title`) to its element. A part with buttons of its own takes per-button `props`.

```tsx
import {
  BlockHead,
  Choice,
  Group,
  Hint,
  MainAction,
  PlainAction,
  Room,
  Row,
  Says,
  Tick,
  Well,
} from '@kieranklaassen/kkfonie-studio/react'

function LooperBlock({ looper, onBack }: { looper: Looper; onBack: () => void }) {
  return (
    <>
      <BlockHead
        back={{ label: 'Tools', onClick: onBack }}
        title="Looper"
        state={looper.running ? 'Recording' : 'Idle'}
        on={looper.running}
      />
      <Room>
        <Says>Records what you play and plays it back in a loop.</Says>
        <MainAction tone={looper.running ? 'line' : 'fill'} onClick={looper.toggle}>
          {looper.running ? 'Stop' : 'Record'}
        </MainAction>
        <PlainAction onClick={looper.clear}>Clear</PlainAction>
        <Group name="Length" beside>
          <Choice
            label="Length"
            value={looper.bars}
            onChange={looper.setBars}
            options={[
              { value: 1, label: '1 bar' },
              { value: 2, label: '2 bars' },
              { value: 4, label: '4 bars' },
            ]}
          />
        </Group>
        <Row name="Start" hint="Waits for the next bar">
          <Tick on={looper.synced} onChange={looper.setSynced}>
            On the bar
          </Tick>
        </Row>
        <Well caption="The loop shows here">{looper.running && <LoopPicture />}</Well>
        <Hint>A second press on Record adds a layer.</Hint>
      </Room>
    </>
  )
}
```

| Part                        | What it is                                                                                                                                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Places`                    | The places of a surface as cells, the one in view filled (`value`, or null). A column, or a row with `across`. Items: `name`, `note`, `icon`, `level`                                                                                 |
| `BlockHead`, `State`        | The first row of a block: `back`, `title`, children, and `state` with a lamp lit while `on`. `State` is the right end alone                                                                                                           |
| `ListRow`                   | A row to go into: `icon`, `name`, one `line`, a chevron, and a `mark` while at work                                                                                                                                                   |
| `Says`                      | The one sentence at the top of a block                                                                                                                                                                                                |
| `MainAction`, `PlainAction` | The block's one large action, `tone="fill"` before and `"line"` while it runs; `small` for a row. A plain action is a small button beside it: `icon`, word, `on`, `aria-busy`. Icon-only needs `aria-label`. `ref` reaches the button |
| `Choice`                    | One of a few, side by side, the chosen one filled. `fill`, `tall`, `wrap`; `value` null when none                                                                                                                                     |
| `Dropdown`                  | The platform select in a `Choice` frame: `label`, options as children, `value`, `onChange`                                                                                                                                            |
| `DropdownButton`            | A `Dropdown` frame as a button over your own list. Set `aria-expanded`; `ref` reaches the button                                                                                                                                      |
| `ChoiceList`                | One of a few as a radio group with a sentence per option (`value`, `name`, `line`); named by `label`                                                                                                                                  |
| `Tick`                      | On or off, as a box with its word; `onChange` gets the new state                                                                                                                                                                      |
| `Pill`                      | A word in a ring, lit when `on`. Not a control                                                                                                                                                                                        |
| `Tally`                     | A count beside its name. Not a control                                                                                                                                                                                                |
| `SearchField`               | A search field named by `label`, with `found` at its end and a clear cross with `onClear` (`clearProps`). Other props go to the input                                                                                                 |
| `Room`                      | The body of a block, a size container named `lm-room`. Parts get lower in a low room. `finger` (class `lm-finger`, `FINGER`) makes every target 40 px                                                                                 |
| `Group`                     | A named group, its `name` above or `beside`, with an optional `note`                                                                                                                                                                  |
| `BarGroup`, `Joined`        | A named group of a one-row bar; parts in it are 16 px high, or 14 px with `low`. `bare` hides the name, `ruled` draws a rule before it. `Joined` puts parts that are one control in one frame                                         |
| `Row`, `Hint`               | One choice on a row: `name`, control, `hint`. A `Fader` on a row is a thin track. `Hint` is a short line of help                                                                                                                      |
| `Figure`                    | A number in a sunken frame: your `input` or a readout as child, `unit`, `chars`                                                                                                                                                       |
| `Well`                      | The sunken area where a block draws; `caption` while idle                                                                                                                                                                             |
| `Card`                      | One of a few pickable things: `picked`, `active` with `progress` 0 to 1 (or `--lm-card-progress`), `goes`, `yet`, `hue`, `level`                                                                                                      |
| `Step`                      | One step toward something not there yet: `icon`, `number`, `name`, `line`, `foot`. Not a control                                                                                                                                      |
| `NamedChip`                 | A small named button: `swatch`, name, `starred`, `count`. With `on` it is a toggle (`aria-pressed`)                                                                                                                                   |
| `Offer`                     | An offer to make something new in a dashed frame: `name`, `beside`, `line`, ways to take it as children                                                                                                                               |
| `KeptSheet`                 | A settings sheet opened with `open` that stays mounted while closed. Escape and a press outside call `onClose`; `foot`                                                                                                                |
| `SheetPart`                 | One part of a sheet: `name`, `state` lit when `on`, `line`, controls                                                                                                                                                                  |
| `PeakReadout`               | The held peak `db` as a button that resets it (`onReset`). "−∞" at `floorDb` (−90), hot from `hotDb` (−6), filled at `clipDb` (0)                                                                                                     |
| `ChannelSwitch`             | A mixer channel switch with your number or letter: outline off, filled `on`. `pressed` sets `aria-pressed`; `tone="solo"`                                                                                                             |
| `MeterScale`                | The scale beside a meter from `floorDb` (−60) to 0; `marks` in dB. Numbers thin out as it gets shorter                                                                                                                                |
| `Chevron`, `Star`           | 12 px glyphs: a chevron forward or `back`, a star filled when `on`                                                                                                                                                                    |

A one-row bar uses the same parts, with a `BarGroup` per group:

```tsx
import {
  BarGroup,
  Chevron,
  Figure,
  Joined,
  PlainAction,
  SearchField,
  Tally,
} from '@kieranklaassen/kkfonie-studio/react'

function PassBar({ pass, list }: { pass: Pass; list: SampleList }) {
  return (
    <>
      <BarGroup name="Pass">
        <Joined>
          <PlainAction aria-label="Previous pass" icon={<Chevron back />} onClick={pass.previous} />
          <Figure>{pass.number}</Figure>
          <PlainAction aria-label="Next pass" icon={<Chevron />} onClick={pass.next} />
        </Joined>
        <PlainAction on={pass.looping} onClick={pass.toggleLoop}>
          Loop
        </PlainAction>
      </BarGroup>
      <BarGroup name="Length" ruled>
        <Figure unit="s" chars={4}>
          <input
            aria-label="Length in seconds"
            value={pass.seconds}
            onChange={(event) => pass.setSeconds(event.target.value)}
          />
        </Figure>
      </BarGroup>
      <BarGroup name="Samples" bare ruled>
        <SearchField
          label="Search samples"
          placeholder={`Search ${list.total} samples`}
          value={list.query}
          onChange={(event) => list.search(event.target.value)}
          found={
            <Tally>
              {list.found} of {list.total}
            </Tally>
          }
          onClear={() => list.search('')}
        />
      </BarGroup>
    </>
  )
}
```

Lay out your own parts of a block by the `lm-room` container:

```css
@container lm-room (max-height: 220px) {
  .looper-picture {
    display: none;
  }
}
```

Class names: a row is `lm-block-row` (`lm-row` is the channel row). `KeptSheet`, `Dropdown` and `NamedChip` are apart from `Sheet` (`lm-sheet`), `PickerPanel` (`lm-picker`) and `ContextChip` (`lm-chip`). A `DropdownButton` has the class `lm-dropdown`.

## The playground

`playground/` is a Vite app in this repository (not published). It mounts the kit on a demo score with four tracks, a group, a return, sends, clips, a filter, an EQ, a compressor and three scenes:

```sh
pnpm playground              # http://localhost:5199/  (?play=1 starts the transport, ?theme=jaxa-zen-dark)
pnpm playground:build        # static build into playground/dist
pnpm playground:smoke        # build and run the smoke test in headless Chrome; screenshots into playground/screenshots/
```

Run `pnpm build` once first, so `dist/worklets` exists.

The page has the mixer, device chain and timeline; an agent console that calls any tool of the demo's `AgentController` with JSON arguments, showing the result, snapshot and log; the session grid; and Render offline, which bounces the same document with `renderScore` and offers the WAV.

It starts on the recording mock context, so it renders headless without audio permission. Press Use real audio to switch to an `AudioContext`; the registry then adds the stock WASM devices. `window.playground.demo` is the running demo.

The page imports the library from `src/` (aliases in `playground/vite.config.ts`), so edits hot-reload. It serves `dist/worklets` at `/worklets/` and passes `processorUrl` to every WASM factory, as in [getting started §3](./getting-started.md#3-worklet-and-wasm-asset-resolution).

`browser-tests/specs/playground.smoke.spec.ts` is the headless check, part of `pnpm test:browser` (the installed Google Chrome, or `LIVE_MIX_BROWSER=chromium`). It plays, renders offline, calls a tool from the console, tests undo, launches a scene and saves screenshots. Any console error, page exception or failed load fails it. `scripts/ci-local.sh` runs it when Google Chrome is present (`--skip-playground` to skip, `--browser` for the whole suite).
