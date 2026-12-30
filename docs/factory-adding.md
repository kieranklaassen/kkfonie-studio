# Adding to the factory bank

This page is for adding presets, chains, sounds, packs and sets to the [factory bank](./factory.md). It has the steps, the bench that measures what you write, the rules the tests hold an entry to, and how the build keeps the packs apart.

```bash
FACTORY_REPORT=presets FACTORY_DEVICE=choir pnpm vitest run src/dsp/factory/__tests__/report.test.ts
cat tmp/factory-presets-choir.txt
# worn-tape-choir  peak -12.4 dB  lufs -21.7  loudest -24.7 dB  attack 0.15 s  tail -29.8 dB  centroid 818 Hz  width -5.4 dB  6.3% rt
```

- [Adding to the bank](#adding-to-the-bank)
- [The bench](#the-bench)
- [What the bank is held to](#what-the-bank-is-held-to)
- [Writing a sound](#writing-a-sound)
- [Packs](#packs)
- [Pack sounds](#pack-sounds)
- [Pack chains](#pack-chains)
- [The layout of the build](#the-layout-of-the-build)

## Adding to the bank

1. A preset goes in `src/dsp/factory/presets/<instrument>.ts`, a chain in `chains/<group>.ts`, a sound in its family's file under `sounds/` with the next free `number`. Add new entries after the ones that are there. A preset or chain that shipped keeps its id, its name and every value, because a host stores it by id and someone may have saved a piece on it. Numbers are never reused.
2. Run the [bench](#the-bench) for it and bring it inside the limits with the instrument's volume or an effect's mix. Run it with `FACTORY_WITH_PACKS=1` and as `stress` too. Then listen for what the figures miss: a single note through a stereo reverb can sit far to one side while the preview chord measures centred.
3. A new sound gets its row in `shipped-sounds.json`: `UPDATE_SHIPPED_SOUNDS=1 pnpm vitest run src/dsp/factory/__tests__/shipped-sounds.test.ts`.
4. A new preset or chain is measured for the search of `./headless`: `node scripts/measure-bank.mjs` ([what ships is measured](./contributing.md#conventions)).
5. `pnpm vitest run src/dsp/factory` must pass.

Words are part of the entry. A name says what the sound is in two or three plain words. A description says in one sentence what it sounds like and how it is made. No artist names, trademarks or praise.

## The bench

`report.test.ts` is skipped in a normal run. With `FACTORY_REPORT` set it writes one line per entry to `tmp/factory-<mode>-<filter or all>.txt`.

```bash
FACTORY_REPORT=presets FACTORY_DEVICE=choir pnpm vitest run src/dsp/factory/__tests__/report.test.ts
FACTORY_REPORT=chains  pnpm vitest run src/dsp/factory/__tests__/report.test.ts # first line is the dry input
FACTORY_REPORT=sounds  pnpm vitest run src/dsp/factory/__tests__/report.test.ts # with the kind the analysis gives
FACTORY_REPORT=devices pnpm vitest run src/dsp/factory/__tests__/report.test.ts # every device, parameter and preset
FACTORY_REPORT=keys    pnpm vitest run src/dsp/factory/__tests__/report.test.ts # every sound in all twelve keys
FACTORY_REPORT=generated FACTORY_SEEDS=40 pnpm vitest run src/dsp/factory/__tests__/report.test.ts # that many seeds of each kind
FACTORY_REPORT=chains  FACTORY_CATEGORY=tape pnpm vitest run src/dsp/factory/__tests__/report.test.ts # one group of chains
FACTORY_REPORT=stress  FACTORY_DEVICE=choir  pnpm vitest run src/dsp/factory/__tests__/report.test.ts # presets pushed
FACTORY_REPORT=stress  FACTORY_CATEGORY=tape pnpm vitest run src/dsp/factory/__tests__/report.test.ts # chains pushed
FACTORY_REPORT=variants pnpm vitest run src/dsp/factory/__tests__/report.test.ts # two seeds of every bank sound, every kind at 1
FACTORY_REPORT=ways FACTORY=thumb-dub pnpm vitest run src/dsp/factory/__tests__/report.test.ts # one sound, every way
```

| Variable             | What it does                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------- |
| `FACTORY`            | Only entries whose id contains this. For `generated`, a kind                                   |
| `FACTORY_DEVICE`     | Presets of one instrument                                                                      |
| `FACTORY_CATEGORY`   | One group of presets or chains                                                                 |
| `FACTORY_NUMBERS`    | A range of catalogue numbers, `135-140`, for `sounds`, `keys`, `variants` and `ways`           |
| `FACTORY_KEYS`       | For `keys`, only these semitones from the bank's key, `-5,6`                                   |
| `FACTORY_PACK`       | For `sounds`, `keys`, `variants` and `ways`, one pack's sounds. For `packs`, the pack          |
| `FACTORY_WITH_PACKS` | `1` compares a preset with the pack presets of its instrument as well                          |
| `FACTORY_SEEDS`      | How many seeds: of each kind for `generated` (default 8), per sound for `variants` (default 2) |
| `FACTORY_FROM`       | The first seed for `generated`                                                                 |
| `FACTORY_EVERY`      | Every nth sound, for `variants` and `ways`                                                     |
| `FACTORY_AMOUNT`     | For `variants`, the amount of every kind (default 1)                                           |
| `FACTORY_KIND`       | For `variants`, one kind: `chords`, `speed`, `pattern` or `touch`                              |
| `FACTORY_WAY`        | For `ways`, one way                                                                            |
| `FACTORY_SEED`       | For `ways`, the seed (default 1)                                                               |
| `FACTORY_FAR`        | For `ways`, `far` (default each way's own)                                                     |
| `FACTORY_WAV`        | A folder to write what was rendered to as WAV files                                            |

The columns: `peak` is the sample peak, `lufs` BS.1770 integrated loudness, `loudest` the RMS of the loudest 400 ms, `attack` the time to within 6 dB of the loudest 50 ms, `tail` the last half second against the loudest part, `centroid` where the energy sits, `width` side over mid (above 0 dB collapses in mono), and the last column the render cost.

A line ends, in capitals, with what wants a look. These are prompts, not rules.

| Flag                                    | Meaning                                                                                                                                                                                                                            |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PEAK`, `LOUD`, `QUIET`                 | Outside the level limits. For sounds, outside the band of its kind: drones −19 to −12 LUFS, pads −22 to −13, textures −25 to −15, one-shots and phrases −24 to −13, beats −36 to −13. A `kitLevel` sound is `QUIET` under −50 LUFS |
| `DC`                                    | A DC offset                                                                                                                                                                                                                        |
| `WIDE`                                  | Side over mid on a preset; side within 1.5 dB of mid on a sound                                                                                                                                                                    |
| `INVALID`                               | A device, preset or value that does not exist, or too many effects                                                                                                                                                                 |
| `LONG`, `NAME`                          | A name over 24 characters (in some key, for a sound) or a description over 140                                                                                                                                                     |
| `WORDS`                                 | A description that is not a sentence, or a name ending in a digit                                                                                                                                                                  |
| `TWICE`                                 | A name or id used before                                                                                                                                                                                                           |
| `SAME`                                  | Settings exactly those of another entry. For a variant or take, under 0.02 dB from the sound or an earlier take                                                                                                                    |
| `ALIKE`                                 | Under "nearest in sound", a pair under 1 dB apart (0.3 dB for chains)                                                                                                                                                              |
| `KIND`                                  | `analyzeSound` gives another kind                                                                                                                                                                                                  |
| `SLOW`                                  | Over 12 % of real time                                                                                                                                                                                                             |
| `SEAM`, `FOLD`                          | A loop that does not come round, or whose crossfade swells or dips by over 1.5 dB                                                                                                                                                  |
| `STEP-IN`, `CUT`, `LATE`                | A sound that ends starts on a step, stops on one, or starts late                                                                                                                                                                   |
| `OFFKEY`                                | A pitched sound with over a quarter of its power on the black keys                                                                                                                                                                 |
| `LEVEL`                                 | A variant or take over 2 LU from its sound                                                                                                                                                                                         |
| `GROWS`, `RINGS`, `HOT`, `NAN`, `NOISE` | From `stress`, below                                                                                                                                                                                                               |

`stress` asks what the level limits do not. A preset rings for half a minute (`GROWS` when the end is louder than the middle, `RINGS` when it is still within 20 dB of its loudest second), plays eight keys at full velocity (`HOT` over −1 dBFS) and one key at each end of the keyboard (`NAN`). A chain gets the dry phrase for half a minute, the phrase at −1 dBFS (`HOT` over full scale) and silence (`NOISE` over −60 dBFS by itself). A held drone rings because it is one.

The nearest-in-sound figure is `printDistance` in `render-support.ts`: the level over time, the spectrum and the width of two renders compared.

## What the bank is held to

`src/dsp/factory/__tests__/factory.test.ts` and the shards beside it render every entry with the committed modules and fail the build when one leaves these limits:

| Entry  | Rule                                                                                                                                                                                                                                          |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All    | Kebab-case id unique across presets and chains, a unique name of at most 24 characters, a one-sentence description of at most 140 characters, every device, preset and value valid                                                            |
| Bank   | At least twenty presets per instrument and twenty chains per group, two presets per category, every WASM effect used somewhere, no two presets and no two chains set exactly alike                                                            |
| Preset | Raw preview peak at or below −8 dBFS, loudest 400 ms between −30 and −22 dBFS, side no louder than mid, no DC offset, no two presets of one instrument within 1 dB in sound                                                                   |
| Chain  | On the dry phrase: peak at or below −5 dBFS, within 4 LU of the dry input, no DC offset, and it changes the sound                                                                                                                             |
| Sound  | 2 to 32 s, peak at −6 dBFS or at its kit's level, not near-silent, `analyzeSound` gives its `kind` or cannot be asked, a name of at most 24 characters in every key, a loop comes round on itself, a sound that ends starts and stops at rest |

Two presets (`muted-echo-pattern`, `muted-acoustic-echo`) and one chain (`night-shortwave`) shipped outside these limits and stay as they shipped.

A `kitLevel` sound is held to its kit's level instead of the peak: never more than 1 dB over −6 dBFS and no more than 20 dB under it. It may be as quiet as −50 LUFS, where every other sound must be over −40. `kit-level.test.ts` checks the balance of the kit itself.

`analyzeSound` cannot read a tempo from swung sixteenths, a roll in thirty-seconds or one crash in four bars. Such a sound is a beat by the bank's word when it is named in `BEATS_THE_ANALYSIS_LOSES`; add a sound there only after it has been measured.

How a sound starts, ends and wraps is held to the measure in `src/core/clips/seam.ts`: a loop `comesRound`, and a sound that ends neither `entersOnStep` nor `leavesOnStep`.

`shipped-sounds.test.ts` holds every number to the id, length and whether it loops that it first shipped with (`shipped-sounds.json`). A sound that is to be longer, shorter or looped is a new sound with a new number.

`time.test.ts` holds the sounds that keep time: whole bars at 120, the same strokes in every round, the same strokes on the same beats at 60, 90, 150 and 200, and at 96 as many beats long to the frame. `vary.test.ts` holds variants of every bank and pack sound to what a sound must keep. `ways.test.ts`, `ways-bank.test.ts` and `ways-render.test.ts` do the same for ways of playing. `generate.test.ts` holds generated sounds to the bank's rules in every key and mode.

## Writing a sound

The sounds are in `src/dsp/factory/sounds/`, one file per family, put together in order in `index.ts`:

| File                   | Numbers    | What                                                                                   |
| ---------------------- | ---------- | -------------------------------------------------------------------------------------- |
| `first.ts`             | 101 to 134 | The first thirty-four, of every kind                                                   |
| `drones-held.ts`       | 135 to 140 | Held notes on the acoustic and modelled instruments                                    |
| `drones-synth.ts`      | 141 to 146 | Synthesizer drones                                                                     |
| `pads-synth.ts`        | 147 to 153 | Synthesizer chords that move                                                           |
| `pads-acoustic.ts`     | 154 to 160 | Strings, brass, voices, reeds and flutes in chords                                     |
| `textures.ts`          | 161 to 170 | Weather, water, night, rooms and machines: no pitch                                    |
| `oneshots.ts`          | 171 to 184 | One note or one chord, struck or plucked, that rings out                               |
| `phrases.ts`           | 185 to 194 | Short phrases on one instrument, most of which come round                              |
| `made.ts`              | 195 to 200 | Sounds made from another sound of the bank, through a sample device                    |
| `bass-notes.ts`        | 201 to 232 | Single bass notes on the five bass instruments, and held bass tones that loop          |
| `bass-lines-synth.ts`  | 233 to 252 | Bass lines that come round on the sub, FM, acid and ladder basses                      |
| `bass-lines-played.ts` | 253 to 268 | Bass lines that come round on the string bass: fingers, a pick, a fretless, an upright |
| `beats-drums.ts`       | 301 to 332 | Loops on the Drum Kit that keep time                                                   |
| `beats-glitch.ts`      | 341 to 360 | Loops on the Glitch Kit that keep time: clicks, cuts, static and pips on a grid        |
| `beats-pulses.ts`      | 371 to 394 | Pitched loops that keep time: a pulse, a figure, a chord through an echo               |
| `club-grooves.ts`      | 401 to 412 | Whole grooves on the Club Kit                                                          |
| `club-layers.ts`       | 413 to 436 | One part of a groove alone on the Club Kit, to stack                                   |
| `club-fills.ts`        | 437 to 442 | Fills on the Club Kit that end on a bar line                                           |
| `club-hits.ts`         | 451 to 465 | One drum of the Club Kit struck once                                                   |
| `house-lifts.ts`       | 471 to 482 | Risers and sweeps that end on a bar line, and impacts for the beat after a build       |
| `house-riffs.ts`       | 491 to 502 | Chord riffs and bass lines for under them, four bars that come round                   |

`sounds/recipe.ts` has what a recipe is written with:

- `looped(seconds, skip, crossfade, notes)`: notes held from the start, the first `skip` seconds thrown away, the end folded over the start. For anything held.
- `played(seconds, strokes, fadeOut?)`: notes struck at their times, rendered once and left to ring. For a sound that ends.
- `cycled(seconds, strokes, { passes, crossfadeSec })`: the same strokes played round, the first `passes` rounds thrown away, the next kept and folded linearly into the one after. For a phrase or a plucked chord that loops. No stroke may start in the last crossfade of the round. `passes: 1` renders three rounds for one kept. The handpan needs `passes: 2`.
- `weather(...)`, `bells(...)`: the atmosphere device and the bell instruments as the first thirty-four set them.

`sounds/rhythm.ts` is for sounds that keep time:

- `row(key, 'X...x...', { per, hold, swing, lateSec })` lays one voice out in steps: `X` loud, `x`, `o`, `-` soft, `.` a rest. Sixteen steps to the bar unless `per` says otherwise (`per: 12` is triplets). A row shorter than the loop repeats and must fill it exactly.
- `bars(count, rows, { passes, crossfadeSec })` makes the rows a loop of that many bars and sets `bpm`.
- `inTime(seconds, strokes)` does the same for strokes (`[atSec, durSec, note, gain]`), as a bass line is written.
- `barsOnce(count, rows, fadeOutSec?)` and `inTimeOnce(seconds, strokes, fadeOutSec?)` are for a sound that keeps time and ends.
- `barsFramed` and `inTimeFramed` are `bars` and `inTime` with `wholeFramePasses`, so a stroke is the same number of frames into every pass at any tempo.
- `KIT`, `CLUB` and `FAULT` name the keys of the three kits.

Rules for a sound:

- Stay on the white keys in everything that sounds, not only in the notes: the partials of a bell, the strings of a tanpura, a chord mode, a shimmer. A major third over D, E, A or B is a black key, so is a minor third over C, F or G and a fifth over B.
- Put every note the name or description mentions in braces (`'Low drone {D}'`), so the name follows the key.
- Tune a held tone that loops to a whole number of cycles per loop (`tuning: 'whole-cycles'`) and turn it a quarter cycle (`quarterTurn(seconds)` from `parts.ts`). Otherwise the equal-power fold swells or dips by up to 3 dB.
- Movement in a loop (an LFO, a chorus, a tremolo, a repeating pluck) needs a whole number of cycles in the loop.
- Make it as long as it needs to be not to be heard repeating: eight seconds for most, sixteen for slow movement. Everything skipped, and every pass of `cycled` but one, is rendered and thrown away in the listener's browser.
- A sound on a kit is marked `kit` by `sound()`. A sound can name controls of its own instrument that follow the tempo (`timedParams`). Each must be a control the instrument has.

Device habits to write around are listed under [What the bench found in the devices](./factory.md#what-the-bench-found-in-the-devices).

## Packs

### What a pack is held to

`src/dsp/factory/packs/__tests__/<pack id>.pack.test.ts` renders the presets of its pack, and `packs.test.ts` reads across them:

| Entry  | Rule                                                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pack   | Exactly 100 presets (a set: exactly its own count), a kebab-case id, a name of at most 24 characters, a one-sentence description                  |
| Scenes | At least two presets for each instrument (`AFTER_THE_PACKS` left out)                                                                             |
| Others | At least 3 instruments and at most 65 presets on one, at least 4 phrases of its own with at least 50 presets heard on one                         |
| Preset | The bank's rules, and tighter levels: raw preview peak at or below −8 dBFS, loudest 400 ms between −30 and −22 dBFS, no DC offset, 1 to 4 effects |
| Words  | A name of 3 to 24 characters that does not end in a digit, a description of at most 140 characters, an id that starts with its pack's             |
| Across | No id twice among bank, chains and packs; no name twice among bank and packs; no two presets with the same devices set to the same values         |

A pack's own test renders one preset in five. `FACTORY_PACKS=all` renders them all. Two presets of one instrument are alike when their prints are under `FOCUSED_LIMITS.nearestDb` (1.35 dB) apart; only the bench measures this.

`AFTER_THE_PACKS` in `packs/__tests__/support.ts` lists the instruments that came after the scene packs shipped. They are not asked of the scenes, because a pack is exactly a hundred presets and a shipped preset stays as it is.

### Writing a pack

1. Add its `{ id, name, description }` to `FACTORY_PACKS` in `packs/index.ts`, its presets as `packs/<pack id>.ts` (exporting `PRESETS`, a `readonly FactoryPreset[]`), an import and a line in `packs/all.ts`, and a `<pack id>.pack.test.ts` beside the others.
2. Measure it as you write:

   ```bash
   FACTORY_REPORT=packs FACTORY_PACK=<pack id> pnpm vitest run src/dsp/factory/__tests__/report.test.ts
   cat tmp/factory-packs-<pack id>.txt
   ```

   One line per preset, flagged as for the bank, and at the foot what the pack still lacks: an instrument short of two, a name twice, two presets set alike.

3. `pnpm vitest run src/dsp/factory/packs` must pass.

A pack about one thing (any shelf but scenes) has its line in `packs/focused.ts` with its shelf, its import in `packs/shelves/<shelf>.ts`, and a test of `describeFocusedPack('<pack id>', PRESETS)`. Its bench says what its words, patches and levels break, and which presets are alike to which of the pack, the library and every other pack that has been at the bench:

```bash
PACK_BENCH=library PACK_SHARD=1/1 pnpm vitest run src/dsp/factory/packs/__tests__/bench.test.ts # once
PACK_BENCH=<pack id> pnpm vitest run src/dsp/factory/packs/__tests__/bench.test.ts
cat tmp/bench/<pack id>.txt
```

Names, descriptions and ids hold no artist, record, track, label or maker's name. They say a sound, a place, the weather or an hour. Write each preset as a designed sound, starting from the instrument and not only from its effects. A description says only what its chain and its measurements bear out.

### Writing a set

A set is written as a table, not a list of objects: `sets/<instrument>.ts`, read by `sets/set.ts`. It has its chains and phrases once and a row for each preset with what it changes. What a row says is at the top of `set.ts`. Add its entry in `packs/sets.ts`, its line in `packs/shelves/instruments.ts`, and a `<instrument>.set.test.ts` beside the others. The five bowed strings share one list of chains (`sets/strings.ts`).

`SET_LIMITS` in `sets/__tests__/support.ts` holds it: ten directions of as many rows each, at least forty chains and ten phrases of its own, no chain on more than 25 presets and no effect on more than 150, each of the instrument's own knobs set by one preset in twenty or more, every preset inside a pack's levels, and no two nearer than 1 dB on the shared phrase. The bench alone measures the last; the test renders one preset in 25 unless `FACTORY_PACKS=all` is set.

```bash
SET_BENCH=<instrument> pnpm vitest run src/dsp/factory/sets/__tests__/bench.test.ts
cat tmp/bench/<instrument>.txt
```

`SET_SHARD=1/4` to `4/4`, run at once, render a share each, and a run without it afterwards reads what they left. The bench keeps what it measured and measures again when a preset or the instrument's build changes. `SET_AUDIO=<folder>` keeps every preview it renders.

The volumes of the four solo string sets were set with their low Human hand. A change to how a long bow is drawn moves some of them by several dB, so run the bench on the four again after one.

## Pack sounds

### What a pack sound is held to

`src/dsp/factory/sound-packs/__tests__/<pack id>.sounds.test.ts` reads every recipe of its pack and renders every fifth sound. `FACTORY_SOUND_PACKS=all pnpm vitest run src/dsp/factory/sound-packs` renders them all; do that before a pack ships. `sound-packs.test.ts` reads across the packs.

| Entry  | Rule                                                                                                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pack   | A hundred sounds or none, numbered in order from the pack's own thousand, at least ten of each kind (drone, pad, texture, one-shot, melodic), at most 1,000 seconds in all                        |
| Recipe | Every note a white key; 2 to 16 seconds long, at most 26 rendered; the first note its name gives is one it plays; a valid patch of WASM devices with at most five effects; an id under its pack's |
| Words  | A name of at most 24 characters in every key with its notes in braces, a one-sentence description of at most 140 characters                                                                       |
| Render | The bank's rules for a sound, and loudness inside its kind's band, no DC offset                                                                                                                   |
| Across | No id, number or name twice among the bank's sounds and every pack's; no id shared with a preset or chain; no recipe written twice                                                                |
| Kept   | A sound that has shipped keeps its number, id, length and loop (`__tests__/shipped/<pack id>.json`, added to with `UPDATE_SHIPPED_SOUNDS=1`)                                                      |

### Writing a pack's sounds

`sound-packs/<pack id>.ts` hands its recipes to `packSounds` with the pack's presets:

```ts
import { PRESETS } from '../packs/concourse'
import { type FactorySound } from '../types'
import { cycled, looped, packSounds, played } from './recipe'

export const SOUNDS: readonly FactorySound[] = packSounds('concourse', 1000, PRESETS, [
  {
    n: 1, // its place in the pack: the sound is number 1001
    id: 'boarding-chime-a', // the sound's id is concourse-boarding-chime-a
    name: 'Boarding chime {A}',
    kind: 'oneshot',
    description: 'One struck {A} on the boarding chime, left to ring out in the hall.',
    preset: 'concourse-boarding-chime', // one of the pack's presets
    ...played(8, [[0, 1.2, 69]], 1.5),
  },
])
```

`set` changes settings of the preset's instrument for this sound. `effects` replaces the preset's effects, and `then` adds effects after them (a `quarterTurn` for a loop of steady tones). `instrument` writes out an instrument no preset of the pack plays: weather, for most packs. `source` names a sound of the bank for a sample instrument to play. Everything under [Writing a sound](#writing-a-sound) applies.

```bash
FACTORY_REPORT=sounds FACTORY_PACK=<pack id> pnpm vitest run src/dsp/factory/__tests__/report.test.ts
cat tmp/factory-sounds-<pack id>.txt
FACTORY_REPORT=keys FACTORY_KEYS=-5,6 FACTORY_PACK=<pack id> pnpm vitest run src/dsp/factory/__tests__/report.test.ts
```

The bench prints the bank's line for each sound, then what the pack lacks as a whole, what each recipe breaks before it is rendered, and the sounds nearest each other. `black` is the share of a sound's power on the black keys: a few per cent for a sound in tune with the bank, about two fifths for rain. When the pack is whole, add its id to `WITH_SOUNDS` in `packs/index.ts` and its rows with `UPDATE_SHIPPED_SOUNDS=1`.

## Pack chains

The pack chains are drawn by a bench in `src/dsp/factory/chain-packs/bench/`, which is not part of the library:

- The lexicon (`bench/lexicon/<device id>.ts`) says of every preset of every effect what it is in a few words, what a chain led by it can be called, which place in a chain it can take (a room, a hall, an echo, a loop, wear, hiss, drive, motion) and how it sounds (dark, long, worn, wide, faint, heavy, and `whole` for presets fit for a finished mix). `bench/lexicon.test.ts` holds it to the devices: a preset added to an effect needs its words before the tests pass. `LEXICON_COMPLETE=1` lists what is missing. An effect with no lexicon file is in no pack chain.
- The recipes (`bench/recipes.ts`) say what follows what, the same for every pack. A master chain is an equaliser, a compressor, a widener or a trace of tape before a limiter, each `whole`, and no reverb.
- A palette (`bench/palettes/<pack id>.ts`) makes a pack itself: how its hundred spread over the groups, the traits and effects it leans to or avoids, its own recipes, and the words its chains are named with. The lexicon's nouns a pack's names never use go under `avoid`.
- The builder (`bench/build.test.ts`) draws a recipe, fills each place with a preset by the palette's weights, moves times and rates by up to an eighth, and measures the chain on three dry sounds (a sparse electric piano, a held chord, struck bells) and on the piano at full level for half a minute. It refuses a job put in twice, a hint that cannot be heard, and an effect that undoes an earlier one. It trims the output to a pack's level and keeps a chain only inside the limits below and at least 1 dB from every chain kept before it. A master chain only has to be 0.3 dB from the master chains of its own pack.

A chain is named with one of its pack's words and what its leading effect is ("Harbour plate", "Loop under snow"). A master chain is named for what it gives a mix ("Stopover finish"). A name and its plural are one name, so are a name and its words turned round. The description is each effect as the lexicon says it, in order. The naming rule of the packs holds: a palette's words say a place, a material, the weather or an hour.

| The bench refuses | When                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `SILENT`, `NAN`   | Nothing comes out on one of the three sounds, or a sample is not a number                               |
| `PEAK`            | Over −5 dBFS on the piano (which peaks at −10.6 dry), −3 on the chord or the bells                      |
| `LOUD`, `QUIET`   | More than 3.5 LU from the dry piano, 7 from the chord or the bells                                      |
| `DC`              | A mean of 0.01 or more                                                                                  |
| `SAME`            | Within 1 dB of all three dry sounds (0.3 for a master chain)                                            |
| `TWIN`            | Within 1 dB, on the three sounds together, of a chain already kept (a master chain: 0.3, its own pack)  |
| `GROWS`           | Half a minute on, the piano at −1 dBFS, the last five seconds are over 1 dB above seconds 12 to 17      |
| `HOT`             | The same run peaks over +3 dBFS                                                                         |
| `NOISE`           | The same run still puts out over −30 dBFS nineteen seconds after the playing stopped, and holds nothing |

```bash
# Once, and again when an effect's presets change: every preset alone (about 25 minutes; CHAIN_BENCH_SHARD=0/4 splits it, CHAIN_BENCH_DEVICE=<id> does one effect)
CHAIN_BENCH=probe pnpm vitest run src/dsp/factory/chain-packs/bench/probe.test.ts
# Once: the bank's own chains as the bench hears them
CHAIN_BENCH=bank pnpm vitest run src/dsp/factory/chain-packs/bench/build.test.ts
# A palette's words, nothing measured (five seconds): tmp/chain-bench/sample-<pack id>.txt
CHAIN_BENCH=build CHAIN_BENCH_PACK=<pack id> CHAIN_BENCH_DRY=1 pnpm vitest run src/dsp/factory/chain-packs/bench/build.test.ts
# The pack, measured (about five minutes): tmp/chain-bench/<pack id>.txt and chain-packs/<pack id>.ts
CHAIN_BENCH=build CHAIN_BENCH_PACK=<pack id> pnpm vitest run src/dsp/factory/chain-packs/bench/build.test.ts
# After packs were drawn side by side, or after the lexicon, a recipe or a palette changed
CHAIN_BENCH=settle pnpm vitest run src/dsp/factory/chain-packs/bench/build.test.ts
```

`settle` goes through the packs in order and takes out of each what an earlier pack already has (a name, an id, the same effects on the same presets, a twin), what no longer fits its recipe or the builder's rules, what its palette's words no longer name, and what a reader struck in `tmp/chain-bench/struck.json` (`{ "<pack id>": ["<chain name>"] }`). It rewrites every remaining description in the lexicon's current words. Build each pack again afterwards to fill what was taken out. Read each pack's report before it ships: a reader is the only check on a name that says something its chain is not.

The bench keeps what it drew under `tmp/chain-bench/` and draws only what a pack still lacks. `CHAIN_BENCH_FRESH=1` starts over. A pack that has shipped is not drawn again (see Kept below).

### What a pack chain is held to

`src/dsp/factory/chain-packs/__tests__/<pack id>.chains.test.ts` reads every chain of its pack and renders every tenth on the bank's dry phrase. `FACTORY_CHAIN_PACKS=all pnpm vitest run src/dsp/factory/chain-packs` renders them all; do that before a pack ships. `chain-packs.test.ts` reads across the packs.

| Entry  | Rule                                                                                                                                                     |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pack   | A hundred chains or none, at least five in each of the seven groups                                                                                      |
| Chain  | Two to four effects, each on a preset, no effect twice; a valid patch of WASM devices; an id under its pack's                                            |
| Words  | A name of 3 to 20 characters that does not end in a digit, a one-sentence description of at most 140 characters                                          |
| Render | The bank's rules for a chain: peak at or below −5 dBFS on the dry phrase, within 4 LU of it, no DC offset, and a sound that is not the dry phrase        |
| Across | No id shared with anything in the bank or the packs; no name twice among all chains; no two chains on the same effects and presets, or set exactly alike |
| Kept   | A chain that has shipped keeps its id, its name and every value (`__tests__/shipped/<pack id>.json`, added to with `UPDATE_SHIPPED_CHAINS=1`)            |

## The layout of the build

A device finds its module beside the script it is in: `new URL('../wasm/plate-reverb.wasm', import.meta.url)`. That path is right from `dist/dsp/index.js` only, and the build moves code that two entries share into chunks at the top of `dist/`. So the build rewrites each of these paths for the script it landed in (`placeAddresses` in `scripts/build.mjs`). It finds a path by its shape: a string that starts with `./` or `../`, goes on with `wasm/`, `worklets/` or `node/`, and has `import.meta.url` behind it. Write a new one that way, not from a variable, which neither the build nor a bundler can follow.

The packs' modules import only leaves. Their presets are data, and their sounds use the bank's own helpers (`looped`, `hall`, `transposeWords`) from `factory/words.ts`, `note-frequency.ts`, `factory/parts.ts` and `factory/sounds/recipe.ts`. Put a helper a pack sound needs in one of those, not in a module that imports the registry or the renderer. That keeps what is behind the packs' dynamic `import()` apart from the code every page loads.

`pnpm pack:check` holds the build to this. Every path a built script resolves against itself must land on a file of the tarball, and a device loads its module from a copy of the tarball installed in an empty folder. The `kkfonie-studio` program makes a short piece from the same copy.
