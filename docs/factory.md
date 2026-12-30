# Patches and the factory bank

The factory bank is the presets, effect chains and sounds that ship with the library. You list them, render a preview of any of them in Node or a browser without an audio context, and load one onto a track. Everything in it is made of the stock WASM devices.

```ts
import '@kieranklaassen/kkfonie-studio/node' // in Node: read the device modules from disk
import { FACTORY_PRESETS, renderPresetPreview } from '@kieranklaassen/kkfonie-studio/dsp'

const preset = FACTORY_PRESETS[0]
const audio = await renderPresetPreview(preset) // { channels: [left, right], sampleRate }
```

The bank's levels, tails, width and spectrum were set by measurement and have not been checked by ear. Listen before you trust a name or a description.

To add presets, chains, sounds or packs, see [factory-adding.md](./factory-adding.md).

- [A patch](#a-patch)
- [Rendering without an audio context](#rendering-without-an-audio-context)
- [The bank](#the-bank)
- [The bank in another key](#the-bank-in-another-key)
- [Sounds that keep time](#sounds-that-keep-time)
- [New sounds from a seed](#new-sounds-from-a-seed)
- [A variant of a sound](#a-variant-of-a-sound)
- [A way of playing a sound](#a-way-of-playing-a-sound)
- [Packs](#packs)
- [Pack sounds](#pack-sounds)
- [Pack chains](#pack-chains)
- [What the bank is held to](#what-the-bank-is-held-to)
- [What the bench found in the devices](#what-the-bench-found-in-the-devices)

## A patch

A device preset is one device's parameters. A patch is the whole sound: an instrument with the effects after it, or an effect chain on its own.

```ts
import { validatePatch, type Patch } from '@kieranklaassen/kkfonie-studio'

const patch: Patch = {
  id: 'slow-tape-strings', // stable: saved work refers to it
  name: 'Slow tape strings',
  category: 'string',
  description: 'Strings that take three seconds to arrive, worn by tape.',
  instrument: { deviceId: 'string-machine', preset: 'Slow strings', params: { width: 0.6 } },
  effects: [
    { deviceId: 'tape', preset: 'Quarter inch' },
    { deviceId: 'expanse', preset: 'Open space', params: { mix: 0.4 } },
  ],
}
validatePatch(patch, engine.devices) // [] when every device, preset and value is known
```

Each device entry is `{ deviceId, preset?, params?, bypass? }`. `preset` names one of that device's own presets, `params` go over it, and anything not named keeps the spec default. `patchDeviceParams(descriptor, device)` gives the resulting map. A patch with no `instrument` is an effect chain.

| Function                                                    | What it does                                                                                           |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `validatePatch(patch, registry)`                            | Lists unknown devices, presets and parameters, values out of range, an effect in the instrument slot   |
| `createPatchDevice(registry, ctx, device)`                  | Makes one entry with its preset, params and bypass                                                     |
| `createPatchEffects(registry, ctx, patch)`                  | Makes the effects in order. All or nothing: a patch that fails to load leaves nothing behind           |
| `replaceInserts(host, devices, { pinned })`                 | Swaps a strip's or a bus's inserts after the pinned ones, and returns what came off for you to dispose |
| `capturePatch({ id, name, instrument?, tuning?, effects })` | Takes live devices as a patch                                                                          |
| `isPatch(value)`                                            | Checks the shape of a patch read back from storage                                                     |

To load a patch onto an instrument track:

```ts
const effects = await createPatchEffects(engine.devices, ctx, patch)
const old = track.setDevice(await createPatchDevice(engine.devices, ctx, patch.instrument))
for (const device of replaceInserts(track.strip, effects)) device.dispose()
```

If you keep your chains in a score document, load a chain as an edit of the document so it is saved and undone with everything else. `patchEffectOps(score, owner, patch, { pinned })` gives the `device.remove` and `device.add` operations for a track, group, return or `MASTER_OWNER`. Apply them as one `batch` and the load is one undo step. `scoreDeviceFromPatch(id, device)` does the same for one device.

```ts
const ops = patchEffectOps(document.score, 'pad', chain, { pinned: 1 })
arbiter.apply({ type: 'batch', ops, label: `Load ${chain.name}` })
```

`patchInstrumentOps(score, track, patch, { pinned })` does the same for an instrument preset: a `device.replace` for the track's own device, then the effect operations. The track keeps its strip, level and sends. If the track already plays that instrument it keeps the instance and takes the settings.

```ts
const ops = patchInstrumentOps(document.score, 'synth', preset)
arbiter.apply({ type: 'batch', ops, label: `Load ${preset.name}` })
```

A patch can name a note maker in front of its instrument (`Patch.maker`), which writes the notes the instrument plays: see [makers.md](./makers.md).

A patch can have a tuning of its own (`Patch.tuning: 'pelog'`). Its notes are played in it whatever the piece's tuning is. `tuningOf(patch, piece)` gives the tuning a patch plays in: see [tuning.md](./tuning.md).

## Rendering without an audio context

`renderPatch` (`./dsp`) runs the device modules directly, block by block: a phrase into the instrument, then its output through each effect in turn. Notes land on their exact sample, so the same patch gives the same audio in Node, in a browser and in CI.

```ts
import { renderPatch } from '@kieranklaassen/kkfonie-studio/dsp'

const audio = await renderPatch(patch, {
  durationSec: 8,
  sampleRate: 48000,
  phrase: { notes: [{ atSec: 0, durSec: 4, note: 62 }] }, // MIDI notes; gain defaults to 0.8
  normalizePeakDb: -6,
}) // { channels: [left, right], sampleRate }
```

| Option                    | Use                                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `durationSec`             | Length of the result in seconds. Required                                                                                |
| `sampleRate`              | Default 48000                                                                                                            |
| `phrase`                  | What an instrument patch plays, or what its note maker reads. Without one an instrument patch renders silence            |
| `made`                    | `true` when the phrase is what the note maker already wrote (`madePhrase`), so it is played as it is                     |
| `keyTuning`               | The piece's tuning. A patch with its own tuning plays in that one on the root given here (C when none)                   |
| `keyTunings`              | Tunings that change during the phrase, each from a second on. They go before `keyTuning`                                 |
| `moves`                   | Controls that move while the patch plays: `{ device: 'instrument' \| <effect index>, param, points }`                    |
| `input`                   | What an effect chain processes, at `sampleRate`. Silence follows it so the tail is heard                                 |
| `sample`                  | The sound a sample instrument (`grain-synth`, `sampler`) plays                                                           |
| `zones`                   | The instrument a multi-sample device plays, as `prepareZoneLoad` returns it                                              |
| `skipSec`                 | Rendered and thrown away first, so a loop starts with the attack over and the reverb full                                |
| `loopCrossfadeSec`        | Renders this much more and folds it over the start, so the result loops                                                  |
| `loopFold`                | `'power'` (default) or `'linear'`. Use `'linear'` for a phrase played round again                                        |
| `wholeFramePasses`        | `true` puts every pass of such a phrase on whole frames of the loop, so a stroke is the same in each pass                |
| `alignLatency`            | `true` takes the latency the devices report out of the start, so a stroke sounds where it is written                     |
| `fadeInSec`, `fadeOutSec` | Linear fades at the ends, default 0                                                                                      |
| `normalizePeakDb`         | Scales the result to this peak in dBFS, taken before the fades                                                           |
| `peakAfterFades`          | `true` takes that peak after the fades, so the result peaks where you asked                                              |
| `gainDb`                  | A fixed gain for a result that is not brought to a peak. `normalizePeakDb` wins over it                                  |
| `sliceMs`, `signal`       | Hands the thread back every 12 ms by default so a page stays responsive (`0` renders in one go); aborts on the signal    |
| `describe`, `compile`     | Where device ids are looked up and how a module is compiled. In Node, import `./node` once so modules are read from disk |

Only WASM devices render this way (`canRenderPatch`). The node devices (`delay`, `compressor`, `eq3`, `parametric-eq`, `filter`, `utility`, `convolver-reverb`) and the worklet `ducker` need an audio context, so the bank uses none of them. To render a score with node devices in Node, use `HeadlessContext` from `./headless` ([headless.md](./headless.md)).

A patch of an instrument and two effects renders eight seconds in about half a second to a second and a half.

`wasmDeviceDescriptor` returns a `WasmDeviceDescriptor`, which keeps its `definition` (where its module is). `isWasmDescriptor` tells one from the other kinds. If you have a WASM device of your own, pass a `describe` that knows it.

## The bank

```ts
import {
  FACTORY_PRESETS, // FactoryPreset[]: an instrument and 1 to 4 effects
  FACTORY_CHAINS, // FactoryChain[]: 1 to 5 effects
  FACTORY_SOUNDS, // FactorySound[]: recipes, rendered when asked for
  FACTORY_PRESET_CATEGORIES,
  FACTORY_CHAIN_CATEGORIES,
  renderPresetPreview,
  renderChainPreview,
  renderFactorySound,
} from '@kieranklaassen/kkfonie-studio/dsp'
```

|         | Count | Groups                                                                                                                                                                     |
| ------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Presets | 2,169 | 20 to 30 for each of the 102 stock instruments, 33 of them with a note maker. Categories: pad, keys, bass, bell, string, plucked, wind, voice, organ, drone, texture, drum |
| Chains  | 439   | Space (50), echo (54), tape (52), motion (88), texture (89), pitch (66), master (40). Every WASM effect is in at least one                                                 |
| Sounds  | 325   | Drones (25), pads (32), textures (22), one-shots (65), phrases (27) and beats (154). 174 keep time, and 15 of those end instead of looping                                 |

The bank is data. Importing it loads no module and touches no audio, so you can list it before audio starts and render only what someone asks to hear. The [packs](#packs) are fetched apart from it.

- `renderPresetPreview(preset)` plays the phrase of the preset's category for eight seconds with the tail: a held chord for a pad, a broken chord for keys and plucked strings, six low notes for a bass, four strikes for a bell, one line for wind, a low fifth for a drone, every key of a kit for a drum. `preset.preview` overrides it.
- `renderChainPreview(chain, { input })` runs the first six seconds of `input` through the chain and lets it ring for two more. Without an input a dry electric piano phrase plays (`CHAIN_PREVIEW_PATCH`, `CHAIN_PREVIEW_PHRASE`).
- `renderFactorySound(sound, options)` renders the recipe: a patch (a preset id or an inline patch), a phrase, a length, and for a loop the crossfade that closes it. A sound with a `source` renders that sound first and plays it through a sample instrument.

All three take `sampleRate`, `describe`, `compile`, `sliceMs`, `signal` and `sample`. `renderFactorySound` also takes `transpose`, `bpm`, `vary`, `plays` and `keyTuning`, described below.

All three come out at `FACTORY_PEAK_DB` (−6 dBFS peak), so nothing in a list is louder than the entry above it. There is one exception. A sound that says `kitLevel` is one part of a kit: a kick alone, a row of hats, a fill, a single hit. It is rendered with the fixed gain that puts its kit's hardest kick at the bank's peak (`KIT_LEVEL_DB`, 1 dB for `club-kit`), so each drum sits under the kick as it does in the kit. A hat alone is therefore quieter than the entry above it. A `kitLevel` sound made from another sound (`source`) is brought to the peak of the sound it is made from.

Every sound has a catalogue `number` that never changes and a `kind` (`drone`, `pad`, `texture`, `oneshot`, `melodic`, `beat`), so a list can show the right icon before the sound is rendered.

## The bank in another key

Every sound is written on the white keys: C major, A minor, D dorian and the other modes of the same seven notes. One transposition moves the whole bank into any key.

```ts
import {
  factorySound,
  factoryTranspose,
  renderFactorySound,
  transposeFactorySound,
} from '@kieranklaassen/kkfonie-studio/dsp'

const sound = factorySound('low-drone-d')!
const by = factoryTranspose({ root: 4, mode: 'minor' }) // E minor: -5, the shortest way
transposeFactorySound(sound, by).name // "Low drone A"
const audio = await renderFactorySound(sound, { transpose: by })
```

A key is `{ root, mode }`: `root` 0 to 11 from C, `mode` one of `major`, `dorian`, `phrygian`, `lydian`, `mixolydian`, `minor`.

`transposeFactorySound` moves the notes, the devices that are set to a pitch, and the note names in the name and description. The bank writes those names in braces (`'Low drone {D}'`). The id and the number stay the same. A sound made from another one renders that one in the new key and keeps its own notes.

`keyChord(key, degree)` is one of the seven chords of a key. `chordTakes`, `chordTones` and `chordName` say which colours (seventh, ninth, sus2 and so on) it takes without leaving the key, which notes those are and what the chord is then called.

## Sounds that keep time

A sound with a beat (a drum loop, a pulse, a bass line, a fill, a riser) has a `bpm`: the tempo it is written at, 120 for everything in the bank. It is one to eight whole bars in four, starting on a bar line. You play it at another tempo by moving the notes. Nothing is stretched.

```ts
import { factorySound, renderFactorySound, soundAtTempo } from '@kieranklaassen/kkfonie-studio/dsp'

const sound = factorySound('thumb-dub-line-am')!
const audio = await renderFactorySound(sound, { bpm: 96 })
soundAtTempo(sound, 96).durationSec // 10 for a loop of 8 s at 120: as many beats long
```

`soundAtTempo` gives the recipe at a tempo: every note as many beats in and as many beats long. A drum rings as long as it did, so only the space between hits changes. Echo times and LFO rates of the patch follow the tempo: the five delays, the analog delay's wobble, `tremolo`, `auto-filter` and the string machine's ensemble speed. A value the control cannot reach is halved or doubled until it can. A sound can also name controls of its own instrument that follow the tempo (`timedParams`).

The tempo is kept inside `FACTORY_TEMPO_RANGE` (20 to 480). A sound with no `bpm` is the same at every tempo and comes back as the same object.

If your host follows a tempo, render such a sound again when the tempo has settled and swap it under what plays it.

Most of these loop. A fill or a riser keeps time and ends: it has a `bpm` and no `loopCrossfadeSec`. It plays its bars once and stops on the bar line it ends at, at every tempo. To tell a loop from one that ends, check `loopCrossfadeSec`, not `bpm`.

`renderFactorySound` takes the latency of such a sound's devices out of its start, so two loops laid side by side land together.

### Kits

Three instruments have drums on their keys instead of pitches: `drum-kit`, `glitch-kit` and `club-kit` (`KIT_INSTRUMENTS`, `isKitInstrument`). Each of the twelve keys of an octave is one drum (every C the kick, every D the snare) or one fault (a click, a pop, a cut of noise). The octave a key is played in tunes it, and a hit is a one-shot that note-off does not end.

The Club Kit has its kick, snare, rim, hats, shaker and clap on the same keys as the Drum Kit. Where the Drum Kit has its sub, brush, tick and toms (C#, D#, A#, A and B), the Club Kit has a crash, a ride, a cowbell and two congas. A row written for one kit's kick and hats plays on the other.

`transposeFactorySound` leaves the notes of a kit sound where they are, so the kick stays the kick, and moves the kit's `tune` instead. If your host snaps played notes to a scale, leave a kit's notes alone: seven of its twelve drums would be out of reach.

Kit presets are in the category `drum`. Their preview plays all twelve keys over three bars at 120.

## New sounds from a seed

```ts
import { generateSound, renderGeneratedSound } from '@kieranklaassen/kkfonie-studio/dsp'

const sound = generateSound({
  seed: 20261002,
  kind: 'pad',
  key: { root: 2, mode: 'dorian' },
  degree: 3,
})
sound.name // "Shimmer pad Gsus2"
const audio = await renderGeneratedSound(sound)
```

`generateSound` makes a recipe and renders nothing. The seed picks the instrument, its settings and, for a phrase, the line. The key and the chord (`degree`, 0 to 6) pick the notes. Leave `degree` out and the seed picks it: the key's own chord most often, never the diminished one. The same seed in another key is the same sound moved there, so you can store `{ seed, kind, degree }` and make the sound again in any key. `kind` is one of `GENERATED_KINDS`: `drone`, `pad`, `texture`, `oneshot`, `melodic`.

`renderGeneratedSound(sound, options)` takes `sampleRate`, `describe`, `compile`, `sliceMs`, `signal`, `sample`, `plays` and `keyTuning`. It has no `transpose`: the sound is already in its key.

A generated drone is sometimes classified as a pad by `analyzeSound`, when its level moves enough.

## A variant of a sound

A sound is a recipe, so you can play it once more, differently:

```ts
import {
  describeVariant,
  factorySound,
  renderFactorySound,
  varySound,
} from '@kieranklaassen/kkfonie-studio/dsp'

const sound = factorySound('thumb-dub-line-am')!
const vary = { seed: 4711, chords: 0.3, speed: 0, pattern: 0.2, touch: 0.25 }
const audio = await renderFactorySound(sound, { vary })
const variant = varySound(sound, vary) // the recipe, nothing rendered
describeVariant(sound, vary) // { chordSteps: 0, octaves: 0, rate: 1, rests: 1, swaps: 0, laterSec: 0 }
```

A seed is one variant, always the same one. There are four kinds of difference (`VARIATION_KINDS`), each with an amount from 0 to 1. `amount` sets every kind you don't give. At 0 in every kind, or without a variation, you get the sound itself back, the same object. Keep the seed and the amounts beside the sound's id and you have kept the variant.

What each kind changes at an amount of 1 (`VARIATION_LIMITS`); a smaller amount changes less:

| Kind    |         | At 1    | What it does                                                                                                                |
| ------- | ------- | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| chords  | chord   | 0.75    | The chance that the whole sound is played on another chord of the key, every note the same number of white keys along       |
|         | voicing | 0.4     | The chance that a chord of three notes or more rings with one upper note an octave away                                     |
|         | octave  | 0.2     | The chance, for each single note of a phrase, that it is played an octave away. Never the first or the lowest               |
| speed   | rate    | 1 oct   | A phrase that ends is played from half to twice as fast                                                                     |
|         | double  | 0.5     | The chance that a phrase played round is played at double or half time                                                      |
| pattern | rests   | 0.4     | The share of a phrase's notes that rest, spread evenly. Never the first or the lowest                                       |
|         | places  | 0.35    | The chance that two neighbouring single notes change places. Never the first or the lowest                                  |
|         | thin    | 0.4     | The chance that a chord of three notes or more loses one upper note                                                         |
| touch   | timing  | 0.12 s  | A note is early or late, by at most a third of the way to its neighbour. 10 ms (`beatTimingSec`) in a sound that keeps time |
|         | gain    | 3 dB    | A note is played harder or softer. The hardest note stays as hard as the sound's hardest                                    |
|         | tuning  | 7 cents | Not for a sound tuned to whole cycles, a kit, or a sound that keeps time and is read from another                           |
|         | start   | 4 s     | A held chord starts that much later in whatever moves in its instrument                                                     |

To choose the chord yourself, set `chord`: steps along the white keys from where the sound is written, −3 to 3. It replaces the draw at any amount of `chords`, 0 included. `chordMoves(sound)` lists the steps a sound can take, nearest first. `soundDegree(sound)` is the white key it is written on, 0 for C to 6 for B. A chord the sound cannot take leaves it where it is.

```ts
chordMoves(sound) // [-1, -2, 2, -3, 3] for "Thumb dub line {A}m"
varySound(sound, { seed: 1, chord: 2 }) // a third up, otherwise as written
varySound(sound, { seed: 7, chords: 0.4, touch: 0.5, chord: -2 }) // variant 7, on another chord
```

No kind changes the instrument, its settings, the effects, the length, the loop, the key or the first note. A loop still comes round. A sound that ends still dies away inside its length. A variant is made on the white keys and transposed afterwards, so the same variant in another key is that variant moved.

A render is brought to the bank's peak whatever is played, so a variant can be 2 to 3 LU louder or quieter than its sound. Bring it to its sound's loudness yourself if that matters. The draws that depend only on the seed are the same for every sound at that seed, so give each sound seeds of its own.

A single drum hit, and the two reverse crashes, are their own variant at every seed.

## A way of playing a sound

A variant is the sound played differently, and then the same on every pass. A way of playing gives a few takes of a sound that differ from each other, to play in turn:

```ts
import {
  describeTake,
  factorySound,
  hasWays,
  lentNotes,
  playSound,
  renderFactorySound,
  takeOrder,
  wayTakes,
  waysFor,
} from '@kieranklaassen/kkfonie-studio/dsp'

const sound = factorySound('thumb-dub-line-am')!
waysFor(sound) // ['rising', 'there-and-back', …]: the ways with something to play on it
hasWays(sound) // true
const way = { way: 'rising', seed: 4711 }
const takes = wayTakes(sound, way) // { takes: 4, round: [0, 1, 2, 3], cut: false }
const audio = await renderFactorySound(sound, { plays: { ...way, take: 1 } })
const take = playSound(sound, { ...way, take: 1 }) // the recipe, nothing rendered
describeTake(sound, { ...way, take: 1 }) // { sounding: 9, resting: 0, moved: 7, shifted: 0, added: 0 }
lentNotes(factorySound('low-drone-d')!) // [41, 45, 50]: notes lent to a drone that holds one D
takeOrder('dealt', takes, { length: 16, seed: 4711 }) // 16 take numbers
```

A way is a named rule that writes a take from the sound's own notes, its key, a seed and one amount, `far` (0 to 1). There are twenty (`WAYS`) in six families (`WAY_FAMILIES`). [ways-generated.md](./ways-generated.md) lists them, with what each needs and what `far` changes. Keep the way's id, the seed and `far` beside the sound's id and you have kept every take.

The playing is `{ way, seed, far?, take?, key? }`. `take` counts from 0, and one past the last is the first again. `key` is for a sound not written on the white keys. A take is decided by the sound, the way, the seed and `far`, nothing else. Only One note slips reads the seed. For the others the seed changes only the order takes are dealt in.

`wayTakes` counts the takes: two to eight. `round` is the order the way itself plays them in, and a take may come more than once. `cut` says the round was cut at eight. When a way has fewer than two takes on a sound, `wayTakes` gives `takes: 0` and a `refusal` ("Needs a phrase.", "Needs a held chord.", "Its keys are not notes.", "Its loop is all crossfade.", "Every take of it comes out the same."), `waysFor` leaves the way out, and `playSound` gives back the sound itself. What a way can play changes with `far`, so ask `waysFor(sound, { far })` and `wayTakes` again when you move it.

A held sound with fewer than two notes above its lowest is lent notes from its key: the third, the fifth and the octave above. `lentNotes(sound, key)` lists them, low to high. A lent note sounds only in a take.

What a take keeps:

- The instrument, the effects, the length and the loop. Every take is as long as the sound and loops where it loops.
- The key. Most ways deal the pitches the sound already has.
- The lowest note. Every moment that holds it is as written, and no take has a note under it.
- The level. The hardest note is as hard as the sound's hardest.
- The first note, and nothing comes before it.
- For a sound that ends: no note later than the last written one. Echoes is the one exception, with repeats inside the sound's length.

A kit, or a sound made of another sound's audio, has keys that are not pitches. Only the ways that change when notes sound play it: the Counting family, Gather, and Echoes on one hit.

`plays` and `vary` go together (`playAndVarySound`). The variant's chord applies to all takes at once, and its speed and pattern are not used. To vary a sound fully and then play it a way, ask the way of the varied sound: `playSound(varySound(sound, vary), plays)`, with `waysFor` and `wayTakes` asked of the varied sound too.

`takeOrder(order, takes, { length, seed, holds })` lists take numbers for a stretch of passes, to put in a clip's turns. `TAKE_ORDERS` has four:

| Order          | What it plays                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------ |
| `in-turn`      | The way's own round, over and over                                                               |
| `dealt`        | Every take once before any comes twice, a new order each deal, never the same take twice running |
| `mostly-stays` | Keeps a take for a few passes, moves to the one beside it, and finds its way back                |
| `grows`        | The first take, then the first two, then the first three, until all have played                  |

`holds` keeps each place for that many passes. The list may be longer than `length`: it is never shorter than one go through the rule, and it joins up where the end meets the start. `length` is capped at 4,096 and `holds` at 64. A `length` under 1, or a `length` or `holds` that is not a number, gives an empty list.

Like a variant, a take is brought to the bank's peak, so its loudness can differ from its sound's.

## Packs

A pack is a hundred presets that share one idea. Each pack is on a shelf (`FactoryPack.shelf`): `scenes`, `harmony`, `melody`, `time`, `hands` and `instruments`. The packs hold 26,250 presets and are fetched apart from the bank.

```ts
import {
  FACTORY_PACKS, // FactoryPack[]: id, name, description, shelf, count, sounds, chains
  FACTORY_PACK_SIZE, // 100
  FACTORY_SET_SIZE, // 500, what a set holds; its `count` says when it is fewer
  factoryPack,
  loadFactoryPacks, // () => Promise<readonly FactoryPreset[]>
} from '@kieranklaassen/kkfonie-studio/dsp'

const presets = await loadFactoryPacks()
const mine = presets.filter((preset) => preset.pack === FACTORY_PACKS[0].id)
```

`FACTORY_PACKS` comes with the bank and has each pack's name and description. The presets come behind a dynamic `import()`, which a bundler keeps out of the script a page starts with. `loadFactoryPacks()` fetches them once and gives the same list after that. A fetch that fails is tried again on the next call. A pack preset is an ordinary `FactoryPreset` with a `pack` field, and its id starts with its pack's id.

The 25 scene packs share a sound: a room, a way of working, a kind of tape. Each has at least two presets for each of the 34 instruments that were in the bank when the packs were written, plus [pack sounds](#pack-sounds) and [pack chains](#pack-chains). Newer instruments have their presets in the bank.

The other 100 packs are each about one thing in music: a chord and how it moves, a way of making a melody, a rhythm, or what hands do on an instrument. Each puts its presets on the few instruments that thing is for, with phrases of its own (`FactoryPreset.preview`). They have no sounds or chains.

The pack ids by shelf. `factoryPack(id)` gives a pack's name and description.

Scenes (`scenes`, 25): `concourse`, `soft-pedal`, `slow-brass`, `oxide`, `nature-film`, `lucid`, `static-cathedral`, `four-track`, `window-garden`, `rosewood`, `park-zither`, `sonoran`, `polar-signal`, `forest-pulse`, `far-north`, `orbit-steel`, `broadcast-hall`, `laptop-guitar`, `patch-cables`, `ashram`, `sequencer-1974`, `neon-rain`, `six-squared`, `reel-room`, `stairwell-choir`.

Harmony (`harmony`, 36): `colour-note`, `mirror-of-d`, `bells-held-open`, `reeds-never-stop`, `suspension-chains`, `hexatonic-poles`, `falling-fifths`, `one-note-many-names`, `falling-inner-line`, `one-note-twelve-floors`, `borrowed-light`, `rootless-over-pedal`, `harmonic-twins`, `keys-come-round`, `axis-twins`, `undecided-third`, `seconds-as-home`, `table-song-thirds`, `three-pedals`, `lament-grounds`, `dominant-ladders`, `cadence-cards`, `chord-shed`, `twenty-eight-slashes`, `dispersed-parts`, `slackened-strings`, `walk-up-amens`, `white-key-planing`, `stacked-fourths`, `slow-waltz-sevenths`, `one-line-choirs`, `over-a-played-bass`, `many-rooms-one-spine`, `one-voice-moves`, `bells-in-the-key`, `keys-held-silently`.

Melody (`melody`, 26): `unmeasured-preludes`, `ragas-on-white-keys`, `one-line-six-players`, `interlocking-pairs`, `paths-of-a-maqam`, `calls-across-valley`, `songs-in-bowl-tuning`, `bass-nobody-plays`, `missing-tonic`, `thrush-ladder`, `only-the-harmonics`, `any-two-fit`, `mensuration-canons`, `melody-of-holes`, `twelve-notes-two-modes`, `one-tune-three-drones`, `questions-and-answers`, `one-breath-each`, `same-fingers-twelfth-up`, `rounds-that-agree`, `long-arch-melodies`, `blue-thirds`, `lines-and-reflections`, `companions-by-rule`, `up-one-way-down-another`, `covered-and-open`.

Rhythm (`time`, 20): `handstroke-gap`, `scales-played-as-time`, `every-meter`, `forty-eight-pulses`, `prime-lengths`, `seven-orbits`, `comma-home`, `rhythm-without-attacks`, `rhythm-of-a-chord`, `slower-and-fuller`, `isorhythm-wheels`, `slow-phase-slip`, `four-against-five`, `passacaglia-layers`, `crooked-three`, `sapphic-hours`, `thumb-keeps-four`, `cradle-rockings`, `never-breathe-together`, `the-drone-that-barks`.

Hands (`hands`, 18): `first-words`, `only-the-tail`, `sixteen-harp-pedals`, `ninths-for-octaves`, `between-the-keys`, `buried-jar`, `thirteen-nodes`, `ornament-book`, `paired-bronze`, `only-the-attack`, `whispered-pairs`, `bands-of-one`, `from-nothing`, `open-string-quartet`, `left-hands`, `una-corda-family`, `ten-ways-to-bow`, `buzz-left-in`.

### Sets of one instrument (`instruments`)

A set is the presets of one instrument in ten directions, each a thing the instrument is played for. `FactoryPack.instrument` names the instrument, `FactoryPack.directions` lists the ten in order, and each preset says which one it is in (`FactoryPreset.direction`).

Twenty-five sets have 500 presets each. A set's id is its instrument's id with `-set`: `walking-voices-set`, `unsung-voice-set`, `returning-wave-set`, `climbing-gong-set`, `bronze-vowels-set`, `turned-time-set`, `night-drum-set`, `undervoice-set`, `dry-brush-set`, `closed-eyes-set`, `common-air-set`, `slow-accord-set`, `deep-roots-set`, `rose-window-set`, `clock-room-set`, `bent-blade-set`, `ridge-lines-set`, `chord-clock-set`, `setting-glass-set`, `standing-water-set`, `ringing-order-set`, `spun-wire-set`, `flame-organ-set`, `wire-lantern-set` and `singing-sand-set`.

The five bowed strings have 250 presets each: `string-section-set`, `solo-violin-set`, `solo-viola-set`, `solo-cello-set` and `double-bass-set`. They share the same ten ambient styles in the same order, 25 presets each, so a preset you like on one has the same name on the others: slow clouds, drones, tape and dust, rooms at night, far halls, frozen light, patient patterns, plucked water, weather and long lines. Most presets of the four solo strings set Human hand between 0.05 and 0.2, under its default of 0.3, so a slow line stays level from note to note ([bowed-strings.md](./bowed-strings.md)).

## Pack sounds

Each scene pack also holds a hundred sounds made from its own presets. A pack sound is a `FactorySound` with a `pack` field, so `renderFactorySound` and `transposeFactorySound` take it like a bank sound.

```ts
import {
  FACTORY_PACKS, // each pack says how many sounds it holds: `sounds`, 100 or 0
  loadFactoryPackSounds, // () => Promise<readonly FactorySound[]>
  renderFactorySound,
} from '@kieranklaassen/kkfonie-studio/dsp'

const sounds = await loadFactoryPackSounds()
const mine = sounds.filter((sound) => sound.pack === FACTORY_PACKS[0].id)
const audio = await renderFactorySound(mine[0])
```

`loadFactoryPackSounds()` fetches them once, behind a dynamic `import()`. A pack's sounds are numbered from a thousand times the pack's place: 1001 to 1100 for the first pack, 2001 to 2100 for the second. The bank's own numbers stay under a thousand. Render a pack sound when someone asks to hear it, not all of them at start-up. What is rendered for one is under 26 seconds.

## Pack chains

Each scene pack also holds a hundred effect chains of two to four effects, in the pack's sound, for any channel. A pack chain is a `FactoryChain` with a `pack` field, so `renderChainPreview` and `patchEffectOps` take it like a bank chain.

```ts
import {
  FACTORY_PACKS, // each pack says how many chains it holds: `chains`, 100 or 0
  loadFactoryPackChains, // () => Promise<readonly FactoryChain[]>
} from '@kieranklaassen/kkfonie-studio/dsp'

const chains = await loadFactoryPackChains()
const mine = chains.filter((chain) => chain.pack === FACTORY_PACKS[0].id)
```

`loadFactoryPackChains()` fetches them once, behind a dynamic `import()`. A pack chain's id starts with its pack's, it is in one of the bank's seven groups, and every effect in it is on one of that effect's own presets, with at most a time or a rate moved a little and the output trimmed. The chains were drawn by a program from words written for every effect preset, then read by hand. Their names never use the name of a person, a record or a maker.

## What the bank is held to

Tests render every preset, chain and sound and fail the build when one leaves its limits on level, length, loop, names and words. A sound that has shipped keeps its number, id, length and whether it loops. The rules, for the bank, the packs, the pack sounds and the pack chains, are in [factory-adding.md](./factory-adding.md#what-the-bank-is-held-to).

## Adding to the bank

The steps, the bench commands and how to write a preset, a chain, a sound, a pack or a set are in [factory-adding.md](./factory-adding.md).

### The layout of the build

A device loads its module from a path written next to `import.meta.url`, and the build rewrites those paths for the chunk each script lands in. What a lazily loaded pack imports must not reach a device descriptor, the registry or the renderer. `pnpm pack:check` checks both. The details are in [factory-adding.md](./factory-adding.md#the-layout-of-the-build).

## What the bench found in the devices

The six device faults found while the bank was written are fixed, and `src/dsp/__tests__/device-faults.test.ts` holds them. These device habits are left as they are and may bite you:

- `felt-piano` plays its pedal thump on load when a preset sets `sustain` to 1.
- `choir` with `ensemble` above 0 or any vibrato, and `organ` at high `celeste`, beat enough for `analyzeSound` to count notes on one held note.
- Stereo reverbs pull a single steady pure tone to one side (`spring-reverb` the most). `hall-reverb`, `bloom-reverb` or a narrow room keep it centred.
- `fet-limiter` lets a pick or strike through and pulls the ring down after it, so it is no clean make-up gain.
- `ether-reverb` grows with `decay` and can pass full scale fed hot. `spectral-blur` adds level and delays the dry signal 47 ms.
- `radio` interference and static, `vinyl` surface noise and `tape` hiss go on after the notes stop. A render of silence says nothing about them.
- `tape` is 8.7 ms late and `patina` 5.7 ms.
- `guitar` stops a note on key release whatever `sustain` says.
- `tanpura`: the key you play is not the string heard first (key G3 sounds D3).
- Some effect presets do not do what their names say. `hall-reverb` "Dark hall" measures brighter than "Bright hall", and `swell` "Backwards" plays nothing backwards.
