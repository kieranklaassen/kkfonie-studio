# Performing a piece: scenes, dials, cues and rides

A `Performer` lets you play a piece live without changing it. You bring sounds
in and out, go to the next scene on the bar, turn one dial that moves several
things, and fire a sample on the beat. A person, an agent, a controller or a
game can drive it with the same calls.

The performer never writes to the score. A scene is a set of levels the mix is
held at while the scene plays. Leave it and the piece plays as composed.

```ts
import {
  createEngine,
  loadScore,
  Performer,
  performSetOf,
  ScoreDocument,
  TempoMap,
} from '@kieranklaassen/kkfonie-studio'

const engine = createEngine({ context: new AudioContext() })
const document = ScoreDocument.parse(json, { devices: engine.devices })
loadScore(engine, document)

const performer = new Performer({
  engine,
  set: performSetOf(document.score), // the set the piece keeps under meta.perform
  tempo: () => new TempoMap(document.score.tempo), // read at every use
  seed: document.score.transport.seed ?? 0,
})

engine.transport.start()
performer.go('night') // on the next bar, over the scene's morph
performer.dial('energy', 0.8) // every target follows through its own range
performer.cue('bell') // once, on the next beat
performer.ride('pad', 0) // one sound out, on the next bar
performer.on('bar', ({ bar, at }) => console.log(bar, at)) // a little ahead, with its audio-clock time
```

## Rides

`ChannelStrip.setRide(value, { layer, at, timeConstant, arriveAt })` is a gain
after the fader and before the mute and solo gate. It is 1 until something moves
it.

```
input gain → inserts → pan → fader → ride … ride → gate → destination
                                                       └→ post-fader sends
```

- The fader, and the level in the score, stay where they are.
- Sends and the shared room come after the rides, so a sound ridden out stops
  feeding its reverb too, and what already rang keeps ringing.
- Each named layer is its own gain node, so two writers do not cut each other
  off. `Performer` uses the `scene` layer for scenes and single rides, and
  `dial` for dials. A strip nobody rides has no ride node.
- `strip.ride(layer)` reads where a layer is heading, `strip.rideLayers` lists
  them, and `strip.rideNode(layer)` is the gain node, if you want to automate it
  yourself. A change fires `ride` on `strip.onChange`.

A lane on `strip.fader.gain` and a ride multiply; neither affects the other.

## The set

A `PerformSet` is plain JSON. Keep it wherever you keep the piece.
`performSetOf(score)` reads it from `score.meta.perform` (`PERFORM_META_KEY`).
`normalisePerformSet(value)` turns any value into a valid set, keeping what it
can read and dropping the rest, so it never throws.

```
PerformSet (version 1)
├─ scenes[]   { id, name, rides: { [track]: 0…2 }, dials: { [dial]: 0…1 }, morphBars?, follow? }
├─ dials[]    { id, name, value, targets[] }
│             target: { kind: 'ride', track } | { kind: 'host', id }, each with input?, output?, curve?
├─ cues[]     { id, name, sample, gainDb?, pan?, spaceDb?, quantize? }
├─ quantize     the grid a scene or a ride waits for      default 'bar'
├─ cueQuantize  the grid a cue waits for                  default 'beat'
├─ morphBars    bars a scene takes to come in             default 2, at most 64
└─ follow       whether scenes hand over by their rules   default false
```

Lengths are in bars or beats, so a set follows the piece through tempo changes.

Scene: `rides` names the tracks the scene sets. 0 is out, 1 is as composed, up
to `MAX_RIDE` (2) pushes a sound forward. A track the scene does not name stays
where it is. `dials` sets dials the same way.

Dial: one value from 0 to 1 that moves several targets, each through its own
`input` range (the part of the dial it listens to), `output` range and `curve`
(`linear`, `log`, `exp`, `s`, as on the [control surface](./control-surface.md)).
`shapeDial(target, value)` does that sum on its own. A `ride` target moves a
track's `dial` layer. A `host` target calls your `host` callback with the value
and a glide, for anything else: a reverb mix, a filter, a light in a game.
`ladderTargets(tracks, { overlap, always })` builds a dial that brings tracks in
one after another, like an Energy dial.

Cue: a sample from the engine's `SampleStore`, played once from start to end.
Each press is its own voice.

Follow rule: `{ a, b, chance, after }`. After `after` (bars or seconds) the
performer goes to `a` with probability `chance`, else to `b`. A target is
`stay`, `next`, `previous`, `first`, `last`, `any`, `other` or `{ scene }`.
`describePerformFollow(rule, scenes)` puts one into words.

The editing helpers `withScene`, `withoutScene`, `moveScene`, `withDial`,
`withoutDial`, `withCue`, `withoutCue`, `withoutTrack` and `freeId` return a new
set and keep it consistent: removing a dial or a track removes it from every
scene, and a rule that names a removed scene reads as `stay`.

## The runtime

