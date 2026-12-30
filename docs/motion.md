# Motion

`@kieranklaassen/kkfonie-studio/motion` animates the layers of a picture, such as a title, a caption or a clip in a frame. A layer arrives and leaves with a preset and can be keyframed in between. Every value is computed from the layer's motion and a time, and nothing else, so a preview, a still and a frame-by-frame export show the same motion.

It is plain functions with no dependencies and no DOM, Web Audio or WebGL types, so it runs in a browser, a worker, Node or a server. It draws nothing: it gives you nine numbers for a layer at a time, and your renderer places, scales, turns, fades and blurs the layer with them.

## Using it

```ts
import { layerMotionAt, motionAt, resolveLayerMotion } from '@kieranklaassen/kkfonie-studio/motion'

const length = layer.end - layer.start
const resolved = resolveLayerMotion(layer.motion, { length, rest, profile }) // once per change
const values = motionAt(resolved, time - layer.start) // once per frame

layerMotionAt(layer.motion, time - layer.start, { length, rest }) // both at once, for a single read
```

`rest` is `{ x, y, rotation, opacity }`: where the layer is when nothing animates it. `resolveLayerMotion` does the work that does not depend on time, and `motionAt` is cheap enough for every frame. `motionIssues(value, { text })` lists what is wrong with a motion read from a file.

The context `resolveLayerMotion` takes:

