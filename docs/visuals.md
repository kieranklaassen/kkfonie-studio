# Visuals

`@kieranklaassen/kkfonie-studio/visuals` draws pictures that follow the music. It has 241 shader styles, four bends that work on what was drawn, sixteen palettes and film grain. A picture follows where the playhead is, which sounds play and how loud, what is heard, a performer's three dials, the keys and the live input.

The entry imports nothing from the engine but the JSON types, so a page that only draws loads none of the audio engine. Drawing needs WebGL 2. The model and the desk are plain functions and run anywhere, Node included.

## A picture on screen

```ts
import { VisualDesk, emptyVisualSet, showVisuals } from '@kieranklaassen/kkfonie-studio/visuals'

const desk = new VisualDesk(() => ({
  set: emptyVisualSet(),
  playheadSec: 0,
  pieceSec: 60,
  beatSec: 0.5,
  playing: false,
  strokes: [],
  heard: null,
  energy: 0.5,
  space: 0.5,
  tone: 0.5,
  input: 0,
}))

const canvas = document.querySelector('canvas')!
const stop = showVisuals(canvas, (now) => desk.sample('dot-globe', 0, now))
```

`desk.sample(style, variation, now)` draws one style on a small piece of its own, so you see it move with no music. `showVisuals` returns `null` where the browser has no WebGL 2, and otherwise a function that stops it. Pick any id from [the styles](./visuals-styles.md).

## Following the music

A picture of your own piece comes from `desk.frame(now)`. Put a visual in the set, tell the desk which sounds play (`strokes`) and what is heard (`heard`):

```ts
import {
  VisualDesk,
  addVisual,
  createEar,
  emptyVisualSet,
  showVisuals,
  type FollowedStroke,
} from '@kieranklaassen/kkfonie-studio/visuals'

const { set } = addVisual(emptyVisualSet(), 'dot-globe')
const ear = createEar(engine.context, engine.master) // or tapOf(anyAudioNode)

const strokes: FollowedStroke[] = [
  {
    id: 'pad-1',
    startSec: 0,
    durationSec: 60,
    fadeInSec: 1,
    fadeOutSec: 1,
    depth: 0.5, // 0 at the back of the room, 1 at the front
    thickness: 0.3, // how much of the room it takes up
    gain: 0.8,
    slot: 'pad', // 'drone' | 'pad' | 'texture' | 'melodic' | 'hits'
    colour: [0.4, 0.6, 1], // 0 to 1
  },
]

const desk = new VisualDesk(() => ({
  set,
  playheadSec: engine.transport.position().positionSec,
  pieceSec: 60,
  beatSec: 0.5,
  playing: engine.transport.state === 'playing',
  strokes,
  heard: engine.transport.state === 'playing' ? ear.read() : null,
  energy: 0.6,
  space: 0.5,
  tone: 0.5,
  input: 0,
}))

showVisuals(canvas, (now) => desk.frame(now))
```

With no strokes and nothing heard, most styles stay dark.

The entry has three parts, and you can use any one alone:

| Part   | Files                                         | What it does                                                     | Needs   |
| ------ | --------------------------------------------- | ---------------------------------------------------------------- | ------- |
| Model  | `model.ts`, `styles.ts`, `palettes.ts`        | A piece's visuals as plain data, every edit a pure function      | Nothing |
| Desk   | `desk.ts`, `follow.ts`, `feed.ts`, `frame.ts` | Turns the piece and the music into a `VisualFrame`, once a frame | Nothing |
| Screen | `ear.ts`, `rig.ts`, `stage.ts`, `picture.ts`  | Listens to a node, compiles the shaders, paints a frame          | WebGL 2 |

