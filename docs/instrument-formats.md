# Instrument file formats

Kkfonie Studio reads sampler instruments and loops made by other programs, so you can
play them in a piece. This page says what is read from each kind of file and what is left
out.

| Format                                                   | Read | Write | Module                                 |
| -------------------------------------------------------- | ---- | ----- | -------------------------------------- |
| SFZ (`.sfz`)                                             | yes  | yes   | `src/dsp/zones/sfz.ts`                 |
| Decent Sampler (`.dspreset`)                             | yes  | yes   | `src/dsp/zones/dspreset.ts`            |
| Racks and presets of Live (`.adg`, `.adv`)               | yes  | no    | `src/library/formats/rack.ts`          |
| Instruments of the sampler in Logic, GarageBand (`.exs`) | yes  | no    | `src/library/formats/exs.ts`           |
| Apple's loops (`.caf`, `.aif`)                           | yes  | no    | `src/library/decode/caf.ts`, `aiff.ts` |

SFZ and Decent Sampler files are read into, and written from, the zone map that
[`zone-sampler`](./zone-sampler.md) plays. The readers are pure functions over text: no
network, no file access, no dependencies. Loading the audio the zones name is up to you.

```ts
import {
  parseSfz,
  writeSfz,
  parseDspreset,
  writeDspreset,
} from '@kieranklaassen/kkfonie-studio/dsp'

const { map, hints, unsupported, warnings } = parseSfz(text, { include: (path) => files.get(path) })
// map: a ZoneMap; hints: { attackSec?, releaseSec? } for the device's Attack and Release
// and rangeDb?: how many dB louder ff is than pp by what the file says of its level
// unsupported: [{ name: 'cutoff', count: 12 }, ...]   warnings: sentences
const { text: out, warnings: lost } = writeSfz(map)
```

Reading never throws. A file that makes no sense gives no zones, and `warnings` says why.
Anything a zone map cannot hold is counted in `unsupported` by the name the file uses,
and the rest of the file is still read. A sample path longer than 4,096 signs is left out,
with a warning. Writing reports in `warnings` what the format could not hold.