| Field        | Holds                                                  | When left out                           |
| ------------ | ------------------------------------------------------ | --------------------------------------- |
| `length`     | How long the layer is on screen, in seconds            | Required                                |
| `rest`       | The rest pose                                          | The picture's top left, upright, opaque |
| `profile`    | The [profile](#the-profile) the layer is drawn in      | Neutral                                 |
| `characters` | How many characters the layer's text has, for `typeOn` | The shortest typed entrance             |
| `fade`       | `{ in, out }`: seconds a side with no preset fades     | 0.2 s each way                          |

## A layer's motion

A layer may carry `motion`, stored like this:

```json
{
  "in": { "preset": "pop", "duration": 0.45, "strength": 0.5, "bounce": 0.45 },
  "out": { "preset": "fade" },
  "keyframes": {
    "x": [
      { "time": 0, "value": 0.1 },
      { "time": 0.6, "value": 0.3, "easing": { "spring": { "bounce": 0.2 } } }
    ]
  }
}
```

| Field       | Holds                                                                                                                           | When left out                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `in`, `out` | A preset: its `preset` name, a `duration` in seconds, a `strength` from 0 to 1, and for a pop arriving a `bounce` from 0 to 0.8 | The layer fades on that side, for 0.2 s by default |
| `duration`  | Seconds the preset plays                                                                                                        | The preset's own length                            |
| `strength`  | How far from rest the layer starts, or ends                                                                                     | 0.5                                                |
| `bounce`    | How much a pop's spring bounces                                                                                                 | 0.45                                               |
| `keyframes` | Per property, a list of `{ time, value, easing }` in time order                                                                 | The property keeps its rest value                  |

## How a value is put together

Three things combine, in this order:

1. The rest pose: where the layer's own frame, rotation and opacity put it.
2. Keyframes, which replace the rest value of their property.
3. The in or the out, which multiplies scale and opacity and adds an offset and a blur on top.

So a title can drift on keyframes and still pop in. `motionAt` returns nine values:

| Value                | What it is                                                                                          | At rest         | Keyframed |
| -------------------- | --------------------------------------------------------------------------------------------------- | --------------- | --------- |
| `x`                  | The left edge of the layer's frame, as a fraction of the output's width                             | `rest.x`        | yes       |
| `y`                  | The top edge of its frame, as a fraction of the output's height                                     | `rest.y`        | yes       |
| `scale`              | Times its size, about its frame's centre                                                            | 1               | yes       |
| `rotation`           | Degrees clockwise about its frame's centre                                                          | `rest.rotation` | yes       |
| `opacity`            | 0 to 1, with the layer's own in it                                                                  | `rest.opacity`  | yes       |
| `blur`               | The standard deviation of a Gaussian, as a fraction of the output's height                          | 0               | yes       |
| `reveal`             | How much of the layer's text has been typed, 0 to 1                                                 | 1               | no        |
| `offsetX`, `offsetY` | How far an entrance or exit has moved the layer right and down, as fractions of the output's height | 0               | no        |

Size is one scale about the centre: 1 is 100%. A blur's number is its standard deviation, as in CSS `blur()`. Every length is a fraction of the output, so the same motion plays at any resolution.

## Presets

Each preset has an in and an out of its own. `src/motion/presets.ts` holds the numbers, and `src/motion/__tests__/presets.test.ts` pins each at five points of the way in golden tables.

| Preset                                            | In                                                                                                                                | Out                                                                                                             | Strength `s` sets                                      |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `pop`                                             | 0.45 s. Scale from `1 − 0.8s` to 1 on a spring with bounce 0.45. Opacity 0 to 1 in a straight line over the first 0.12 s.         | 0.20 s. Scale 1 to `1 − 0.4s` and opacity 1 to 0 on (0.4, 0, 1, 1).                                             | The start and end scales: 0.60 and 0.80 at the default |
| `slideUp`, `slideDown`, `slideLeft`, `slideRight` | 0.40 s. Offset from `0.12s` of the height to 0, arriving from behind, on (0.16, 1, 0.3, 1). Opacity 0 to 1 over the first 0.15 s. | 0.25 s. Moves on by `0.08s` of the height the same way on (0.7, 0, 0.84, 0). Opacity 1 to 0 in a straight line. | The distances: 6% in and 4% out at the default         |
| `fade`                                            | 0.30 s. Opacity 0 to 1 on (0.33, 1, 0.68, 1).                                                                                     | 0.20 s. Opacity 1 to 0 on (0.32, 0, 0.67, 0).                                                                   | Nothing                                                |
| `scale`                                           | 0.35 s. Scale from `1 − 0.16s` to 1 on (0.25, 1, 0.5, 1), with no overshoot. Opacity 0 to 1 over the first 0.15 s.                | 0.20 s. Scale 1 to `1 − 0.08s` and opacity 1 to 0 on (0.32, 0, 0.67, 0).                                        | The start and end scales: 0.92 and 0.96 at the default |
| `blur`                                            | 0.50 s. Blur from `0.024s` of the height to 0 and opacity 0 to 1, both on (0.33, 1, 0.68, 1).                                     | 0.30 s. The reverse on (0.32, 0, 0.67, 0).                                                                      | The blur: 1.2% of the height at the default            |
| `typeOn`                                          | 0.035 s a character, from 0.3 to 2 s. Characters at a steady rate, whole. Opacity 0 to 1 over the first tenth.                    | 60% of that. Characters are taken back from the end.                                                            | Nothing                                                |
| `none`                                            | Nothing: the layer is there at its start.                                                                                         | Nothing: it is gone at its end.                                                                                 | Nothing                                                |

- A slide is named by the way it travels: `slideUp` arrives from below and leaves upward. A slide across travels a share of the height, like a slide down.
- The time to become opaque is a share of the entrance (0.12 of 0.45 s for a pop), so it stays ahead of the landing when you change the length.
- A preset never plays for more than half the layer, so an entrance and an exit never overlap.
- A side with no preset fades for `fade.in` or `fade.out` seconds (0.2 by default, `DEFAULT_FADE`) on `easyEase`. This is not the `fade` preset. For no fade at all, use `none`.
- `typeOn` needs text. `motionIssues` refuses it on a layer without any.

`PRESETS` describes each preset for a control that lists them: what it drives, how long it plays, whether strength changes it and whether it needs text. `presetDuration` and `presetPose` give one side of one preset alone. `DEFAULT_STRENGTH` is 0.5 and `DEFAULT_BOUNCE` 0.45.

### The pop

Bounce runs from 0 to 0.8 (`MAX_BOUNCE`), and the damping ratio is 1 minus the bounce. The spring settles within the entrance. With the defaults the layer starts at 60% of its size, is opaque at 0.12 s, passes its size at 0.14 s, peaks at 1.05 at 0.20 s and is at rest by 0.45 s.

A bounce of 0.35 peaks at 1.03 and looks crisp. 0.55 peaks at 1.08 and looks playful.

### Where the numbers come from

The numbers were chosen, not measured. They sit where these published systems agree:

| Here                                      | What others say                                                                                                                   | Source                                                                                                            |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Entrances of 0.30 to 0.50 s               | Interfaces: 100 to 500 ms, with larger moves at the long end. Video titles: 400 to 600 ms.                                        | Nielsen Norman Group; Material Design 3 duration tokens; two motion-design references of low authority for titles |
| An out about half its in                  | An exit is shorter than its entrance: 300 ms in against 200 to 250 ms out (NN/g). This goes further, to about half.               | NN/g; Material; Carbon                                                                                            |
| Arriving decelerates, leaving accelerates | The one point every source states outright.                                                                                       | Material ("decelerate ... enter the screen"); Carbon entrance and exit easing; NN/g                               |
| A slide arrives on (0.16, 1, 0.3, 1)      | It is 83% of the way at a quarter of the time, the same as Material's emphasized decelerate; Carbon's expressive entrance is 52%. | Computed from the published curves                                                                                |
| Opacity never overshoots                  | Material keeps springs that may overshoot for position and size, and a spring that may not for opacity.                           | Material's spatial and effects springs                                                                            |
| A pop's bounce of 0.45                    | Apple calls a bounce above 0.4 exaggerated for an interface. This is a video, and a pop should read as one.                       | Apple, "Animate with springs" (WWDC 2023)                                                                         |
| A spring that takes the time it is given  | Remotion stretches a spring to a length the same way, and Apple and Motion give springs by duration and bounce.                   | Remotion `spring()`; Motion; Apple                                                                                |

Links: [Material motion tokens](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md), [Carbon motion](https://carbondesignsystem.com/elements/motion/overview/), [NN/g on animation duration](https://www.nngroup.com/articles/animation-duration/), [Animate with springs](https://developer.apple.com/videos/play/wwdc2023/10158/), [Remotion spring](https://www.remotion.dev/docs/spring), [Motion springs](https://motion.dev/docs/spring).

## Easing

An easing is how a value travels from one keyframe to the next. It is stored as one of:

- A name: `linear`, `hold` (stays at the first value until the end), `easyEase` (`3p² − 2p³`), the CSS keywords (`ease`, `easeIn`, `easeOut`, `easeInOut`), the sine, quad, cubic, quart, quint, expo, circ and back families as `easeIn…`, `easeOut…` and `easeInOut…`, and Material's `standard`, `decelerate` and `accelerate`. `EASING_NAMES` lists them.
- A bezier: `{ "bezier": [x1, y1, x2, y2] }`, as CSS `cubic-bezier()`. Each x is 0 to 1. A y outside 0 to 1 overshoots and comes back.
- A spring: `{ "spring": { "bounce": 0.2 } }`, or `{ "spring": { "stiffness", "damping", "mass" } }`, each above 0.

The six to offer first:

| Called                               | Stored as                         | Curve                                           |
| ------------------------------------ | --------------------------------- | ----------------------------------------------- |
| Linear                               | `linear`                          | A straight line                                 |
| Ease out, the default for a keyframe | `easeOutCubic`                    | (0.33, 1, 0.68, 1)                              |
| Ease in                              | `easeInCubic`                     | (0.32, 0, 0.67, 0)                              |
| Ease in and out                      | `easeInOutCubic`                  | (0.65, 0, 0.35, 1)                              |
| Spring                               | `{ "spring": { "bounce": 0.2 } }` | The spring below; 0.20 is a good default bounce |
| Hold                                 | `hold`                            | The value jumps at the keyframe                 |

- `curveOf(easing)` is the easing as a function of progress, 0 to 1. A bezier is solved with a fixed number of steps, so its answer depends only on the progress.
- `bezierOf(easing)` gives the four control points of a named curve or a bezier, and null for `hold` and a spring. A curve editor draws handles from it. `cubicBezier` builds the curve from four points.
- `isEasing(value)` says whether a stored value is an easing.

### Springs

A spring is the exact response of a damped mass released from rest (`src/motion/spring.ts`). Nothing is integrated step by step, so a value needs no earlier value.

- `springValue(config, seconds)` is the spring in real time, and `springDuration(config)` is when it has settled.
- `bounceCurve(bounce)` and `springCurve(config)` are the spring as an easing, stretched to fit its segment.
- The damping ratio is 1 minus the bounce, or `damping / (2 × √(stiffness × mass))` (`dampingRatio({ stiffness, damping, mass })`). As an easing only the ratio matters: it sets how much the curve bounces, and the segment sets how long. With stiffness 170 and mass 1, a damping of 26 does not overshoot and 12 bounces.
- A spring counts as settled within 1% of rest (`SETTLED`). The last of the way is blended in, so the curve lands on exactly 1 and the pop still peaks at 1.05.

## Keyframes

- `time` is seconds from the layer's start, so moving a layer moves its motion with it.
- `value` replaces the layer's own value of that property.
- `easing` shapes the segment that arrives at this keyframe. The first keyframe's easing is not used. Left out, it is `easeOutCubic` (`DEFAULT_KEYFRAME_EASING`).
- A spring between two keyframes takes the time between them.
- Before the first keyframe a property holds the first value; after the last, the last.
- No two keyframes of one property share a time. A keyframe is named by its property and time and has no id.
- Opacity stays within 0 to 1, and scale and blur at 0 or above, when a spring overshoots.

`KEYFRAME_PROPERTIES` lists the six properties. `valueAt(keyframes, time)` reads one list; `keyframeTrack` and `trackValue` do it in two steps for a list read every frame. `withKeyframe` and `withoutKeyframe` return a new list with a keyframe set or removed, in time order. `keyframeAt` and `keyframeTimes` find them. What happens to keyframes when a layer is trimmed or split is up to you.

## The profile

A profile changes the feel of every preset at once, for a theme or a project's style:

```ts
interface MotionProfile {
  durationScale: number // multiplies how long every preset plays, a chosen length included
  overshoot: number // multiplies a pop's bounce; 0 is none
  ease: Easing | null // the curve a slide, a scale and a blur arrive on, in place of their own; null keeps each preset's own
}
```

`NEUTRAL_PROFILE` is `{ durationScale: 1, overshoot: 1, ease: null }`. `motionProfile(value)` reads a stored profile and keeps each usable field, so one bad number does not lose the others. A bare list of four numbers is read as a bezier. With an `ease`, a slide, a scale and a blur leave on the same curve played backwards.

Pass the profile when you resolve a layer's motion. It is never stored on a layer, so switching it restyles every layer.

## Motion blur

`shutterTimes(time, { samples, shutter, frameDuration })` gives the moments to draw a frame at for motion blur. They are evenly spaced and centred on the frame's time, so a blurred layer sits where the sharp one would.

| Field           | What it is                                                              | Suggested               |
| --------------- | ----------------------------------------------------------------------- | ----------------------- |
| `samples`       | How many moments to draw and average; 1 is no blur                      | 8 (`DEFAULT_SAMPLES`)   |
| `shutter`       | The share of the frame the shutter is open; 0.5 is a 180 degree shutter | 0.5 (`DEFAULT_SHUTTER`) |
| `frameDuration` | Seconds between frames, such as `1 / 60`                                |                         |

All three are required. Draw the layer at each moment and take the mean. Each sample needs nothing from the frame before.

## The steady clock

Motion is only as smooth as the time you give it. An audio clock moves in the audio thread's steps, so read frame by frame it jitters by a few milliseconds. `steadyClock()` reads such a clock and gives a time that advances evenly with the display, leans toward the reading so it never drifts, and takes a seek at once.

```ts
const clock = steadyClock()
const time = clock.read(audioContext.currentTime, performance.now()) // each frame
clock.reset() // when the clock is started, stopped or moved
```

| Option      | Default | What it does                                                                           |
| ----------- | ------- | -------------------------------------------------------------------------------------- |
| `tolerance` | 0.05    | Seconds off the steady time at which a reading counts as a seek and is taken at once   |
| `settle`    | 0.25    | Seconds to close most of a gap to the readings. Shorter follows closer and shakes more |

- `read(reading, now, rate?)` takes the clock's reading in seconds and `now` in milliseconds of a monotonic timer.
- The steady time is never more than 10 ms ahead of a reading, so a clock that stands still, as an audio clock does before its first sound, is followed to a stop.
- For a clock played fast, pass `rate` as the third argument. The steady time then moves `rate × elapsed` between readings and its lead is 10 ms times the rate. A change of rate alone is not a seek, so 1.5x to 2x glides.

```ts
const time = clock.read(audioContext.currentTime, performance.now(), transport.rate) // each frame
```

The clock is the only part that keeps state, and it only decides what time it is. It reads no timer itself.

## Limits

- Position moves in straight segments per axis. There are no curved paths.
- Size is one scale, about the frame's centre.
- A keyframed position is a place on the picture: a layer whose frame moves afterwards keeps its keyframed places.
- The entry has no React part. A renderer, a curve editor and keyframe lanes are yours to build on these functions.
- There is no stagger for parts that arrive together, and no way to turn a preset into keyframes.

To change a preset's number, change its golden table in `presets.test.ts` and the table on this page with it.