A frame is plain data. You can make it in one window and paint it in another ([a second screen](#a-second-screen)). A desk asked twice in one frame answers the same, so any number of canvases can show one picture.

## The desk

`new VisualDesk(read)` calls `read` once a frame. It returns a `DeskReading`:

| Field                                | Holds                                                                        |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| `set`                                | The piece's visuals, a `VisualSet`                                           |
| `playheadSec`, `pieceSec`, `beatSec` | Where the playhead is, how long the piece is, how long a beat is, in seconds |
| `playing`                            | Whether the piece plays                                                      |
| `strokes`                            | The sounds of the piece, `FollowedStroke[]`                                  |
| `heard`                              | `{ level, bands }` from an ear, 0 to 1; `null` where nothing is heard        |
| `energy`, `space`, `tone`            | A performer's three dials, 0 to 1                                            |
| `input`                              | How loud the live input is, 0 to 1                                           |
| `perform`                            | Where a performance stands ([below](#following-a-performance)); optional     |

The strokes say what plays at the playhead, of which kind, how loud and in which colour. They work while the piece is stopped too: a stopped piece shows its picture at the playhead. `followedStrokes(strokes, piece)` builds the list from your own strokes (`PieceStroke`: `id`, `sampleId`, `startSec`, `durationSec`, `fadeInSec`, `fadeOutSec`, `row`, `rows`, `muted`). The `PieceRead` you pass says how to read each sound: `roomRows`, `kindOf`, `colourOf`, `levelDbOf`, and optionally `onsetsOf`, `passOf` and `silent`.

`createEar(context, master)` taps the master with an analyser of its own: the level and sixteen bands from 40 Hz to 14 kHz. It does not change what a meter reads. `tapOf(node)` makes any `AudioNode` tappable. Pass `ear.read()` while the piece plays and `null` otherwise.

| Call                                         | Does                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `desk.frame(now)`                            | The frame at `now`, in milliseconds                                                                                      |
| `desk.sample(kind, variation, now, preset?)` | One style alone, with the piece while it plays and with a small piece of its own while it stands still or has no strokes |
| `desk.cue()`                                 | Shows a performer's cue in every style                                                                                   |
| `desk.note(gain)`                            | Shows a note played on the keys, `gain` 0 to 1                                                                           |

### Following a performance

A host that performs a piece (takes sounds out, turns Energy, Space and Tone) can have the whole picture follow, with nothing set per visual. Pass a `PerformReading` as `perform`:

| Field     | Holds                                                                                     |
| --------- | ----------------------------------------------------------------------------------------- |
| `rides`   | How much of what the Energy dial lets through is left in by hand and by the scene, 0 to 1 |
| `ladder`  | How much of the sounds that can leave the Energy dial lets through, 0 to 1                |
| `overSec` | How long the last move takes, in seconds: a scene's morph or a dial's glide               |

Both shares are 1 with the piece as composed and 0 with one sound left. Their product is how full the piece is (`fullnessOf`). The desk then does this:

| When                   | The picture                                                                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Fullness under 1       | Visuals drawn for the whole piece leave one by one, last drawn first, never the first. The rest show less and stand further off, and the palette calms |
| Fullness under Energy  | The `energy` every style and knob gets is the lower of the dial and the fullness                                                                       |
| Tone below its middle  | Fine detail goes, the picture dims and the grain gets finer                                                                                            |
| Tone above its middle  | Broad light goes, fine detail stays and the grain gets coarser                                                                                         |
| Space above its middle | What was on screen stays a while, drifts outward and spreads                                                                                           |
| Space below its middle | The piece's trails get shorter                                                                                                                         |

- Tone and Space do nothing within `DIAL_REST_SPAN` (0.02) of the middle.
- A visual linked to a stroke or placed for a stretch is never thinned. `paintsWholePiece` tells them apart.
- With both shares at 1 and Tone and Space at rest, the frame is the same as with no `perform`.
- Each value eases toward its target with a time constant of a quarter of `overSec`. The first frame starts at the target.
- The filter is `frame.filter`, a `VisualFilter` with `soft`, `dim`, `thin` and `spread`, each 0 to 1. It travels with the frame, so a second screen paints it too.
- `performMoves(now)` lists what moves in plain values for a host to show in words: `thins`, `softens` or `sharpens`, `rings` or `dries`, each with an amount. `staying(full, count)` says how many whole-piece visuals still show.
- The amounts have not been judged by eye on a real screen.

## A piece's visuals

A `VisualSet` is a palette, an amount of grain, a list of visuals and the pedals on the picture. A `Visual` has a kind. It is either placed on a row for a stretch of beats, drawn for the whole piece, or linked to a stroke and shown while that stroke sounds.

```json
{
  "palette": "soft",
  "grain": 0.5,
  "list": [
    {
      "id": "visual-…",
      "kind": "dusk",
      "variation": 1,
      "lane": 0,
      "beat": 32,
      "beats": 16,
      "knobs": { "level": { "value": 0.9 }, "glow": { "value": 0.7, "follows": "energy" } }
    },
    { "id": "visual-…", "kind": "ripples", "stroke": "<stroke id>", "knobs": {} }
  ]
}
```

- `beat` and `beats` count from the start of the piece, so a tempo change keeps a visual in place in the music. With no `beats` it is drawn for the whole piece.
- `lane` is the row, 0 at the top. There are `VISUAL_LANES` (4) rows and at most `VISUAL_MAX` (24) visuals.
- A linked visual has `stroke` and no place.
- `variation` is written only for b. A knob's `follows` is written only when it follows something.
- `visualsToJson` and `visualsFromJson` write and read this shape. Keep it in a score's `meta` under `VISUALS_META` (`visuals`). A kind or field from a later build is kept as written.

Every edit returns the next set, or the same set when nothing changed, so each edit can be one undo step:

| Function                                                                  | Does                                                                                                                                                       |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `emptyVisualSet()`                                                        | A set with nothing in it                                                                                                                                   |
| `addVisual(set, kind, place?, variation?, preset?)`                       | Adds a visual; returns `{ set, visual }`, `visual` null past the limit or for an unknown kind                                                              |
| `placeVisual(set, id, { lane, beat, beats })`                             | Places a visual; a linked one lets go of its stroke                                                                                                        |
| `linkVisual(set, id, stroke)`                                             | Links a visual to a stroke                                                                                                                                 |
| `removeVisual(set, id)`                                                   | Removes it                                                                                                                                                 |
| `setVisualKnob`, `setVisualVariation`, `setVisualKind`, `setVisualPreset` | Changes one visual                                                                                                                                         |
| `setVisualPalette`, `setVisualGrain`                                      | Changes the whole set                                                                                                                                      |
| `carryVisualLinks(set, before, after)`                                    | Call when your strokes change: a removed stroke takes its visual, a cut or re-laid stroke passes it to the first new stroke of the same sound where it lay |
| `withoutLostVisuals(set, strokeIds)`                                      | Drops visuals linked to strokes that are gone                                                                                                              |

## Styles

A style paints and adds its light to what is there. Each has two variations, a and b. The list of all 241, with what each draws, is on [visual styles](./visuals-styles.md). `VISUAL_STYLES` holds them in code, with `VISUAL_GROUPS` for the ten groups. A style's id is saved in pieces and is never renamed.

### Presets and looks

A preset is a saved look of one style: the variation, Size, Glow and Colour, and a world. Every style has ten. A visual keeps its preset's id in `preset`, and its knobs stay yours to turn. A visual with no preset is drawn as the style draws itself.

A world (`VisualWorld`) has up to eight numbers of the style's own (`own`, each -1 to 1, read only by that style's shader) and shared settings the engine applies: the colours of the kinds of sound (`kinds`, `keep`), a three-tone grade (`tones`, `toned`), light, contrast, vividness and flip, the pace, the dials, where the eye stands (`roll`, `at`, `near`), fold, bow and wave, mist and dark edges.

| Call                                             | Does                                                                               |
| ------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `loadVisualPresets(style)`                       | Loads a style's presets                                                            |
| `visualPresetsNow(style)`                        | The same if already loaded, else undefined (and starts loading)                    |
| `loadPresetWords()`                              | Every preset by name, variation and sentence, without worlds, for a list or search |
| `addVisual(set, kind, place, variation, preset)` | A new visual in a preset                                                           |
| `setVisualPreset(set, id, preset)`               | Draws a visual in a preset, a look, or `null` for none                             |

Each world compiles to its own shader program. The rig keeps the last 64. While a new one compiles, the style keeps drawing with the numbers it had.

A look (`VisualLook`) is a world that is no preset's: made by chance or set by a person. It is saved by value, so a piece opens the same anywhere: `world`, its name in `called`, and in `preset` the preset it varies, which older builds draw instead.

- `newLook({ kind, base, variation, chance })` makes a look by chance from a preset or look (`base`), or from the style itself with `null`. It is bred from the style's other presets (`variedLook`), drawn small and checked (`proofLook`, `lookFault`), and dropped and made again when it comes out black, burnt, flat or the same. It compiles a program, so call it on a press, not per frame.
- `visualLook(visual, preset)` reads the look a visual is drawn in, to keep it or move it.
- `lookFrom(value)` reads a look kept outside a piece, and `cleanWorld(value)` a world, with each number clamped and unknown fields dropped.
- `lookName` names a look by its colour and motion, and `lookWords` says what it does.
- Choosing a preset, none, or another style takes the look off.

### Bends, palette and grain

A bend draws nothing and works on what the visuals before it drew (`VISUAL_BENDS`):

| Id       | Bend       | What it does                                                      | Knobs        |
| -------- | ---------- | ----------------------------------------------------------------- | ------------ |
| `trails` | Trails     | What was on screen stays a while and fades                        | Length, Push |
| `mirror` | Mirror     | Folds the picture left onto right, and further up top onto bottom | Fold         |
| `spin`   | Spin       | Turns the whole picture round its middle                          | Turn         |
| `grain`  | More grain | More film grain for its stretch                                   | Amount       |

The palette and grain apply to every visual of a piece. The palette (`VISUAL_PALETTES`) lowers the vividness and can fold all colours onto one arc of the wheel. The default is `soft`. The sixteen ids: `vivid`, `soft`, `faded`, `black-and-white`, `green-and-blue`, `moss`, `forest`, `sea`, `ice`, `night`, `lilac`, `dusk`, `rose`, `ember`, `sand`, `earth`. Grain is 0 to 1, default 0.5 (`DEFAULT_GRAIN`). It is laid over the finished picture and never into what Trails keeps.

### Knobs

Every style has the same four knobs (`STYLE_KNOBS`):

| Knob   | What it does                                                                   | On a new visual       |
| ------ | ------------------------------------------------------------------------------ | --------------------- |
| Level  | How much of the visual shows; at 0 it is not drawn                             | 0.9                   |
| Size   | How close the picture is: low is far and small, high is near and large         | 0.5                   |
| Glow   | How much light and movement the picture has                                    | 0.7, following Energy |
| Colour | Turns every colour round the wheel; in the middle they are the sounds' colours | 0.5                   |

A knob stands where you put it, 0 to 1, or it follows a source. A knob that follows is moved by the source, and its value says how far (`knobNow`):

    knob now = value × (0.15 + 1.35 × source)

The result is clamped to 0 to 1. The exception is `place`, which runs the knob from 0 at the start of the piece to its value at the end: `value × place`.

| Source                           | Id                                   | What it is                                                      |
| -------------------------------- | ------------------------------------ | --------------------------------------------------------------- |
| Whole mix                        | `mix`                                | How loud everything is together                                 |
| Its stroke                       | `stroke`                             | How loud the linked stroke is now; 0 when not linked            |
| Low, Mid, High                   | `low`, `mid`, `high`                 | Three parts of the spectrum                                     |
| Drones, Pads, Textures, Melodies | `drone`, `pad`, `texture`, `melodic` | The loudest sound of that kind now                              |
| Hits                             | `hits`                               | One-shots, beats and cues: full on a hit, gone in half a second |
| Cues                             | `cue`                                | A performer's cue, falling over a second                        |
| Keys                             | `keys`                               | Notes played on the keys                                        |
| Live input                       | `input`                              | The microphone or other input                                   |
| Energy, Space, Tone              | `energy`, `space`, `tone`            | A performer's three dials                                       |
| Place in the piece               | `place`                              | Where the playhead is, from start to end                        |

Every source is 0 to 1 and already smoothed (`VisualFollower`).

## Painting

`showVisuals(canvas, frameAt, options)` paints `frameAt(now)` on a canvas while it is shown and returns the function that stops it, or `null` without WebGL 2. It sizes the canvas to the page, at most two device pixels per CSS pixel.

| Option    | Default | What it does                                                            |
| --------- | ------- | ----------------------------------------------------------------------- |
| `fps`     | 30      | Frames a second. Four a second when the system asks for reduced motion  |
| `always`  | false   | Paints at `fps` even with reduced motion                                |
| `still`   | none    | Asked before each frame; while it returns true nothing is painted       |
| `onError` | none    | Gets a frame that failed to paint; the frame before stays on the canvas |

With a frame loop of your own, use `createStage()` for one canvas and `stage.paint(context, frame, scale)` each frame. It returns true while a style was not ready yet, so paint again even if nothing changed.

- One WebGL 2 context draws for the whole page (`visualRig`), however many canvases there are. A style is drawn at most 960 pixels wide (`WIDEST_DRAWN`) and copied to each 2D canvas.
- A shader is fetched and compiled the first time its style is asked for, one new shader a frame. A style that fails to compile is skipped and the others still draw. A lost context is made again when the browser gives it back.
- `visualsMayDraw()` says whether pictures can be drawn without making the context. `visualsReady()` makes it and says for certain. `watchVisuals(watcher)` tells you when that changes.
- Without WebGL 2 the model and desk still work. `VISUALS_NOT_DRAWN_NOTE` is a sentence to show in place of the picture.

## Pedals on the picture

Some of a piece's devices can lie on the picture as pedals, like gear on a table filmed from above. The model keeps where each lies. You draw the plate with `DevicePlate` from [`./react`](./react.md#device-plates) over the canvas. The `table` style is a ground made for this.

```json
{ "pedals": [{ "device": "tape-echo-1", "x": 0.2, "y": 0.7, "size": 0.42, "turn": -2 }] }
```

| Field    | Holds                                                                                                                              |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `device` | The device's id in the piece. One pedal per device                                                                                 |
| `x`, `y` | Where its middle lies, 0 to 1 from the left and from the top                                                                       |
| `size`   | Its height as a share of the picture's height: `PEDAL_FIRST_SIZE` 0.42 at first, `PEDAL_LEAST_SIZE` 0.12 to `PEDAL_MOST_SIZE` 0.95 |
| `turn`   | Degrees clockwise, at most `PEDAL_MOST_TURN` (45) either way; written only when not 0                                              |

Zoom the plate by `size × picture height ÷ plate height`. Later pedals are drawn over earlier ones. At most `VISUAL_PEDALS_MAX` (8) lie on a picture.

| Function                                    | Does                                                                                                       |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `layPedal(set, device, place?)`             | Lays a pedal at a place, or on the next free spot across the lower half; moves it if it lies there already |
| `movePedal(set, device, place)`             | Moves, sizes or turns a pedal and puts it on top                                                           |
| `liftPedal(set, device)`, `liftPedals(set)` | Takes one or all off                                                                                       |
| `pedalOf(set, device)`                      | Finds a device's pedal                                                                                     |
| `withoutLostPedals(set, deviceIds)`         | Drops pedals of devices no longer in the piece                                                             |
| `carryPedals(set, renamed)`                 | Follows devices you gave new ids                                                                           |

A plate can be drawn into another window's document with a React portal, so a second screen shows real devices with live knobs and displays. The plate reads that window's pixel ratio, colours and observers. Give `LiveMixProvider` a `frame` source on that window's `requestAnimationFrame`, so the plates keep moving while the main page is covered.

## A second screen

You can show the picture in another window of the same site: on a second screen, or shared in a call while the instrument stays private. The window with the piece sends frames and the other paints them.

```ts
// In the window with the piece:
const sender = sendVisuals('picture', (now) => desk.frame(now))

// In the window that only shows it:
const screen = receiveVisuals('picture')
const stop = showVisuals(canvas, screen.frameAt, { always: true })
```

`sendVisuals(name, frameAt, options)` sends frames on the line of that name. It sends nothing while no screen listens, and keeps sending whether or not its own window paints.

| Option  | Default            | What it does                                                                                  |
| ------- | ------------------ | --------------------------------------------------------------------------------------------- |
| `fps`   | 30                 | Frames sent a second                                                                          |
| `every` | `setInterval`      | `(turn, ms) => stop`, a timer that keeps pace where page timers slow down, such as a worker's |
| `open`  | `BroadcastChannel` | `(name) => line`, anything with `postMessage`, `onmessage` and `close`                        |
| `now`   | `performance.now`  | The clock, in milliseconds                                                                    |

`sender.watched()` says whether a screen listens. `sender.close()` ends it.

`receiveVisuals(name, { open, now })` listens. `screen.frameAt` is the last frame with its time moved on by this window's clock, so the picture drifts evenly even when the sender is slowed down. Before the first frame it returns a dark frame. `screen.live()` is false until the first frame and after three seconds with none. `screen.close()` tells the sender it left.

A `BroadcastChannel` reaches every window of the same origin in the same browser, and no other machine. A frame is about eight kilobytes.

## In step with the sound

A sound should show as it is heard. These decide whether it does:

- Levels rise in about 30 ms and fall in about 120 ms.
- A style placed for a stretch is fully there an eighth of a beat after the stretch starts and fades out over its last beat. A bend eases over a beat at each end.
- Give `playheadSec` the engine's clock, not a playhead moved by the page's frames. A covered window gets no frames.
- The engine's clock and the ear run ahead of the speakers by the output latency: tens of milliseconds on speakers, a fifth of a second or more on a wireless headset. `outputLatencySec(context)` gives it as far as the browser knows. Subtract it from the playhead and read the ear that long ago with `ear.read(agoSec)`. The ear keeps half a second (`EAR_KEEPS_SEC`).
- A browser slows a covered page's timers to once a second. Pass `every` to `sendVisuals` to keep a second screen on time.

To measure how far the picture is behind the sound:

```ts
const clock = () => performance.now() / 1000
const scope = new SyncScope() // spanSec 8, stepSec 0.01, reachSec 1.5
const trace = hearTrace(engine.context, engine.master, clock)

// A few times a second: every 5 ms of sound, at the time it leaves the speakers.
trace.read((atSec, level) => scope.put('sound', atSec, level))
// After each paint: how lit the picture is.
scope.put('picture', clock(), lightOf(canvas) ?? 0)

scope.behind('picture', 'sound', clock()) // { behindSec: 0.04, alike: 0.9 }, or null
```

`behind` slides the rises of one trace over the other until they fit best. `behindSec` is how long after the other the trace moves, below 0 when it moves first. `alike` is how well they fit, 0 to 1; under `SYNC_SURE` (0.5) the distance says little. It is null when either trace hardly rose. Only rises count.

`scope.line(trace, from, to, count)` gives a trace as levels for drawing. `scope.rate(trace, now)` is how often it was put a second, which for the picture is the paint rate. `scope.longest(trace, now)` is the longest gap. The scope cannot see the screen's own delay of one or two frames.

## Writing a style

A style is one fragment shader in `src/visuals/shaders/<id>.glsl`. It sits between `common.glsl`, which declares the inputs and some helpers, and `footer.glsl`, which holds `main`. You write `vec3 render(vec2 p)`, where `p` is 0 at the middle and the height runs from -0.5 to 0.5. The footer applies Size, Colour, the palette and a little noise against banding.

| Input                                                      | What it is                                                                                                                                      |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `uTime`, `uLoop`, `uTravel`                                | Seconds that run evenly; the playhead, 0 to 1; a distance that grows faster when the music is fuller                                            |
| `uLevel`, `uLow`, `uMid`, `uHigh`, `uBands[16]`, `band(x)` | The whole mix, three bands, and the spectrum low to high                                                                                        |
| `uDrone`, `uPad`, `uTexture`, `uPhrase`, `uHits`           | Each kind of sound; a hit is 1 and falls in about 0.6 s                                                                                         |
| `uCue`, `uKeys`, `uMic`, `uEnergy`, `uSpace`, `uTone`      | A cue, the keys, the live input and the three dials                                                                                             |
| `uKind[5]`, `kindColour(k)`                                | The colours of drone, pad, texture, melodic and hit                                                                                             |
| `uMap`, `piece(uv)`                                        | The piece now as a 64 by 32 picture: across is start to end, down is the room back to front, each stroke a soft band that swells while it plays |
| `uVar`                                                     | 0 for variation a, 1 for b                                                                                                                      |
| `uOwn[8]`                                                  | The style's own numbers from a preset's world, each -1 to 1; all 0 is the style as it draws itself. Index with a literal (`uOwn[3]`)            |

The file opens with five comment lines (`name`, `a`, `b`, `what`, `follows`) that match its entry in `styles.ts`, and a sixth (`own`) that says what each own number does. `src/visuals/__tests__/styles.test.ts` checks they match. It also fails a new shader that calls `smoothstep` with its first edge at or above its second; `TURNED_STEPS` there lists the old styles that are left as they are.

To add a style:

1. Write the shader file.
2. Add its entry in `styles.ts` and its line in `shader-sources.ts`.
3. Run `pnpm test:browser`. `browser-tests/specs/visuals.spec.ts` draws every style in both variations and fails for one that does not compile or draws nothing.

To add a preset:

1. Add an entry in `src/visuals/presets/<style>.ts`. Its id is the name in lowercase with dashes, unique across presets, styles and variations, and never renamed.
2. Run `node scripts/gen-visual-presets.mjs`.
3. Run `UPDATE_SHIPPED_VISUAL_PRESETS=1 npx vitest run src/visuals/__tests__/presets.test.ts`.

## Limits

- The styles have been drawn only in software rendering in headless Chromium. They have not been drawn on a graphics card or a phone, and how fast each draws there is unknown.
- How a performance looks on screen has not been judged by eye.
- A second screen has not been tried with one window covered or on another display.
