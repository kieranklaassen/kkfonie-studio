# Stem separation

`@kieranklaassen/kkfonie-studio/separation` takes a finished track apart into
stems and a remainder. The remainder is the track minus every stem, so the
parts added together are the track again, to the sample, whatever the model got
wrong. Put the parts on a score as tracks, leave them alone, and the bounce is the
track. Every move on the desk after that is a change to the original.

A separator says which stems it answers with. One that says none answers four:
vocals, drums, bass and other. You get more parts in three ways, and they combine:
a model with more stems ([the three kinds of model](#the-three-kinds-of-model)),
several separators joined into one ([joining](#joining-separators)), and a part
taken apart again by a second separator ([splitting](#splitting-a-part)). A model
can also go over a track more than once ([more than one pass](#more-than-one-pass)).

The entry runs a model through an ONNX runtime that you hand in. The library
imports no runtime, ships no model and names no address for one. Nothing in
`.`, `./dsp` or `./testing` reaches this entry.

## Using it

Run the separation in a worker. It needs no DOM, and a model holds the thread
for seconds at a time.

```ts
// In a worker. The host loads the runtime and the model; the library is handed both.
import * as ort from 'onnxruntime-web'
import {
  createHybridModel,
  createSegmentSeparator,
  separateTrack,
} from '@kieranklaassen/kkfonie-studio/separation'

const session = await ort.InferenceSession.create(modelBytes, { executionProviders: ['wasm'] })
const separator = createSegmentSeparator(createHybridModel({ Tensor: ort.Tensor, session }))

const separation = await separateTrack({ channels, sampleRate }, separator, {
  signal, // an AbortSignal: the run rejects with its reason
  onProgress: ({ done, total }) => postMessage({ done, total }),
})
// separation.stems.vocals, .drums, .bass, .other and separation.remainder:
// each a Float32Array a channel, at the track's rate, length and channel count.
```

Then put the parts on a score on the page, where there is an `AudioBuffer`:

```ts
// On the page, where there is an AudioBuffer to keep a part in.
import { ScoreDocument, createScore, renderScore } from '@kieranklaassen/kkfonie-studio'
import { separationTracks } from '@kieranklaassen/kkfonie-studio/separation'

const document = new ScoreDocument(createScore())
const laid = separationTracks(document.score, separation)
document.apply(laid.operation) // a source and a track for each part, one step to undo

const bounce = await renderScore(document.score, {
  ...laid.render,
  renderer: { resolveSource: laid.resolveSource },
})
// bounce.audio is the track, until something on the desk is moved.
```

That is the default: one model of four stems, run once.

## What comes back

`separateTrack(audio, separator, options)` takes a `PlanarAudio` of one or two
channels at any sample rate and resolves to a `Separation`:

| Field        | What it is                                                                                                  |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| `sampleRate` | The track's own                                                                                             |
| `names`      | The stems in order, as the separator names them: `vocals`, `drums`, `bass`, `other` for one that names none |
| `stems`      | A record by name: for each stem the track's channel count and frames                                        |
| `remainder`  | The track minus every stem, sample by sample                                                                |
| `report`     | `remainderDb`, `remainderPeak`, `modelSampleRate`, `resampled`, and `splits` once a part has been split     |

The separator gets the track at its own rate, in two channels. A track at
another rate is resampled to it, and the stems are resampled back to exactly the
track's frames. A mono track goes in on both channels, and each stem is the mean
of the two that come back. The remainder is taken last, at the track's rate, so
whatever the resampling lost is in the remainder and the sum still holds.

`report.remainderDb` is the remainder's level against the track's, both as the
mean square over every channel. It tells you how much of the track the stems
miss. A large remainder is no error: it is a track on the desk like the others.

The run rejects with a `SeparationError`, and gives nothing, when:

- the track has no frames, more than two channels, or channels of unequal
  length
- the separator's stems are not a valid list of names ([naming stems](#naming-stems))
- the answer leaves out a stem the separator names, or holds one it does not
  name
- a stem holds a value that is not finite
- a stem's largest sample is more than 12 dB over the track's. A model on a
  graphics card can answer with numbers that are not sound and report no error,
  and this catches it.

It rejects with the signal's reason when `options.signal` fires
([progress and stopping](#progress-and-stopping)).

## Naming stems

A separator lists its stems in `stems`, in the order a desk shows them. One
that lists none answers the four, in the order of `STEM_NAMES`.

```ts
import { partNames, separateTrack, type Separator } from '@kieranklaassen/kkfonie-studio/separation'

const separator: Separator<'vocals' | 'accompaniment'> = {
  sampleRate: 44100,
  stems: ['vocals', 'accompaniment'],
  separate, // two channels in, two channels for each of the two names out
}
const separation = await separateTrack(audio, separator)
partNames(separation) // ['vocals', 'accompaniment', 'remainder']
separation.stems.accompaniment // typed: the record has the two names and no other
```

A name is a lower-case letter followed by lower-case letters, digits or hyphens:
`kick`, `lead-2` and `a`. A list is refused, with the name at fault, when it is
empty, names a stem twice, holds a name of another shape (`Kick`, `2nd`, `a/b`,
`__proto__`, an empty one), or names `remainder`. A stem's name is used as a
record key, a score id and a file name as it stands, which is why the rule is
strict.

The same check runs on every list of names: a separator's `stems`, a model's, a
spec's, the `take` of a joined set, a separation's `names` and a split's `rest`.
It runs before a model is asked or a track resampled. An answer is read by its
own keys only.

`separateTrack` and `splitPart` always set `names`. Two functions read it:

| Function                | What it gives                          |
| ----------------------- | -------------------------------------- |
| `stemNames(separation)` | The stems in order                     |
| `partNames(separation)` | The stems in order, then `'remainder'` |

A separation you write by hand may leave out `names`, and is then read as the
four. Both functions refuse a separation whose record does not match its names
exactly, and say which stem is at fault.

The types take the stem names as a parameter that defaults to the four:
`Separator<Name>`, `SegmentModel<Name>`, `Separation<Name>`,
`SeparationTracks<Name>` and `HybridModelSpec<Name>`. `STEM_NAMES`, `StemName`,
`PART_NAMES` and `PartName` stay the four and the five. A separation of other
names does not compile where a `Separation` of the four is asked for.

## On a score

`separationTracks(score, separation)` returns what you need to put the parts on a
desk, however many there are. It changes nothing itself.

| Field           | What it is                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| `operation`     | One `batch`: a `source.add` and a `track.add` for each part, each track with one clip from 0 to the track's end |
| `parts`         | For each part, by its name, the `trackId` and `sourceId` it was given                                           |
| `buffers`       | Each new source's sound as an `AudioBuffer`, by source id                                                       |
| `resolveSource` | For a render's `renderer.resolveSource`: one of these sources' sound, and nothing for any other                 |
| `render`        | `durationSec`, `sampleRate`, `numberOfChannels` for `renderScore`, so the bounce has the track's frames         |

There is a track for each part, in the order of `partNames(separation)`: the
stems, then the remainder. A track is named after its part with a capital first
letter and a space for each hyphen: Vocals, Drums, Bass, Other, Remainder, and
`lead-vocals` becomes Lead vocals. The tracks go to the master with a strip at
its defaults.

The ids are the part names. When one of them is taken on the score, by a track,
group, return, element track, source or the `master`, every part gets the same
suffix (`vocals-2`, `drums-2`, and so on), the first one that is free.

`separationTracks` throws a `SeparationError` when the record does not match its
names, or when a part has another length or channel count than the remainder.

Split before you lay the parts out. Laying a separation a second time adds every
part again, under the next suffix.

A live engine needs the sounds before the operation is applied: call
`engine.samples.load(sourceId, buffer)` for each entry of `buffers`. The same
buffers serve the engine and a render, so you can drop the planar copy in the
`Separation` once they exist. Four minutes of stereo at 44.1 kHz is about 85 MB
a part, so about 425 MB for five parts, and as much again as buffers.

`separationTracks` makes each buffer with `new AudioBuffer`, which a page has and
a worker does not. Pass `createBuffer` to make them another way.

Each buffer holds its part and then 20 ms of silence, and each clip ends where
the track does. That keeps the track from fading a clip edge where a stem ends
mid-wave, so the parts still add up in the bounce.

## A separator

`separateTrack` takes anything that has this shape:

```ts
interface Separator<Name extends string = StemName> {
  readonly sampleRate: number
  readonly stems?: readonly Name[]
  steps?(frames: number): number
  separate(channels: Channels, options?: SeparateOptions): Promise<Record<Name, Channels>>
}
```

Two channels at `sampleRate` go in. For each stem it names, two channels of the
same length come out, and no other stem. Do not write to the channels you are
handed. `steps` is optional: how many times a run over a track of that many
frames, counted at `sampleRate`, calls `onProgress`
([progress and stopping](#progress-and-stopping)).

### A separator that is a service

To send a track to a service of your own, wrap the call in a separator. You get
the resampling, the checks, the remainder, joining, splitting and the tracks
with it. The library calls no service and names none.

```ts
import { type Channels, type Separator } from '@kieranklaassen/kkfonie-studio/separation'

// The host's own: where the sound is sent, how it is signed in, and how the
// stems come back are its to write. Nothing of it is in the library.
declare function askService(
  channels: Channels,
  signal?: AbortSignal,
): Promise<{ vocals: Channels; accompaniment: Channels }>

const service: Separator<'vocals' | 'accompaniment'> = {
  sampleRate: 44100,
  stems: ['vocals', 'accompaniment'],
  async separate(channels, options = {}) {
    const { vocals, accompaniment } = await askService(channels, options.signal)
    return { vocals, accompaniment }
  },
}
```

It has no `steps`, so a joined set counts it as one step. Its answer is checked
like any other.

## A model run a segment at a time

`createSegmentSeparator(model, { overlap, shifts, seed })` is the separator for a
model that takes a segment of fixed length. It cuts the track into overlapping
segments, hands each to the model, and adds the answers back with the most weight
on the middle of each. Its stems are the model's.

| Option    | What it is                                                                 | Unless given |
| --------- | -------------------------------------------------------------------------- | ------------ |
| `overlap` | How much of a segment the next one covers again, 0 or more and less than 1 | 0.25         |
| `shifts`  | How many times the track is gone over, a whole number from 1               | 1            |
| `seed`    | What the offsets of later passes are drawn from                            | 0            |

A value out of range is refused when the separator is made. The model is
anything of this shape:

```ts
interface SegmentModel<Name extends string = StemName> {
  readonly sampleRate: number
  readonly segmentFrames: number
  readonly stems?: readonly Name[]
  readonly standardize?: boolean
  run(segment: Channels): Promise<Record<Name, Channels>>
}
```

`stems` is the model's list, the four when it gives none, and each segment's
answer is checked against it. `standardize` says whether the track is brought to
a mean of 0 and a deviation of 1 before the model runs, and back to its level
after. It is on unless the model says `false`. Say `false` for a model trained on
sound as it is.

### More than one pass

With `shifts` above 1, each later pass puts some silence in front of the track,
so its segments fall in other places. A frame at the edge of a segment in one
pass sits further inside one in another.

```ts
const separator = createSegmentSeparator(model, { shifts: 3, seed: 7 })
```

| Pass     | Silence in front of the track                                                                          | Segments                         |
| -------- | ------------------------------------------------------------------------------------------------------ | -------------------------------- |
| 1        | None                                                                                                   | `ceil(frames / stride)`          |
| 2 and on | A whole number of frames from 0 to half a second, both ends included, drawn from the seed and the pass | `ceil((frames + lead) / stride)` |

`stride` is `floor((1 - overlap) × segmentFrames)`, `frames` is the track's
length at the model's rate and `lead` is that pass's silence.

- All passes add into the same weighted sums, which are divided once at the end.
  A frame leans most on the passes where it sits furthest inside a segment. What
  the model answers for the added silence is left out.
- The mean and deviation are the track's, taken once, the same in every pass.
- The offsets depend only on `seed` and the pass number, so a run is the same
  twice. One pass draws nothing, so `seed` does nothing then.
- Each pass costs about as much time as the first. Memory does not grow with
  the passes.

Whether more passes give a better separation has not been measured.

## The three kinds of model

Each kind is a `SegmentModel` made from `runtime`, which is `{ Tensor, session }`:
the tensor class of the ONNX runtime you loaded and the inference session you
made. `onnxruntime-web`'s types fit as they are (checked against 1.31.1). All
three run through `createSegmentSeparator` the same way. They differ in what the
session takes and gives:

| Kind                 | Made by                  | The session takes                                                                        | The session gives                                                                                              | The transform                       | Stems           | Standard level |
| -------------------- | ------------------------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------- | --------------- | -------------- |
| Hybrid               | `createHybridModel`      | The segment's sound `[1, 2, segmentFrames]`, then its spectrogram `[1, 4, bins, frames]` | Every stem's spectrogram `[1, stems, 4, bins, frames]`, then every stem's sound `[1, stems, 2, segmentFrames]` | Outside the graph, at a quarter hop | The spec's list | Yes            |
| Waveform             | `createWaveformModel`    | The segment's sound `[1, 2, segmentFrames]`                                              | Every stem's sound `[1, stems, 2, segmentFrames]`                                                              | Inside the graph                    | The spec's list | Yes            |
| One-stem spectrogram | `createSpectrogramModel` | The segment's spectrogram `[1, 4, bins, frames]`                                         | One stem's spectrogram `[1, 4, bins, frames]`                                                                  | Outside the graph, the centred one  | One name        | No             |

What an export of any kind has to look like:

- Tensors are `float32`, one segment per run. They are fed and read by their
  place in the session's input and output lists, not by name.
- A segment has the frames the export was made with. A sound tensor holds the
  left channel, then the right. A spectrogram's four planes are the left
  channel's real parts, its imaginary parts, the right channel's real parts and
  its imaginary parts, each as `bins` rows of `frames`.
- A session with another number of inputs or outputs is refused when the model
  is made. An answer of another size is refused when it comes.
- A spec's `stems` are in the order of the session's tensor. A model whose spec
  names exactly the four lists them vocals first, whatever order its tensor
  holds them in. A model of other names keeps its spec's order. For another
  order, join a set of one ([joining](#joining-separators)).

### Hybrid

`createHybridModel(runtime, spec)` is for a model that takes a segment's
waveform and its spectrogram, and answers with a spectrogram and a waveform for
each stem. A stem is the inverse transform of the first plus the second. The
transform is done here, at a power-of-two size with a hop of a quarter of it.

`HYBRID_MODEL_SPEC` holds the numbers of the export this was run with: a sample
rate of 44,100, a segment of 343,980 frames (7.8 s), a transform of 4,096 with a
hop of 1,024, and the stems in the order drums, bass, other, vocals.
`createHybridModel(runtime)` with no spec uses it. An export with other numbers
or stems passes its own spec:

```ts
const six = createHybridModel(runtime, {
  ...HYBRID_MODEL_SPEC,
  // The order of this file's tensor, read off the file itself.
  stems: ['drums', 'bass', 'other', 'vocals', 'guitar', 'piano'],
})
```

There is no constant for six parts. Published six-part exports disagree on the
order of their last two stems, so write the spec from your own file.

### Waveform

`createWaveformModel(runtime, spec)` is for an export with its transform inside
the graph: sound in, every stem's sound out. The spec is
`{ sampleRate, segmentFrames, stems }`.

```ts
const model = createWaveformModel(runtime, {
  sampleRate: 44100,
  segmentFrames: 343980,
  stems: ['drums', 'bass', 'other', 'vocals', 'guitar', 'piano'],
})
const separator = createSegmentSeparator(model)
```

The track is brought to a standard level first, as for the hybrid kind. This kind
has only run on a stand-in session, never on a real file.

### One-stem spectrogram

`createSpectrogramModel(runtime, spec)` is for an export that takes a segment's
spectrogram and answers one stem's. Join one for each stem to take a track apart.

| Field of the spec | What it is                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------- |
| `sampleRate`      | The sample rate of the sound the model was trained on                                        |
| `fftSize`         | The size of the transform: a power of two times 1, 3, 5 or 15                                |
| `hop`             | The frames from one frame of the transform to the next. It does not have to divide the size  |
| `bins`            | How many of a frame's `fftSize / 2 + 1` bins the model takes, from the lowest up             |
| `frames`          | The frames of spectrogram the model takes. A segment is `hop × (frames - 1)` frames of sound |
| `stem`            | The one stem the model answers                                                               |
| `gain`            | What the stem's sound is multiplied by. Default 1                                            |

```ts
const voice = createSpectrogramModel(runtime, {
  sampleRate: 44100,
  fftSize: 6144,
  hop: 1024,
  bins: 2048,
  frames: 512, // a segment of 523,264 frames, 11.87 s
  stem: 'vocals',
})
```

- The transform is centred: half a size of frames is reflected on each side of
  the segment, the window is a periodic Hann, and nothing is scaled. A segment of
  `n` frames gives `n / hop + 1` frames of spectrogram.
- The bins above `bins` are read back as silence, so the stem is cut off above
  `bins × sampleRate / fftSize`: 14,700 Hz for the spec above. What lies above
  goes to the remainder.
- This kind runs without a standard level. It does not answer silence with
  silence, so a silent track or part is likely to be refused by the 12 dB check.
  Look at a part's level before you split it with one.
- `gain` multiplies the stem. A table published with such files gives each a
  factor (1.035 for most). Its use is disputed: some programs multiply by it and
  some do not. Left out, it is 1.
- A size, hop, bin count or frame count the transform does not take, a stem that
  is no name, or a gain that is not a finite number is refused when the model is
  made.

## Joining separators

`joinSeparators(set)` makes one separator of several. Each runs over the track in
turn, and the stems the set keeps of it are kept. Use it for a set of one-stem
models, a set of models each kept for the stem it is best at, or one model's
vocals beside another's three.

```ts
import { joinSeparators } from '@kieranklaassen/kkfonie-studio/separation'

// One model's drums, bass and other beside another's vocals.
const joined = joinSeparators([
  { separator: hybrid, take: ['drums', 'bass', 'other'] },
  { separator: voice }, // a one-stem separator that answers `vocals`
])
// joined.stems: ['drums', 'bass', 'other', 'vocals']
const separation = await separateTrack(audio, joined)
```

- A member is `{ separator, take }`. `take` lists the stems kept of that
  separator, in that order. Left out, every stem is kept, in the separator's
  order.
- The joined `stems` are the kept names: each member's in its order, the members
  in the order given.
- A set of one is fine. That is how you pick some stems or reorder them:
  `joinSeparators([{ separator, take: ['other', 'vocals'] }])`.
- The separators run one after another, never two at once. A stem the set does
  not keep is let go before the next one starts, so memory holds one
  separator's whole answer plus the stems kept so far.
- If one separator rejects, the joined one rejects with the same error.

The set is refused with a `SeparationError` when it is joined if it is empty, a
separator's stems or a `take` are not a valid list (an empty `take` among them),
a `take` names a stem its separator does not answer, one name is kept twice
across the set, or the separators have different sample rates.

A stem the set does not keep is in no part. With `take: ['drums', 'bass', 'other']`
of a four-stem model, that model's vocals are dropped, and whatever no kept stem
holds ends up in the remainder.

## Splitting a part

`splitPart(separation, name, separator, options)` takes one part apart with a
second separator: the drums into kick, snare, toms and cymbals, or the vocals
into lead and backing. It returns a new separation in which the part is replaced,
in its place, by the second separator's stems and then by what they leave of the
part.

```ts
import { splitPart } from '@kieranklaassen/kkfonie-studio/separation'

// separation.names: ['vocals', 'drums', 'bass', 'other']
const kit = await splitPart(separation, 'drums', drumSeparator)
// kit.names: ['vocals', 'kick', 'snare', 'toms', 'cymbals', 'drums', 'bass', 'other']
// kit.stems.drums = the old drums - kick - snare - toms - cymbals

const both = await splitPart(kit, 'vocals', leadSeparator, { rest: 'backing' })
// both.names: ['lead', 'backing', 'kick', 'snare', 'toms', 'cymbals', 'drums', 'bass', 'other']
```

After the split, `drums` is what the kick, snare, toms and cymbals left of it. A
level or chain you keep under the name `drums` then lands on that leftover. Use
`rest` to give the leftover another name, as `backing` above.

- The part goes to the separator the way a track does: at the separator's rate,
  in two channels, and the stems come back at the part's rate, length and
  channel count.
- The new stems and the rest add up to the part, to the sample, so all parts
  still add up to the track.
- The remainder and every part that was not split are the same arrays in the
  answer. The separation you pass in is not written to, so a refused or stopped
  split leaves you what you had.
- You can split the answer again, including a part a split made.
- `report.splits` gets an entry for each split, in order: `part`, the `names`
  that replace it, `restDb` and `restPeak` (the rest against the part, as
  `remainderDb` and `remainderPeak` are against the track), `modelSampleRate`
  and `resampled`.

It rejects with a `SeparationError` before the separator is asked when the record
does not match its names, there is no part of that name, the part is `remainder`,
the separation has no report (hand-written), the separator's stems or `rest` are
not valid names, the rest would share a name with one of the new stems, or a new
name is already another part's. After that it rejects as `separateTrack` does,
with the 12 dB check against the part's largest sample.

A stem whose largest sample is under 0.000001 (120 dB under full scale) always
passes. A silent part split by a model run at a standard level comes back as
silent stems and a silent rest.

Run splits one after another: a session takes one segment at a time, and each
split works on the answer of the one before. Split before you lay the parts on a
score.

## Progress and stopping

`options.onProgress` is called with `{ done, total }` once per step. Within one
call `total` stays the same, `done` counts up by one from 1, and the last call
has `done` equal to `total`. That holds across all passes and all separators of a
joined set.

| Separator           | A step                          | `steps(frames)`                                                               |
| ------------------- | ------------------------------- | ----------------------------------------------------------------------------- |
| A segment separator | One segment of one pass         | The segments of every pass, added                                             |
| A joined set        | A step of one of its separators | The sum of its separators' counts, a separator that says none counting as one |

A separator without `steps` reports as it likes, or not at all. In a joined set
it counts as one step when it answers, and its own reports are not passed on.
`frames` is counted at the separator's `sampleRate`. Resampling is not counted as
a step.

A run that is stopped rejects with the signal's reason and returns nothing. The
signal is checked:

| Stage                                  | The signal is looked at                        | What is left                              |
| -------------------------------------- | ---------------------------------------------- | ----------------------------------------- |
| Before a separator is asked            | Once the track and the names are checked       | Nothing                                   |
| A segment in a model                   | Before each segment, in every pass             | Nothing                                   |
| The separators of a joined set         | Before the first, and when each has answered   | Nothing: the stems kept so far are let go |
| When a separator has answered          | At once                                        | Nothing                                   |
| Stems brought back to the track's rate | After each stem, where the track was resampled | Nothing                                   |
| A split                                | As a run on the part                           | The separation handed in, unchanged       |

So a run stops within one segment, or within the time one stem takes to resample.
Resampling the track at the start is not interrupted. A separator of your own
checks `options.signal` itself.

## What a host serves and loads

- **The runtime.** `onnxruntime-web` is your dependency, not this library's.
  Serve its WebAssembly files beside the page.
- **The model.** One `.onnx` file per model, 174 MB for the hybrid export this
  was run with. Fetch it, keep it (Cache API or the origin private file system),
  and hand the bytes to `InferenceSession.create`. A joined set or a split needs
  a file and a session per model.
- **Threads.** The runtime uses several threads only on a cross-origin isolated
  page (`Cross-Origin-Opener-Policy: same-origin` and
  `Cross-Origin-Embedder-Policy: require-corp`). On one thread it is about three
  times slower.
- **A worker.** Move the channels and parts between the worker and the page as
  transferable buffers.

Before you spend a track on a model, run one segment of silence through it. It
tells you whether the file runs on this runtime and how long a segment takes:

```ts
const silence = new Float32Array(model.segmentFrames)
await model.run([silence, silence])
```

The answer need not be silence: one-stem spectrogram models answer with quiet
sound, where the hybrid export answers exact zeros.

A session takes one segment at a time. Await one track or split before you start
the next. If you cannot hold every session of a joined set at once, write a
`Separator` that opens its session inside `separate` and releases it after:

```ts
function heldForARun<Name extends string>(
  sampleRate: number,
  stems: readonly Name[],
  open: () => Promise<{ separator: Separator<Name>; release: () => Promise<void> }>,
): Separator<Name> {
  return {
    sampleRate,
    stems,
    async separate(channels, options) {
      const { separator, release } = await open()
      try {
        return await separator.separate(channels, options)
      } finally {
        await release()
      }
    },
  }
}
```

It has no `steps`, so a joined set counts it as one step.

## What it costs

Measured in Node on the WebAssembly build, four threads of a 2.1 GHz Xeon, no
graphics card:

- The hybrid export takes about one and a half times as long as the track plays,
  and holds about 3 GB at its peak. Resampling a 48 kHz track for it and back adds
  about 15 s for four minutes of stereo and four stems.
- A set of four one-stem files takes about 2.4 times as long as the hybrid export,
  at about half its memory.
- Each pass adds about the time of one run. A split is one more run over the part.
- A finished separation of four minutes of stereo at 44.1 kHz is about 85 MB a
  part, and as much again once the parts are buffers.

Each way to more parts costs something, and little is published on how much each
helps:

- **A model that answers six parts**, the four with a guitar and a piano, is
  one run. Two public tables that measure such a model beside the four-part
  model of its family both put it lower on drums, bass and vocals, the stems
  the two share. Its makers call it experimental and its piano weak.
- **A set of four models, each tuned for one stem**, is four runs: each model
  answers all four stems and the set keeps one of each (`joinSeparators` with
  a `take`). Its makers say it takes four times as long and might be a bit
  better.
- **More passes**: the reference states a gain for an earlier model of the
  family. No figure was found for the hybrid model of `HYBRID_MODEL_SPEC`, and
  the paper that describes that model does not speak of passes.
- **A set of one-stem files** is a run for each stem, and each file is cut off
  above its own frequency. The four run here are cut off above 5,512.5 Hz
  (bass), 11,025 Hz (other), 14,700 Hz (vocals) and 22,050 Hz (drums), so their
  remainder also holds the top of three stems.

What is said of published measures was read on 23 November 2026.

## Weights and their license

The library ships no weights, and the choice of weights is the host's. This
section exists because a host has to know where that choice stands. It is the
one place in this doc where a model is called by its published name. Each
statement is what a page said when it was read, and the ones that are new
here were read on 23 November 2026.

**The four-stem hybrid model.** `HYBRID_MODEL_SPEC` describes the four-stem
Hybrid Transformer Demucs model (`htdemucs`) published with the Demucs
project. Its code is under the MIT license. Its weights are not covered by
that license: the export this was run with (the npm package `demucs`, version
1.0.0, file `htdemucs.onnx`) says the file "is derived from a weights file
provided by Meta, which is made available for personal and research use
only". Whether a product may serve those weights to its users has not been
settled here and is not this library's to settle.

**The four one-stem files.** They are the `kuielab` track A models of the code
`kuielab/mdx-net-submission`. That code is under the MIT license, copyright
AIcrowd. The track A weights are at Zenodo, record 5717356, under CC BY 4.0.
They were trained on MUSDB18-HQ, whose own record gives its license as "Other
(Non-Commercial)". No page read settles whether the dataset's terms reach the
weights.

**Two files that take a lead voice from its backing, and a voice file
transformed at 7,680.** `UVR_MDXNET_KARA`, `UVR_MDXNET_KARA_2` and
`UVR-MDX-NET-Voc_FT` were fetched from the public release
`all_public_uvr_models` of the repository `TRvlvr/model_repo`. The
application they are distributed with states the MIT license, with credit,
for its code. No license for these weights was found, and no word of what
they were trained on.

**The six-part model** (`htdemucs_6s`, published with the Demucs project) was
not run here. Its makers' README calls it experimental and says of its
weights that their license is "not clear".

The sizes and the factor the runs were told of the four track A files were
read from the table of model data that came beside them. Those of the other
three files, and which of them answers the lead voice, everything but it or
the voice, are from the published table of such files.

**What is published of how well they separate.** None of this was measured
here. The paper of the track A models (arXiv 2111.12203) gives its networks
alone an average of 6.26 dB of signal to distortion over the four stems, on
the MUSDB18 test set. The paper of the hybrid model (arXiv 2211.08553) gives
that model 7.52 dB trained with no extra data and 8.80 dB with it, on the
test set of MUSDB18-HQ. The first is a median over the test set's songs. The
two forms of the test set differ, and the two papers' ways of measuring may,
so the two are not strictly to be set side by side.

A separator of another kind, with weights under a stated license, takes the
same place behind `Separator` or `SegmentModel`.

## Trying a real model

`scripts/try-separation.mjs` runs the built entry in Node on a real recording and
prints what it measured. It needs an ONNX runtime, a model file and a WAV file,
and the repository holds none of the three.

```sh
pnpm build
node scripts/try-separation.mjs \
  --runtime <path to onnxruntime-web's dist/ort.node.min.mjs> \
  --model <path to a hybrid model's .onnx> \
  --wav <path to a WAV file> \
  [--out <folder for the parts and report.json>] [--threads <n>]
```

That runs one four-stem hybrid model once over the track. These options do the
rest:

| Option                 | What it is                                                                                                                                                                                                                                                                                                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--separator '<json>'` | A model, as `{ "kind", "model", "spec", "take" }`. `kind` is `hybrid`, `waveform` or `spectrogram`, `model` the path of its file, `spec` the kind's spec written out or the path of a JSON file that holds it, and `take` the stems kept of it, every one when left out. A hybrid model with no spec is one of the four. Repeated, the set is joined into one separator |
| `--overlap <x>`        | How much of a segment the next one covers again. Default 0.25                                                                                                                                                                                                                                                                                                           |
| `--shifts <n>`         | How many times each model goes over the track. Default 1                                                                                                                                                                                                                                                                                                                |
| `--seed <n>`           | What the offsets of the later passes are drawn from. Default 0                                                                                                                                                                                                                                                                                                          |
| `--split '<json>'`     | A part split by a second model, as `{ "part", "rest", "kind", "model", "spec", "take" }`: the part, the name of what the model leaves of it (the part's own when left out), and the model as above. Repeated, the splits are made in order                                                                                                                              |
| `--compare <folder>`   | An earlier run's `--out`. Each part of this run is held against the file of the same name there                                                                                                                                                                                                                                                                         |
| `--compare-as <a>=<b>` | This run's part `a` held against the earlier run's part `b` as well. Repeated for more pairs                                                                                                                                                                                                                                                                            |
| `--silence <frames>`   | In place of `--wav`: a silent track of two channels and that many frames at 44,100 Hz. The separator is run alone and not through `separateTrack`, so what it answers to silence is measured whether or not the guard would take it, and the report says which. It takes no split and no comparison                                                                     |

`--model <path>` is a hybrid model with no spec and no `take`, the first of the
set. The overlap, passes and seed go to every model's runner. A one-stem vocals
file beside a hybrid model's three, compared with an earlier run:

```sh
node scripts/try-separation.mjs \
  --runtime <path to ort.node.min.mjs> --threads 4 \
  --wav <path to a WAV file> \
  --separator '{"kind":"spectrogram","model":"<path>","spec":"<path to its spec as JSON>"}' \
  --separator '{"kind":"hybrid","model":"<path>","take":["drums","bass","other"]}' \
  --compare <an earlier run's folder> --out <folder>
```

A hybrid model's vocals split in two by a file that answers the lead voice:

```sh
node scripts/try-separation.mjs \
  --runtime <path to ort.node.min.mjs> --threads 4 \
  --model <path to a hybrid model's .onnx> --wav <path to a WAV file> \
  --split '{"part":"vocals","rest":"backing","kind":"spectrogram","model":"<path>","spec":"<path>"}' \
  --out <folder>
```

The report is printed, and written as `report.json` when `--out` is given. A run
that fails prints its error and exits with 1.

## Where it differs from the model's reference

Each kind follows its reference implementation's transform, segment weighting and
standard level, with these differences:

- The hybrid kind does not add the track's mean back to each stem. A DC offset
  stays out of the stems.
- Passes are pooled by the runner's weights, frame by frame, instead of averaging
  whole runs.
- One pass draws no offset, so the default run is the same every time.
- Offsets come from the seed and the pass number, not from a shared random source.
- A pass puts its silence in front of the track only.
- The one-stem kind uses the runner's overlapping, weighted segments instead of
  its reference's trimmed chunks.
- There is no second run on the negated segment, no zeroing of a one-stem model's
  lowest input bins, no learned or weighted blend of models, and no batching: a
  session gets one segment per run.

## Limits

- The quality of the stems has not been measured or checked by ear.
- No real model has run in a browser, on a graphics card (WebGPU) or on a phone.
  Every real run was in Node.
- The longest real run was 35.6 s. Time and memory for a whole song are
  estimates.
- A live engine playing the parts has not been run. The render path is tested.