The other formats are read by [the sound library](#in-the-sound-library), which reads
SFZ and Decent Sampler files too.

## SFZ

Read: `sample`, `default_path`, `key`, `lokey`, `hikey`, `pitch_keycenter`, `lovel`,
`hivel`, `tune`, `transpose`, `pitch_keytrack`, `volume`, `amplitude`, `pan`, `offset`,
`end`, `loop_mode`, `loop_start`, `loop_end`, `loop_crossfade`, `seq_length`,
`seq_position`, `note_offset`, `octave_offset`; `group`, `off_by`, `off_mode` and
`off_time` ([what ends what](#what-ends-what)); and `ampeg_attack` and `ampeg_release` as
hints when the whole file agrees on them.

- `<control>`, `<global>`, `<master>`, `<group>` and `<region>` inherit in that order,
  and the nearest wins.
- `#define` is expanded, up to 5,000,000 signs more than the file has.
- `#include`, on its own line or between two opcodes, is read through the `include`
  function you pass, and reported when there is none.
- Note names (`c4`, `f#3`) are read with C4 as 60. Comments, and sample paths with
  spaces, work.
- How far the level follows velocity (`amp_veltrack`, and a curve drawn with
  `amp_velcurve_N`) is no part of a zone map, so it is counted in `unsupported`. It comes
  out as `rangeDb`, from velocity 33 (pp) to 112 (ff). A file that says nothing gets the
  full 21.2 dB of a squared velocity.

### What plays when a key is struck

A file can say a region plays only after a key switch, with the pedal down, by chance, or
as a wheel is turned. A zone map knows only keys, velocities and takes in turn. So the map
holds what plays when you strike a key with nothing else touched, and leaves out every
region that waits for something else (`src/dsp/zones/sfz-when.ts`):

- Key switches (`sw_last`, `sw_lolast`, `sw_hilast`): one articulation is read, the one
  `sw_default` sets, or else the first that has anything to play. Regions on no switch are
  read with it.
- Other keys: regions that need a key held (`sw_down`) or struck before (`sw_previous`)
  are left out. Those that play while a key is up (`sw_up`) are read.
- Controllers (`loccN`, `hiccN`, `lohdccN`, `hihdccN`) stand where `set_ccN` or
  `set_hdccN` puts them, or else at the MIDI default: volume (7) at 100, pan (10) at 64,
  expression (11) at 127, and every other one at 0, including the pedal (64). A region a
  controller starts (`on_loccN`, `start_loccN`) is left out.
- At rest the bend and both pressures are 0, the channel is 1 and the program 0
  (`lobend`, `lochanaft`, `lopolyaft`, `lochan`, `loprog` and their upper ends).
- Triggers: `attack` and `first` are read. `legato`, `release` and `release_key` are left
  out.
- Chance (`lorand`, `hirand`, or controller 135): random takes become takes in turn, in
  the order of their ranges. No turn is empty.
- To and fro (controller 137): regions played at every other note take turns.
- Velocity and key as controllers (131 and 133) narrow the region's velocities and keys.
- Fades by a controller (`xfin_loccN` and the like) set the region's level, or leave it
  out where it is silent. Fades by velocity or key (`xfin_lovel`, `xfout_hikey` and the
  like) end its range in the middle of the fade, so exactly one of two crossfaded layers
  plays.
- A level or pan that a controller moves (`volume_onccN`, `gain_ccN`, `amplitude_onccN`,
  `pan_onccN`, through their `_curveccN`) is added to the region's own.
- A range upside down or off the keyboard, a chance no number falls on, or a sequence
  place that does not exist never plays, and is left out.

`warnings` has one sentence for each kind of thing left out, with counts and the names
of articulations:

```text
Of 4 articulations on key switches the first, "sustain", is read. Left out: "staccato", "pizzicato", "tremolo".
12 regions that play only with a pedal or a wheel moved were left out.
```

You cannot ask for another articulation or for the release sounds.

### What ends what

A closed hat ends the open one. A file says this with groups: a region is in one (`group`,
also written `polyphony_group`), and names one whose strokes end it (`off_by`, or `offby`).
0 and -1 are none. The nearest of region, group, master and global wins. A zone holds it as
`choke`: the `group` its strokes count for, the groups that end it (`by`), and how many
seconds it takes to go (`fadeSec`).

- How fast it goes is set by `off_mode`. `fast`, or nothing, is as fast as it can go
  without a click. `normal` is the region's `ampeg_release`. `time` is its `off_time` in
  seconds, and so is an `off_time` without a mode.
- Silent regions, such as `sample=*silence` and `end=-1`, can have a group: a pedal that
  closes a hat ends more than its own sound. What sounds on their keys gets their group.
  One on a key where nothing sounds is counted in `unsupported`.
- Written: `group`, `off_by`, and `off_mode=time` with the `off_time` of a zone that has
  a time. A region names one group only. For a zone ended by several, the first is
  written, with a warning.

No device acts on it. [A piece](./pieces.md#the-drums-of-a-kit) does, for the drums of a
kit, and `fast` takes 18 ms. Pitched notes last as long as the piece says, whatever the file
has.

### Loops in a sound's own file

A region that says nothing of a loop plays its sound the way the sound's own file says,
and many held sounds have their loop points only there. The reader gets text and no
sounds, so pass `loop` if you know them:

```ts
// The first frame of the loop and one past its last, or undefined for a sound without one.
parseSfz(text, { loop: (sample) => loops.get(sample) })
```

It is asked by the sample's name in the map. Without the function, a region that says
nothing of a loop does not loop, and one that asks for a loop without points loops whole,
with a warning. The sound library passes it.

### What is not played

Counted in `unsupported`: filters, per-region envelopes beyond attack and release, LFOs,
`one_shot`, a level that follows velocity, key or chance, a pitch a controller moves,
generated sounds (`sample=*sine`), effects, and any opcode not listed above. Opcodes that
decide whether a region plays are not counted there.

Past ten million opcodes, counting each again for every region under it, the rest of the
regions are not read, and a warning says how many were.

The format's pages name `amp_velcurve` curves 4 to 6 without formulas, so they are read as
a square, a square root and the square root of the rest.

### Writing

One `<region>` per zone, with the folder all sounds share as `default_path` under
`<control>`. `end` and `loop_end` are inclusive in the file and one past the last frame in
a zone map, and the reader and writer convert. A crossfade is in seconds in the file: a
zone that holds it in frames needs `sampleRate` in the write options, or the crossfade is
left out with a warning.

## Decent Sampler

Read, on `<sample>` and inherited from its `<group>` and from `<groups>`: `path`,
`rootNote`, `loNote`, `hiNote`, `loVel`, `hiVel`, `start`, `end`, `tuning` (semitones),
`volume` (linear, or `"3dB"`), `pan` (-100 to 100), `loopEnabled`, `loopStart`, `loopEnd`,
`loopCrossfade`, `seqMode`, `seqPosition`, `seqLength`, `pitchKeyTrack`, `trigger`;
`globalTuning` and `groupTuning`; `attack` and `release` as hints; `ampVelTrack` as
`rangeDb`. The XML reader is a small one of its own (`src/dsp/zones/xml.ts`): elements,
attributes, comments, CDATA, the five named entities and numeric ones. A document it cannot
follow gives no zones and a warning.

Reported and not played: `<ui>`, `<effects>`, `<midi>`, `<modulators>`, `<tags>`,
per-sample envelopes beyond attack and release, release and legato triggers, and sequence
modes other than round robin (played in turn anyway), and any attribute not listed above.

Written: one `<group>` holding a `<sample>` per zone.

The reader follows the format's published description and has not been checked against
a preset another tool made. Four readings are assumptions until then: `end` and `loopEnd`
are inclusive; `volume` on `<groups>`, `<group>` and `<sample>` is multiplied together
instead of the nearest winning; note names are read with C4 as 60; and `ampVelTrack`
follows velocity in a straight line, not its square.

## In the sound library

`readInstrumentFile` makes an instrument of the sounds any of these files names:

```ts
import { INSTRUMENT_FILES, readInstrumentFile } from '@kieranklaassen/kkfonie-studio/library'

// INSTRUMENT_FILES says what each kind is handed over as: a text, a text that was
// packed with gzip and is unpacked by now, or bytes.
const made = await readInstrumentFile(content, 'adg', host, 'Rainy kit', 'Drums/Rain')
```

The last two arguments are the file's name and the path of its folder, which you can
leave out. They help decide [what the instrument is](#what-it-is).

It opens nothing itself. For each sound it calls `host.sound(named, stretch?)` with all
the file says about where the sound was: its name, its path from the instrument, from the
top of a library or pack and from the root of the disk, its size and its length. The host
finds it and decides what may be opened. In Node that is the library of
`@kieranklaassen/kkfonie-studio/node`. An `.sfz` or `.dspreset` can be UTF-8, UTF-16, or
one byte per letter as older programs wrote it.

- Each sound is asked for once, and all at the same time.
- One file can hold every note of an instrument. When zones play two or more stretches of
  one file, or one stretch of a file longer than a zone can count (16.8 million frames),
  each stretch is asked for as a sound of its own, with its own id, loudness and pitch.
  Nothing outside a stretch is heard. A loop outside its stretch, or a zone that starts
  past the end of its file, is left out, with a warning.
- In some `.exs` pianos every zone ends after 4 s and loops at 18 s, right before the next
  recording in the file. When a loop lies past the end of a zone and no other zone starts
  before it, the zone plays on to where the loop ends.
- The envelope (`envelope`) and how far pitch follows the keys (`pitchTrack`) are kept as
  the file has them.
- The levels of zones beside each other are kept. A zone is turned up by 24 dB at most, so
  if one needs more, all are turned down by as much.
- How much louder hard is than soft (`rangeDb`) is kept where the file says it. A piece
  does not use it: each recording is brought to one level, and ff is 16 dB over pp, until a
  part's `range` asks for more or less. `describe_sounds` tells the figure to ask for.
- For a note the sampler looks at 16 zones at most and plays 4 at once. An instrument with
  more layers or takes on one key keeps them all, and its notes say how many are heard.
- What was not found is said, and for sounds of a pack of Live which pack:

  ```text
  12 of its 14 sounds were not found. They belong to the pack "Tin Roof", which is in none of the folders you named that are there now.
  ```

- A valid file that plays no recordings, such as a synthesizer preset or a rack with a
  plug-in or nothing in it, gives `{ without: 'a preset of a synthesizer' }`. One that makes
  no instrument for another reason gives `{ refused }` with a sentence.
- A file made to be huge is refused: an `.exs` of more than 20,000 zones, and a rack with
  more than 100,000 samples, chains and devices, or elements nested more than 500 deep.

What a file asks for that is not played is in the instrument's `notes`. So is what its
drums end, as in `As its file says, "closed hat" stops "open hat".`

### A sound by its id, and files that are made here

In an `.sfz`, a `sample` can be the id of a library sound instead of a path:

```text
<region> sample=lib:4zoony6wai7d faded 882 offset=43956 end=131998 pitch_keycenter=c3 // Evening take at 1 s
```

The host is asked for the sound with that `id`, so it can be in any folder that was added.
`default_path` does not apply to it, and one file can mix paths and ids. After `//` comes
its name, for a person to read, and the answer uses it when the library has no such sound.

After the id can come what is done to the samples each time they are read, in this order:
`turned 300` flips the right side above 300 Hz, or all of it with 0, and `faded 882` fades
the last 882 frames. The recording stays as it is. Other programs do not know these ids.

[`make_instrument`](./sound-library.md#made-with-one-call) writes its files this way. Under
`<control>` they have `hint_as_written=1`: levels, tuning and keys are used as they stand,
when the file is read and when a piece plays it. `label_key36=kick` names the drum on a
key; with no such label it is an instrument with notes. `tune` and `amplitude` are what a
recording was corrected by, and `transpose`, `volume` and `pan` what was asked for. A drum
is never tuned, so there `transpose` and `tune` are both what was asked: whole half steps,
and the cents left over. `hint_rung=1` on a region says that earlier notes still sound in
its recording. The comment lines above, `// Weak: …` and others, hold what was said when it
was made, and are told again from there. An `.sfz` you write yourself can use the same
hints.

A held note that loops has `loop_mode=loop_continuous` on its region, with `loop_start`,
`loop_end` (the last frame of the stretch) and `loop_crossfade` in seconds.
`loop_mode=no_loop` on a region says its note should end with its recording, and under
`<global>` that all notes should.

### The note that is written is the note that is heard

A recording may have been put on the keys by ear. It then stays at its device's default
root, 60, or an octave off, since makers count octaves in two ways. So the whole
instrument is moved to where it sounds (`src/library/formats/heard-notes.ts`), and its
`notes` say so:

```text
Its recordings sound an octave under the notes that its file has them at, so all of it was moved down an octave: the note that is written is the note that is heard.
```

- It moves when at least half of the zones that follow the keys were heard at one
  distance from their roots, a whole number of semitones give or take 0.6, and fewer at any
  other. Only pitches heard surely count, and notes a person or model gave.
- It moves by any distance, not only octaves: a single G placed at root 60 becomes G.
- Low notes heard an octave up do not count; the higher half of the recordings decides
  the octave.
- Recordings layered over another one at its root do not count.
- Drums with a skin (toms, drums, percussion) are never moved down an octave. A kick is
  moved like anything else.
- Recordings at one root alone count only if they are a single note: fewer than four
  hits, or no longer than 15 seconds.
- Unpitched drums, and sounds that keep their pitch on every key, are not moved.
- At the ends of the keyboard a range that went to the end still does, and others are
  cut. A zone with no key left is left out, with a warning. A root past an end stays at the
  end, and its recording is tuned by the rest.
- Its id stays as the file says, so what a person said about it, and pieces that play it,
  still find it.

### What it is

An instrument has a family, as a sound has, or is a `kit` (`src/library/formats/family.ts`).
A word for it is looked for in its own name, then its sounds' names, then its folders,
nearest first, and last in what was heard. For files named by note, the name comes first.
The first word that fits what is on the keys is taken:

- Several drums are a kit, whatever its name says. If one kind of drum has more than
  three quarters of the keys, it is that drum.
- What has notes over more than 27 keys is no drum and no effect. "Triangle" is then a
  wave shape.
- What has notes is no drum because it sounds like one. "Boom" only says how a bass
  sounds when another word says it is one.

The last two do not hold against what a person or model said about most of its sounds.

### Files that are named by note

Files in one folder whose names differ only in the note, velocity and take make an
instrument with no file of its own (`src/library/sets.ts`, and
[sound-library.md](./sound-library.md#files-that-are-named-by-note)). Names count octaves
in two ways, so the octave is decided by, in order:

1. the root notes in the files, and what a person or model said, when more than half
   agree. Root 60 alone says nothing, since many programs write it by default;
2. the pitches heard, when at least three agree and they are half or more of all heard.
   For one octave two are enough in a set of three or four.

A recording heard at another letter than its name says is left out, with a warning. One
heard whole octaves off stays. When most were heard at other letters, the names are labels,
and there is no instrument.

### A few waves that go round

Some sets have one wave or a few per note, a few hundredths of a second long, looped while
the note is held. That is too short to hear a pitch, but the loop length gives it. So a
recording whose loop begins in its first tenth of a second and holds at most 13 waves of
its root is tuned by the loop length (`src/library/playable.ts`). One without a loop plays
once and is over before anyone hears a note.

### Recordings that stop while they sound

A piano note rings for half a minute, and not every maker recorded all of it. Some loud
notes stop after a few seconds, far from silence, and some recordings have a gap. Both are
fixed when a piece plays them (`src/library/ringing/`), and the files stay as they are:

- A gap is a run of zeros in all channels of 2 to 60 ms, with sound about as loud on both
  sides. It is skipped, with a 10 ms crossfade where the sides do not meet. A recording
  with more than one gap is left alone.
- A stop is an end where the note still sounds and was dying as usual. An end that was
  faded or damped is none. The ringing partials, up to 48, are read from the last moments
  of the recording, and each goes on at its own pitch. The recording crosses into them in
  its last 0.4 s.
- If the same key, or one within three semitones, has a longer recording, each partial
  fades and beats as it does there. Nothing of that recording is heard.
- Otherwise each partial dies by itself, slower and slower, as a string does, for 30 s at
  most. A bar or reed (a mallet, an electric piano) goes on at one speed.
- Left alone: kits, bowed and blown notes, loops, and what is not made of notes.

It runs once per recording, for the notes that need it. A note over before its recording
stops plays the samples of its file. The hiss of a recording ends where the recording does.
Measured on a free grand piano cut short, the level stayed within 2 dB of the uncut
recording 92 times in 100.

### Read again by a later version

A library keeps what it made of each file. `INSTRUMENT_VERSION` goes up when a file would
now come out differently. The next time a folder is read, instruments an older version made
are read again, and so is every file it could not read. An instrument whose file gives the
same zones keeps its id, and what a person said about it.

An instrument of files named by note is kept nowhere. It is put together when the library
opens, and its id comes from its zones. If a later version puts it at other notes, it is
another instrument: what was said about the old one does not carry over, and a piece that
plays it is told there is no such entry.

### Where its sounds are looked for

A sound named by its id is that sound, wherever it is now. For any other, a file says where
it was when the instrument was saved. The library of `@kieranklaassen/kkfonie-studio/node`
looks for it in this order, and only inside folders you added:

1. at its full path, if that is inside one of those folders;
2. beside the instrument, at the path from there;
3. at its path in its pack or library: from the folders above the instrument, nearest
   first, then from the top of every other added folder, then from any folder named like
   the pack;
4. anywhere by its name, if its size, or its length and rate, match.

If equally good matches hold different sounds, none is taken: a wrong note is worse than a
missing one. An instrument missing sounds is read again once they can be found, such as
when its pack's folder is added.

## Racks and presets of Live

Both are XML packed with gzip. An `.adg` holds a rack with its chains, and an `.adv` one
device. Drum racks, instrument racks and the two samplers (`MultiSampler`,
`OriginalSimpler`) are read, alone or anywhere in a rack. The XML is streamed, a document
type is refused, and only the five named entities and numeric ones are read.

### What plays

- Pads: a pad's key is 128 minus its `ReceivingNote`. Its device hears `SendingNote`, so
  the pad sounds as far from its recording as that note is from the root.
- Racks inside racks are followed. Key and velocity ranges are cut by the chains around
  them, levels multiply, and layers sound together.
- When chains or parts are soloed, only those sound. A chain whose `Speaker` is off does
  not, nor does a device (`On`) or a part (`IsActive`) that is off.
- A chain where a synthesizer or a plug-in makes the sound is left out and named. A
  plug-in of another maker has no `Device`: its own preset, `AuPreset`, stands in the
  chain. Devices beside a sampler are effects, and are named in plain words, such as a
  delay for `CrossDelay` (table in `src/library/formats/rack-played.ts`).
- Pads with the same `ChokeGroup` number end what the others still play, not their own
  sound. 0 is none. The chains and layers of one pad are one drum.
- The selector: what it lets through where it stands is read, and what it keeps out is
  named. Parts or chains that differ in nothing played, sit on separate selector ranges,
  and have sample names that differ only in a take number (`RR1`, `take 2`, `_3`) play in
  turn, and the answer says so.
- Pitch: `RootKey`, `Detune`, `TransposeKey` in semitones and `TransposeFine` in cents.
  At a `TuneScale` of 100 pitch follows the keys, at 0 it stays, and in between it follows
  by that much. Over 100 is read as 100.
- Level: the `Volume` of a part and a chain is a gain. A device's is in dB, counted from
  -12, its default. `VolumeVelScale` (0 to 1) becomes `rangeDb`, taken as a straight line.
- `SampleEnd` and the end of `SustainLoop` name the last frame, where a zone map names the
  one after it. `Mode` 1 loops forwards. `Mode` 2 loops back and forth, and is played
  forwards with a 20 ms fade where the file has none.
- The volume's attack and release, in milliseconds. An instrument has one of each, so
  where samples differ the middle value is taken. If the longest is over 50 ms and more
  than twice the shortest, the answer says so.

### Where the samples lie

`RelativePathType` says what a path counts from: 1 the preset, 5 a pack, 6 your own
library, 7 what comes with the program, 0 nothing. Type 6 is also tried from the preset's
folder. In older files the path is a list of folders, where an empty name is the folder
above. `SearchHint` and `Path` hold the full path on the computer where the rack was saved.
`LivePackName` is the pack's name; if empty, the pack is the folder of the full path the
shorter one counts from. `FileSize`, `DefaultDuration` and `DefaultSampleRate` tell two
files of one name apart.

### What is left out

Named in one sentence, what is heard most first: samples played backwards or stretched to
the tempo, a start, length or loop set on the device (`LoopModulators`), pitch that moves
more than a semitone per key, effects, filters, an envelope that falls while a key is held,
the pitch envelope, the oscillator beside the samples, distortion, notes doubled to both
sides (`SpreadAmount`), glide (`PortamentoMode`), loops of any other `Mode`, crossfades
between samples, pan, LFOs, and what key or velocity moves.

Not read, and not named: macros and return chains (what a macro moves is read as it
stands), `MidiCtrl`, `ReleaseLoop`, `KeyZoneShift`, a loop's own `Detune`, `NumVoices`, and
an envelope's `LoopMode`.

Not known, and read as described:

- What a `PlaybackMode` other than 0 is. Such a sample plays like the others, and the
  answer says so.
- How the drum sampler (`DrumCell`) names its samples. A rack with nothing else is
  refused with a sentence that says so.
- What `Panorama` values mean, and how `LoopModulators` values count. A loop's
  `Crossfade` is read as frames.
- How a path looks in a rack saved on Windows.
- What plug-ins other than `AuPreset` are called. One whose name starts with `Vst` or
  has `Plugin` in it is taken for one, and its `IsOn` is read.
- Whether these devices have these names: `ChannelEq`, `FilterEQ3`, `Delay`, `Echo`,
  `Chorus`, `Chorus2`, `Resonator`, `MxDeviceAudioEffect` and `MxDeviceInstrument`.

## Instruments of the sampler in Logic and GarageBand

An `.exs` file is a run of parts that ends exactly where the file ends. The format is not
documented, so this is what is read, in bytes from the start of a part, low byte first.

| In a head | What it is                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------- |
| 0         | The kind in bits 24 to 27: 1 a zone, 2 a group, 3 a sample. The low three bytes are 01 01 00      |
| 4         | The size of what follows these 84 bytes. With bit 31 of the number before it set, its low 15 bits |
| 16        | `TBOS`, or `JBOS` in files that have that bit set                                                 |
| 20        | The name, in 64 bytes                                                                             |

| In a zone  | What it is                                                                        |
| ---------- | --------------------------------------------------------------------------------- |
| 84         | Bit 0: it rings to its end. Bit 1: its pitch stays on every key. Bit 2: backwards |
| 85, 86     | The root, and the fine tune in cents                                              |
| 87, 88     | A place to the left or the right, and the level in dB                             |
| 90, 91     | The lowest key and the highest                                                    |
| 93, 94     | The lowest velocity and the highest                                               |
| 96, 100    | The first frame, and the one behind the last                                      |
| 104 to 112 | The start of its loop, the end, and the length of the fade                        |
| 117        | Bit 0: it goes round                                                              |
| 164        | The coarse tune in semitones                                                      |
| 172, 176   | Which group it is in, and which sample it plays, counted from 0                   |

| In a group | What it is                                                                |
| ---------- | ------------------------------------------------------------------------- |
| 84         | The level in dB                                                           |
| 86         | How many of its notes sound at once, as it seems: 1 on a guitar's strings |
| 88         | Groups with one number here stop each other. 0 is none                    |
| 89, 90     | The lowest velocity and the highest                                       |
| 157        | 1 for what plays when a key is let go                                     |
| 169        | The number of the controller that chooses the group. 0 is none            |
| 170, 171   | Where that controller has to stand for it                                 |
| 172, 173   | The lowest key and the highest                                            |
| 174        | The number of a guitar's string, or of one of several tempos              |
| 175        | The number of an articulation. 0 is none                                  |

| In a sample | What it is                                 |
| ----------- | ------------------------------------------ |
| 88, 92, 96  | Its frames, its rate and its bits          |
| 164, 420    | Its folder and its file, in 256 bytes each |

### What plays

- Level and tune are those of the zone and group together. Keys and velocities are the
  zone's, cut by the group's.
- Velocities nothing on a key covers go to the nearest layer: some old instruments leave
  out the hardest. Keys nothing covers have no zone, and
  [the sampler](./zone-sampler.md#what-plays) plays the nearest there.
- One way of playing per key: with nothing moved, a group sounds that its controller
  chooses at 0, or on a key with none the one it chooses lowest. Of groups with
  articulations, those with the lowest number sound. What was left out is named by group.
- One string per note: a guitar has most notes on several strings, each a group with its
  own number, and some sounds were recorded at several tempos the same way. On each key the
  group with the lowest number sounds.
- Groups apart from the rest: what plays on the most keys is how the instrument is played.
  Where that has nothing, another group can come in, such as a string that goes on or
  chords laid there to be at hand. When the rest was heard at its notes, such a group is
  left out, and named, if more of its recordings are heard at other notes than their own,
  or any of it is heard as several notes at once.
- Groups with the same number at byte 88 end what the others still play, but not their own
  notes, nor what others play on their keys. The file has no time for it.
- What plays on key release is left out and named.
- When every zone rings to its end, so does the instrument, for up to twelve seconds.
  When only some do, they end with the key, and the answer says so. They also do when one
  of them loops, or is in a group that plays one note at a time.
- The file has the full path of each sample. Where a folder in it has the instrument's
  name, the path from there is also tried beside the instrument's file.

Files marked `SOBT` or `SOBJ` have the high byte first. None was there to learn from. One is
read when every number in it makes sense that way, and refused otherwise.

### What is left out

Named: zones played backwards (they play forwards), groups that play one note at a time,
pan, and loops outside what their zone plays. A loop with nothing between start and end is
none.

Not known: what is in parts of kind 4 and 7 to 9, in most bytes of a zone and group, and in
what looks like envelopes, and none of it is read. A velocity-to-level figure is likely
among them. Takes in turn were in no file seen. How the sampler chooses a string or tempo
is unknown. Whether the sampler itself ends some piano notes where their zones end is not
checked: here they play on to the end of their loop. Some of those recordings have a run of
zeros where the zone ends, which is [fixed](#recordings-that-stop-while-they-sound). A
loop's fade is read as frames.

## Loops of Apple

A loop in a CAF file has the head `caff` and chunks with eight-byte sizes, as
[Apple's page on the format](https://developer.apple.com/library/archive/documentation/MusicAudio/Reference/CAFSpec/CAF_spec/CAF_spec.html)
says. Open samples (`lpcm`) are read: whole numbers of 8 to 32 bits and floats of 32 and
64, either byte first. A stretch can be read from the file's head and that stretch's bytes,
however long the file is.

Packed samples are not unpacked here. `packedSound` of `src/library/decode` says what
such a file holds: its own frames, and how many a decoder adds before and after (the
chunk `pakt`). What another program decodes is trimmed by that. If it gives another number
of frames, it is taken as it is and the markers are dropped.

Two `uuid` chunks make it a loop. Apple's page does not describe them. Both lie after the
samples, so they are only read with the whole file.

- `29819273-b5bf-4aef-b78d-62d1ef90bb2c`: a count, then pairs of texts, each followed by a
  zero byte. Read are `category` and `subcategory` (the kinds), `genre` and `descriptors`
  (tags, with the kinds), `beat count`, `time signature`, and `key signature` with
  `key type`. A key is read only with `major` or `minor`. The tempo is not there; it
  follows from the beats and the length.
- `0352811b-9d5d-42e1-882d-6af61a6b330c`: 20 bytes with a count at byte 16, then 12 bytes
  per hit: 1 in two bytes, two empty bytes, and the frame in eight, from the first frame
  of the sound. They are kept as `markers`, and nothing in the library uses them yet.

In an AIFF file the same is in three chunks: `basc` has the beats, key and meter, `cate`
what the loop is filed under, with a text in fifty bytes, and `trns` its hits.

Left out: the `midi` chunk, which some loops use for their notes, `info`, `mark`, `inst`
and `regn`, and what a loop says about the instrument it was made with. A loop that is notes
for one of the program's instruments is heard as it was recorded.

## Where this was learned, and what has not been tried

SFZ and Decent Sampler have published descriptions, and CAF has Apple's page. The rest
was learned from real files written by Live 8 to 12, Logic and GarageBand: more than a
hundred racks and presets, some sixty instruments and some 1,800 CAF files. No other
program's source was read. The tests use files written by hand from what was found.

The readers ran over one person's files of these three programs on a Mac, and the faults
found then were fixed. The fixed readers have not run over those files again. No file in
which one sound really ends another was at hand. The sound was not
compared by ear with the program that wrote the file.