| `PerformerOptions` | Default                                          | What it does                                                 |
| ------------------ | ------------------------------------------------ | ------------------------------------------------------------ |
| `engine`           | required                                         |                                                              |
| `set`              | empty                                            | The `PerformSet`                                             |
| `tempo`            | 120 BPM in 4                                     | A `TempoMap`, or a function read at every use                |
| `seed`             | 0                                                | Seed of the follow draws; a number or a function             |
| `random`           | seeded draws                                     | Your own source of numbers in [0, 1)                         |
| `strip`            | the engine's track, group or return of that name | Which strip a track id rides                                 |
| `host`             | none                                             | `(id, value, { at, seconds })` for `host` dial targets       |
| `cueDestination`   | the master bus                                   | Where cues play; a group or bus keeps them on the same chain |
| `lookaheadSec`     | 0.12                                             | How far ahead of a line moves are handed to the graph        |

| Call                                            | What happens                                                                                                          |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `go(scene, { quantize?, morphBars? })`          | On the next grid line the scene's rides and dials start moving and arrive over its morph. Replaces a queued scene     |
| `cancel()`                                      | Calls off the queued scene                                                                                            |
| `ride(track, value, { quantize?, morphBars? })` | One track in, out or between, on the next line                                                                        |
| `dial(id, value, { at?, seconds? })`            | At once, gliding over 80 ms by default. Safe to call every frame                                                      |
| `cue(id, { quantize? })`                        | Plays on the next line of the cue grid. Returns the audio-clock time, or null when the sample is not loaded           |
| `play(cue, { quantize? })`                      | Plays a cue the set does not hold (`{ id, name, sample, … }`), on the same grid, with the same `cue` event            |
| `capture({ id, name, tracks? })`                | What is sounding now, as a scene                                                                                      |
| `reset(seconds?)`                               | Every ride to 1, every dial to rest, no scene (default 0.5 s)                                                         |
| `follow(on)`                                    | Follow rules on or off                                                                                                |
| `restore({ scene, rides, dials })`              | Picks up where another performer left off, at once                                                                    |
| `refresh()`                                     | Puts every ride back on its strip, after a render rebuilt the strips                                                  |
| `load(set)`                                     | A new or edited set; the current scene and dial values carry over                                                     |
| `state`                                         | Plain data: scene, queued scene and beats until it lands, rides, queued rides, dials, following, beats until the rule |
| `on(type, listener)`, `onEvent`, `onChange`     | Events `scene`, `queue`, `ride`, `dial`, `cue`, `bar`, `beat`, `set`; `onChange` says `state` may have changed        |
| `dispose()`                                     | Every ride back to 1                                                                                                  |

### Timing

A move lands on a grid line. Until the scheduler pass that brings the line
within `lookaheadSec`, it is only queued: another `go` replaces it, `cancel`
drops it, a seek moves it to the next line after the playhead, and a stop lets
it through at once. A tempo change (`Transport.rescale` with a `tempo` function)
keeps it on its beat. With the transport stopped every move happens at once.

A ride moves with `setTargetAtTime` at a quarter of the morph as time constant,
so it is within 2% when the morph ends and can be redirected at any point. From
the end of the morph a 20 ms approach (`RIDE_ARRIVAL_TIME_CONSTANT`) closes the
rest, so a sound taken out is silent a tenth of a second after its morph.
`morphBars: 0` is a 5 ms approach. Dials and `reset` arrive the same way at the
end of their glide.

When a scene comes in, its follow rule starts counting from that line, so an
8-bar rule hands over on a bar line. Draws come from
`seededUnit(seed, 'perform', n)`: the same seed and the same moves give the same
result. A move by hand wins over a rule that has not been drawn yet.

`bar` and `beat` events arrive up to `lookaheadSec` early with `at`, their
audio-clock time; schedule against `at` if you draw on the beat. `scene`,
`ride`, `dial` and `cue` carry the time the change starts, and the first three
carry `seconds`, how long the move takes at the current tempo (0 for a cut).

## Wiring it to a host

```ts
const performer = new Performer({
  engine,
  set,
  tempo: () => currentTempoMap(), // follows a tempo that moves
  seed: () => document.score.transport.seed ?? 0,
  strip: (track) => engineStrip(engine, track), // the default: a track, group or return of that name
  host: (id, value, { at, seconds }) => {
    if (id === 'space') plate.setParam('mix', value, { at, timeConstant: seconds / 4 })
  },
  cueDestination: clips, // a group or bus, so cues go through the same master chain
})
```

## Limits

- Bars and beats are reported correctly only for a loop of a whole number of
  beats.
- A cue is handed to the graph when you ask for it, so it plays even if the
  transport stops before its time.
- Rides are not in the offline renderer: a render is the piece as composed.
- `reset` and `dispose` give a dial's host targets the dial's resting `value`.
  Whatever a target was before the performer existed is yours to restore.
