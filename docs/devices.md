# Devices

Kkfonie Studio has 227 devices: 102 instruments and 125 effects. Every one
has typed parameters, presets and a panel, and sits on a track, a bus, the
master or in a rack. This page tells you how to pick one, create it, load its
presets, what it costs, and what each device does that you would not guess
from its knobs.

The list of the spec devices with their parameters and presets is
[devices-generated.md](./devices-generated.md). How the device contract, the
registry, racks and latency compensation work is in
[concepts/devices.md](./concepts/devices.md).

## Pick and create a device

The registry knows every device by id. Register the WASM devices once, then
list them by category and create one by id:

```ts
import { createEngine, devices } from '@kieranklaassen/kkfonie-studio'
import { registerStockWasmDevices } from '@kieranklaassen/kkfonie-studio/dsp'

registerStockWasmDevices()

devices.list({ category: 'reverb' }).map((d) => d.id) // ['convolver-reverb', 'plate-reverb', …]

const engine = createEngine({ context: new AudioContext() })
const piano = await devices.create('felt-piano', engine.context, { preset: 'Intimate' })
const keys = engine.addInstrumentTrack('keys', { device: piano })
keys.strip.addInsert(await devices.create('tape-echo', engine.context, { params: { mix: 0.2 } }))

keys.noteOn(60, 261.63)
```

`devices.create(id, context, { preset, params })` takes a preset by name and
`params` on top of it; anything left out stays at its default. Each device
also has its own factory in `./dsp` (`createFeltPiano`, `createPlateReverb`,
…) that does the same without the registry.

The categories are `instrument`, `reverb`, `delay`, `texture`, `pitch`,
`modulation`, `eq`, `dynamics`, `repair`, `drive`, `spatial`, `utility`,
`plugin` and `other` (`DEVICE_CATEGORIES` has their labels).
`devices.list({ kind: 'wasm' })` filters by kind instead.

A descriptor with `experimental: true` is shipped but over the CPU budget
below. Hosts may label or hide it. Today that is `felt-piano`, `ember`,
`bowed-string`, `prepared-piano`, `solo-cello`, `solo-viola`, `solo-violin`
and `double-bass`.

### Devices not in the generated list

The generated list holds the spec devices. These are written by hand:

| Device id           | Kind    | Category   | Params                                                                                                                                                             | Source                                                                     |
| ------------------- | ------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `filter`            | node    | eq         | type, frequency, q, gain                                                                                                                                           | Web Audio                                                                  |
| `eq3`               | node    | eq         | lowGain, lowFreq, midGain, midFreq, midQ, highGain, highFreq                                                                                                       | Web Audio                                                                  |
| `parametric-eq`     | node    | eq         | lowCut, band1..4 Freq, Gain and Q, highCut                                                                                                                         | Web Audio                                                                  |
| `compressor`        | node    | dynamics   | threshold, knee, ratio, attack, release, makeupDb                                                                                                                  | Web Audio                                                                  |
| `delay`             | node    | delay      | timeSec, feedback, damping, mix                                                                                                                                    | Web Audio                                                                  |
| `convolver-reverb`  | node    | reverb     | wet                                                                                                                                                                | Web Audio, a generated hall impulse                                        |
| `utility`           | node    | utility    | gainDb, pan, width, polarity                                                                                                                                       | Web Audio                                                                  |
| `rack`              | rack    | utility    | macro1..8, mix                                                                                                                                                     | parallel chains of other devices                                           |
| `ducker`            | worklet | dynamics   | depth, attackMs, holdMs, releaseMs, gainScale, timeConstant                                                                                                        | TypeScript worklet                                                         |
| `gate`              | worklet | dynamics   | threshold, range, attackMs, holdMs, releaseMs, hysteresis                                                                                                          | TypeScript worklet                                                         |
| `de-hum` … `de-ess` | worklet | repair     | see [Voice cleanup](#voice-cleanup-de-hum-de-click-de-plosive-de-noise-de-reverb-de-ess)                                                                           | TypeScript worklets                                                        |
| `plate-reverb`      | wasm    | reverb     | mix, decay, damping, predelayMs                                                                                                                                    | ambient-live's plate (Dattorro 1997)                                       |
| `fdn-reverb`        | wasm    | reverb     | mix, decay, damping, predelayMs, size, breathRate, breathDepth                                                                                                     | kkfonie Tides (8-line FDN, breathing gate)                                 |
| `stereo-widener`    | wasm    | spatial    | width                                                                                                                                                              | kkfonie StereoWidener                                                      |
| `hall-reverb`       | wasm    | reverb     | preDelay, crossover, lowDecay, midDecay, damping, mix                                                                                                              | Faust `re.zita_rev1_stereo` ([faust-devices.md](./faust-devices.md))       |
| `fet-limiter`       | wasm    | dynamics   | inputGain, outputGain                                                                                                                                              | Faust `co.limiter_1176_R4_stereo` ([faust-devices.md](./faust-devices.md)) |
| `spectral-drifter`  | wasm    | other      | mix, bloom, direction, season, seed, interval, decay, ageMode, age                                                                                                 | kkfonie Bloom `SpectralDrifter`                                            |
| `ether-reverb`      | wasm    | reverb     | mix, decay, damping, predelayMs, size, freeze                                                                                                                      | kkfonie Ether (Freeverb as JUCE's `Reverb`, pre-delay, decay law, freeze)  |
| `felt-piano`        | wasm    | instrument | felt, hardness, detune, stiffness, thump, action, pedalNoise, grit, resonance, damper, reverbMix, reverbSize, width, outputDb, sustain, sostenuto, soft, polyphony | kkfonie Felt (modal felt piano)                                            |

The true-peak limiter (`createTruePeakLimiter`, params ceilingDb, releaseMs,
inputGainDb) is the master stage and is not in the registry.

Where a source says "kkfonie", the DSP is a port from Kieran Klaassen's
private repository of plug-ins. Among the spec devices `auto-filter`,
`chorus`, `flanger`, `phaser`, `saturator` and `ember` come from its Tatami,
`bloom-reverb` from Bloom, and `lattice`, `sympathetic` and `thesis` from the
plug-ins of those names. The manifest's `origin` block of each port records
the commit, the file hashes and every change from the source.

## Presets

A preset sets only the parameters it names. Loaded by name, it puts every
other parameter back to its default, so the result does not depend on what
was loaded before.

```ts
import { applyPreset, parsePreset, serializePreset } from '@kieranklaassen/kkfonie-studio'

devices.presets('plate-reverb').map((p) => p.name) // ['Medium plate', 'Small plate', …]
const plate = await devices.create('plate-reverb', engine.context, { preset: 'Small plate' })
const mine = devices.capturePreset(plate, 'Tonight') // { name, deviceId, deviceVersion, params }
localStorage.setItem('plate', serializePreset(mine))
applyPreset(plate, parsePreset(localStorage.getItem('plate')!))
```

A shipped name always loads the same sound, because a saved score names its
presets. When a preset is retuned, the new sound gets a new name and the old
name moves to the descriptor's `retiredPresets`; when one is renamed, the old
name goes into `formerPresets`. `resolvePreset` and `hasPreset` find both, and
no list shows them.

A renamed device keeps its old id in `formerIds`, and the registry finds it
under either (`has`, `get`, `describe`, `create`, `presets`); `resolveId`
gives today's id. `dattorro` is now `plate-reverb`, `zita-rev1` is
`hall-reverb` and `limiter-1176` is `fet-limiter`.
`withCurrentDeviceIds(score, devices)` moves a saved score to today's ids.

### Effect presets

Every effect has sixteen presets or more (Band Pulse, Buzzing Bridge, Silent
Keys and Winding Down have twenty-four). The nine with fewer say why in
`FEWER_PRESETS` (`src/dsp/__tests__/effect-preset-support.ts`).

`src/dsp/__tests__/effect-presets*.test.ts` renders each preset on a dry
electric piano phrase, and on that phrase under loud bright saws, and passes
it when it

- puts out numbers, peaks under -1 dBFS on the piano and leaves no offset;
- sits between 12 LU under and 6 LU over the dry phrase;
- sounds different from the dry phrase, unless it is the effect's default;
- sounds different from every other preset of the effect.

"Sounds different" is a distance between the two renders as grids of level
(eighteen bands by 43 ms frames): 1 is about the least a listener notices,
and the bar. `QUIET_PRESETS` lets off the presets a mixer channel starts on
and the limiter's presets from the last two rules.

To print what each preset measured:

```sh
EFFECT_PRESETS=tape-echo,chorus pnpm vitest run src/dsp/__tests__/effect-presets.test.ts
```

What to know when you use them:

- Presets with "alone" or "only" in the name are fully wet, for a send.
- `swell`, `flanger`, `phaser`, `tremolo`, `radio` and `vinyl` have no output
  control, so some of their presets sit 3 to 6 LU under the dry sound.
- No preset loads with Freeze or Hold on (`expanse`, `grain-cloud`,
  `spectral-blur`, `sustainer`): the wet side would start silent.

### Instrument presets

Every instrument has sixteen presets or more.
`src/dsp/__tests__/instrument-presets.test.ts` plays each one alone on its
bank's audition phrase and passes it when it

- puts out numbers, is heard (its loudest 400 ms over -50 dBFS), peaks under
  -3 dBFS and leaves no offset;
- has its loudest 400 ms within 6 dB of the middle preset of its instrument,
  so stepping through the list does not send you to the fader;
- is 1 dB or more from every other preset on the sound print
  (`soundPrint`, `printDistance`);
- has a name of 20 characters at most.

The limits are `INSTRUMENT_PRESET_LIMITS` in `instrument-preset-support.ts`.
`AS_SHIPPED` lists the presets that shipped before the limits and stay as
they are. To print one instrument's figures:

```sh
INSTRUMENT_REPORT=1 INSTRUMENT_PRESETS=harp pnpm vitest run src/dsp/__tests__/instrument-presets.test.ts
```

A patch is an instrument with its effects, or an effect chain. The factory
bank of patches is in [factory.md](./factory.md).

## CPU budget

The budget is 5 % of one core for a device at 48 kHz in 128-frame blocks,
measured on the committed `.wasm` in Node on a cloud Xeon core. A device over
it at its stated worst case is `experimental: true` until it is measured on
an iPhone. A current iPhone's core is faster than that machine.

Most devices cost under 2 % at their defaults (eight notes held for an
instrument). Every one not listed here stays under 3 % at its defaults, and a
few reach about 4 % at their heaviest settings:

| Device           | wasm cost                               | Note                                                                                                                                                               |
| ---------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `felt-piano`     | 8.2 % (six-note chord under the pedal)  | experimental; 19 % with 32 voices restruck; `polyphony` is the CPU knob. Both figures predate its vector build, which made its resonators about three times faster |
| `ember`          | 2.8 %, 8.7 % on "Super Saw"             | experimental; unison voices multiply the cost                                                                                                                      |
| `prepared-piano` | 1.1 % held, 6.2 % struck hard and often | experimental; the cost follows the playing                                                                                                                         |
| `double-bass`    | 6.5 %                                   | experimental                                                                                                                                                       |
| `solo-cello`     | 6.0 %                                   | experimental                                                                                                                                                       |
| `solo-violin`    | 5.7 %                                   | experimental                                                                                                                                                       |
| `solo-viola`     | 5.7 %                                   | experimental                                                                                                                                                       |
| `bowed-string`   | 4.1 %, about 6.2 % with twelve notes    | experimental; Detune at 0 brings twelve notes to 3.4 %                                                                                                             |
| `string-section` | 4.6 %                                   |                                                                                                                                                                    |
| `ensemble-poly`  | 3.6 %                                   |                                                                                                                                                                    |
| `spun-wire`      | 3.3 %                                   |                                                                                                                                                                    |
| `flame-organ`    | 3.3 %                                   |                                                                                                                                                                    |
| `bloom-reverb`   | 3.1 %                                   |                                                                                                                                                                    |
| `fingertip`      | 3.0 %                                   |                                                                                                                                                                    |

In a real audio thread a device costs about twice its figure here, because
the cache is cold each time. Spectral devices do their work a frame at a time,
so their busiest block is several times their average: `stretch`,
`scale-filter`, `sift` and `warp` reach 5 to 13 % in that block at 48 kHz.
Costs roughly double at 96 kHz.

`engine.stats.snapshot()` gives the running figure (`averageLoad`,
`peakLoad`, `supported`) and `devices`, each kind of worklet device with its
load and memory. The engine's own measure needs a cross-origin isolated page;
it covers the engine's worklet processors and not the browser's own nodes.

Devices built with the vector instructions (`"vector": true` in their
manifest, and `fdn-reverb`, `spectral-drifter`, `felt-piano`) need WASM SIMD:
a browser without it (Safari before 16.4) cannot load them.

## Latency and memory

Devices that delay their output report it, and
[delay compensation](./concepts/devices.md#latency-and-delay-compensation)
reads it. For the spec devices the count of samples is the same at every
sample rate:

| Latency (samples) | Devices                                                                                             |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| 16                | `ember`                                                                                             |
| 31                | `auto-filter`, `broadcast-desk`, `club-mixer`, `glue-desk`, `iron-desk`, `punch-desk`, `valve-desk` |
| 39                | `analog-drive`, `re-amp`, `saturator`                                                               |
| 77                | `ambient-limiter`, and the true-peak limiter at 48 kHz                                              |
| 78                | `channel-strip`                                                                                     |
| 129               | `vintage-digital`                                                                                   |
| 191               | `cassette-desk`                                                                                     |
| 271               | `patina`                                                                                            |
| 288               | `lift`                                                                                              |
| 415               | `tape`                                                                                              |
| 960               | `late-vibrato`, `swell`                                                                             |
| 2,304 (48 ms)     | `glimmer`, `imprint`, `prism`, `reveal`, `size`, `spectral-blur`                                    |
| 4,096             | `low-bitrate`                                                                                       |
| 4,352             | `sift`                                                                                              |
| 4,608 (96 ms)     | `common-tones`, `stops`, `warp`                                                                     |
| 9,216 (192 ms)    | `scale-filter`                                                                                      |

From 2,304 samples (48 ms) up you hear the delay when you play through the
device live. Every other spec device reports none.

Each WASM device has fixed memory, 4 MB unless it needs more for delay lines
or samples: `wavetable` 5 MB, `expanse`, `pitch-shifter` and `shaped-reverb`
6, `common-tones`, `constellation`, `half-speed`, `melt`, `string-section`,
`two-echoes` and `vinyl` 8, `falling`, `glitch`, `grain-cloud` and
`grain-delay` 10, `grain-synth` and `skipping-stone` 12, `cascade`,
`micro-looper` and `prism` 16, `echo-memory` and `reverse-delay` 20,
`sampler`, `stretch` and `tape-loop` 24, `canon`, `generations` and `orbits`
32, and `zone-sampler` 64 ([zone-sampler.md](./zone-sampler.md)). That is per
instance, which matters on a phone.

## Levels

One note at velocity 0.8 on an instrument's default patch peaks between -16
and -22 dBFS, and ten notes at full velocity stay under 0 dBFS. `felt-piano`
is about 15 dB hotter. Instruments end in a soft clip that is linear to half
scale; a preset with its Volume up can reach it with many keys on one pitch.

Effects keep the dry level. `band-pulse` and `spread` turn the phase of bare
synth waves and raise their peaks by several dB at the same loudness, and
`ether-reverb` can gain about 18 dB on a resonance at full size and decay:
keep a limiter on the master.

## What each device does that you might not expect

A file `cpp/devices/<id>/WEAK.md` lists the known weak points of a device in
detail. The ones that change how you play:

### Kits

`drum-kit`, `glitch-kit` and `club-kit` put a drum on each key of
the octave and tune it by the octave ([factory.md § Kits](./factory.md#kits)).
A drum is one drum in every octave: struck at two octaves at once, the second
strike cuts the first in 4 ms. On the Drum Kit the closed hat and the shaker
choke the open hat; on the Club Kit only the closed hat does, in 8 ms. A
Club Kit crash at Length 4 can ring for about a minute.

### Bowed strings

`solo-cello`, `solo-viola`, `solo-violin` and
`double-bass` have four strings, so eight keys are never eight voices, and
the device guesses where a line goes ([bowed-strings.md](./bowed-strings.md)).

### Beat and breath devices

The nine are `binaural`, `isochronic`, `ear-shift`, `twin-bars`,
`still-point`, `breath-pacer`, `band-pulse`, `coloured-noise` and
`winding-down`. `binaural`, `ear-shift` and `twin-bars`, and `still-point`
on "Split and pure", put a different tone in each ear, so listen on
headphones: on speakers the two-ear beat folds into one sound. `binaural` and
`ear-shift` have an Ears control that brings the beat into the air for
speakers. A reverb after them changes where the beat is heard
([beats-and-pulses.md](./concepts/beats-and-pulses.md)).

### Other devices

- `acid-bass`: a key pressed over a held one slides and does not strike the
  filter or the accent again, so a line of overlapping keys opens the filter
  once.
- `fm-bass`: "Held hum" and "Deep weight" (Ratio 1/2) sound an octave under
  the key.
- `ensemble-poly`: Play on "Left running" picks notes by chance and plays on
  after you let go.
- `chord-clock`: fully drawn ratios move keys up to 17 cents (49 with
  elevens); beside a tempered instrument turn Agree down.
- `ribbon`: a key struck within 30 ms of the last one slides to it.
- `hand-horn`: two note ids on one key are one horn; the older goes out in
  30 ms.
- `ember`: at Unison 8 with Unison Detune 0 the copies cancel and the
  fundamental drops about 18 dB.
- `harp`: Sweep rolls only the keys that arrive in one 128-frame block, so a
  chord from a clip rolls and the same chord played by hand does not.
- `sampler`: Crossfade does nothing unless Loop is Forward.
- `modal-bells`: Release does nothing while it is longer than Decay.
- `thesis`: it has no volume control, a low Resonance is far louder, and
  Resonance above 50 changes nothing.
- `channel-strip`: the defaults hold loud notes down by about 10 dB, so start
  a full mix from "Master glue".
- The seven desks (`broadcast-desk`, `cassette-desk`, `club-mixer`,
  `glue-desk`, `iron-desk`, `punch-desk`, `valve-desk`): a desk on every
  track and on the sum adds its swell twice.
- `prism`: Feedback 1 holds a sound until you turn it down.

## ambient-limiter: auto gain

With `autoGain` above 0 the limiter turns a quiet mix up by itself, by at most
that many dB, to Ceiling - 0.5 dB. The first 3 s of sound set the gain; after
that a sustained over takes it down with a 3 s time constant. It rises at most
1.2 dB a minute, never on sound under -45 dBFS, and it holds through silence,
so a quiet passage stays quiet. At 0 the device is unchanged.

A live limiter cannot know a file in advance, so it would start too loud. An
export that ends in this limiter with Auto gain on leaves it out of the graph
and runs the render through it afterwards:

```ts
import { limitRendered } from '@kieranklaassen/kkfonie-studio/dsp'

const { autoGainDb } = await limitRendered(audio, { ceiling: -0.3, autoGain: 12 })
```

It hears all of `audio` once, takes the lowest gain its auto gain reached,
and limits the whole file with that one gain, in place, with the lookahead
taken off again (mono or stereo, any rate).

## spectral-drifter

Bloom's granular pitch drifter from kkfonie
(`Bloom/Source/SpectralDrifter.{h,cpp}` at `0c4ae88`) as a stereo insert.
Eight Hann-windowed grains of 6144 samples, 768 apart, read the last two
seconds of input backwards at a pitch that blends from unison towards
`interval` by `bloom * (0.3 + 0.7 * age)`. Season and seed shape the tone
after that, and the left and right channels drift apart, as in Bloom.

- `ageMode` 0 measures age from the input: it grows while the input sounds,
  up to `2 * decay` seconds, and falls back in silence. So a reverb tail
  before it drifts further the longer it rings, and a new onset starts fresh.
- `ageMode` 1 uses the `age` param, for automation or a modulator.
- `direction`, `season`, `seed` and `interval` take an option index
  (`SPECTRAL_DRIFTER_DIRECTIONS` and the others in
  `src/dsp/devices/spectral-drifter.ts`).
- The buffer and the grain are fixed in samples, so the grain is 128 ms at
  48 kHz and 64 ms at 96 kHz.

Bloom feeds 25 % of the drifted sound back into its reverb, which an insert
cannot. The nearest you get is a send into a reverb whose return holds the
drifter.

## ether-reverb

kkfonie's Ether (`Ether/Source/PluginProcessor.cpp` at `0c4ae88`): Freeverb
with a pre-delay (0 to 200 ms), Ether's decay law and freeze.

- `decay` is not an RT60 in seconds. It moves the room size and the damping:
  1 at size 0.6 is a short room, 30 a long hall, and `size` adds to it.
- `mix` is a linear crossfade.
- `freeze` at 0.5 or over holds whatever is in the room. Turned on while the
  room is empty (under about -50 dBFS), it waits: the first sound goes in,
  and the room is held once its tail has fallen 3 dB from its top, or 2 s
  after it began. Ether itself freezes silence there.
- The first five params have the same ids as `fdn-reverb`'s, so presets keep
  their shape.

Where it differs from Ether (all recorded in `device.json`): `mix` and the
freeze ramp over 5 ms, there is no start-up ramp, and the tail decays to exact
zero instead of idling at -116 dBFS.

## felt-piano

kkfonie's Felt (`Felt/Source/*` at `0c4ae88`): a physically modelled felt
piano with no samples. Each note is a bank of up to 200 resonators (inharmonic
partials from measured Fletcher and Young tables, Weinreich double decay from
one to three detuned strings, a body curve measured on a grand piano) struck
by a half-sine hammer whose contact time follows Askenfelt and Jansson. Twelve
sympathetic strings bloom under the pedal, and the bus has grit, width and
Felt's own room. `device.json` lists the SHA-256 of all ten source files and
every change.

- `noteOn(id, frequency, gain)` rounds the frequency to the nearest key from
  A0 to C8 (`feltPianoKeyFor`); `gain` is the velocity 0..1.
- Striking a key that sounds releases the old voice and starts a new one.
- `sustain` holds at 0.5 or over, and below that sets the half-pedal damping.
  `sostenuto` holds what was sounding when it went down, and `soft` is the
  soft pedal. The pedals are params, so lanes and modulators can play them.
- The pedal's noise sounds only when `sustain` crosses half way.
- `polyphony` (1 to 32) caps the voices, and the cost is close to linear in
  sounding voices.
- It is about 15 dB hotter than the other instruments.
- It uses 2.4 MB of its 4 MB module.

## Voice cleanup: de-hum, de-click, de-plosive, de-noise, de-reverb, de-ess

The repair tools of a dialogue editor, as six worklet devices in the `repair`
category (`CLEANUP_DESCRIPTORS`). `registerStockWasmDevices` registers them
too. `CLEANUP_KINDS` lists them in the order a chain should run them: hum,
clicks, pops, noise, room, sibilance.

| Device       | Params                             | What it does                                                                                                                                       | Latency                      |
| ------------ | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `de-hum`     | mains, harmonics, width, reduction | Takes the hum at 50 or 60 Hz and its harmonics down by Reduction dB, in bands Width Hz wide.                                                       | 0                            |
| `de-click`   | sensitivity, lengthMs              | Redraws a sharp jump above 4 kHz that lasts no longer than Length from the 3 ms either side. A longer jump is a consonant and is left alone.       | about 6.5 ms (313 at 48 kHz) |
| `de-plosive` | threshold, frequency, range        | While the lows under Frequency stand more than Threshold dB over the voice above, fades toward a high-pass, at most Range dB.                      | 0                            |
| `de-noise`   | reduction, threshold, adaptSec     | Learns the noise per band over the last Adapt seconds and takes it down, at most Reduction dB.                                                     | one frame, about 21 ms       |
| `de-reverb`  | reduction, tailSec, earlyMs        | Spectral subtraction of the late reverb (after Lebart): each band's power Early ms ago, faded by the Tail, counts as room.                         | one frame, about 21 ms       |
| `de-ess`     | threshold, frequency, range        | While the part over Frequency comes within Threshold dB of the whole voice, fades toward a low-pass, 4:1, at most Range dB. The same at any level. | 0                            |

The two spectral ones keep the stereo image still. A bypassed device stays as
late as it is on, so bypass moves nothing in time. Each reports one meter:
the dB it took off lately. `de-reverb` also takes about 2 dB off a dry voice's
steady part, since it cannot tell a held sound from its own reverb.

They are tested on synthetic sounds only. Nobody has tried them on a real
voice, and their CPU is not measured in a browser or on an iPhone.
