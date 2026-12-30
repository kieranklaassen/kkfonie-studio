# Your own sounds

You can play your own recordings, loops and sampler instruments in a piece. Name the
folder they are in, and `kkfonie-studio` listens to each file once. After that a piece can
ask for a sound in plain words and play it at its own tempo and key.

Your folders are only read. Nothing in them is moved, renamed or changed, and no sound is
copied. What is learned about them is kept in one folder of the library's own, and the
program sends none of it anywhere. An [MCP client](./mcp.md) is different: it passes each
answer, with your file names in it, to the model it works with.

[headless.md](./headless.md#install-it) says how to install the program. Every command
here is also a tool of the server, with underscores in its name.

## From a folder to a piece

Add a folder, search it, and play what you found:

```sh
kkfonie-studio add-sounds folder=~/Music/Samples
```

```text
"/home/you/Music/Samples" is in the library, with 1 instrument and 14 sounds, 3 loops among them. What they are: pluck 6, bass 2, ambience 1, hat 1, snare 1 and 3 more kinds.
14 files were read now, and none of them was known in this folder before. It took 4 s.
Passed over, so they are not in the library:
- 1 file, "Dusty Room/Old strings.nki". These are files of Kontakt, and only Kontakt opens them. Recordings that lie beside them as WAV, AIFF, FLAC or CAF files are read all the same.
- 1 file, "Dusty Room/Read me.txt". These are neither sounds nor instruments of a kind that is read here.
The folder was only read. Nothing in it was written, moved or copied.
sound_folders with {"in":"/home/you/Music/Samples"} tells what it has for a piece, by tempo, key and kind. find_sounds looks for one sound by what it is.
```

```sh
kkfonie-studio find-sounds text="dusty break" tempo=88 key="A minor"
```

```text
In the library:
- lib:vcd4gxtzuroc "Dusty break 92 bpm": beat, loop of 8 beats at 92 BPM, 5.2 s, fits the piece 4% slower, in "Dusty Room/Loops"

What comes with Kkfonie Studio:
- glitch-kit with the preset "Broken stream": instrument (drums), click, double, pop, crackle, pip, cut and 6 more
…
```

A piece names a sound by its id, `lib:` and twelve letters and digits, or by its name.
This one plays two sounds from the folder above. Put an instrument of your own, or any
pitched sound, in place of `Upright`, and a loop with a beat in place of
`Dusty break 92 bpm`. Save it as `window.json`:

<!-- example: examples/library/window.json -->

```json
{
  "piece": {
    "title": "By the window",
    "tempo": 88,
    "key": "A minor",
    "parts": {
      "piano": { "sound": "Upright", "role": "lead" },
      "break": { "sound": "Dusty break 92 bpm" },
      "bass": { "sound": "string-bass" }
    },
    "sections": {
      "A": {
        "bars": 4,
        "chords": "Am9 | Fmaj7 | Dm9 | E7sus4",
        "play": {
          "piano": "r:1 E4:.5 G4:.5 B4:2 | A4:1.5 G4:.5 E4:2 | r:1 F4:.5 A4:.5 E5:2 | D5:3 r:1",
          "break": { "hold": true },
          "bass": { "follow": "bass" }
        }
      },
      "B": { "like": "A", "play": { "break": { "cut": "0-4 4-6 0-2" } } }
    },
    "form": "A B"
  }
}
```

```sh
kkfonie-studio make-music window.json
```

```text
by-the-window@1 is made.
file: /home/you/songs/live-mix/by-the-window/by-the-window@1.wav
midi: /home/you/songs/live-mix/by-the-window/by-the-window@1.mid
picture: /home/you/songs/live-mix/by-the-window/by-the-window@1.png

filled in or mended:
- sections.A.play.break and sections.B.play.break: "Dusty break 92 bpm" is a loop: it holds 8 beats at 92 BPM and is cut at its hits to play at 88
…
```

The piano is eight files of single notes, put together by their names. In the first
section the loop plays whole at the tempo of the piece. In the second it is cut into
pieces by its beats. [Pieces](./pieces.md#a-cut) has everything you can do with either.

The folder on this page was made for it from sounds the program rendered, so your answers
will have other names. File paths are shortened, and `…` stands for lines left out.

## Adding a folder

| Input of `add_sounds` | What it is                                                                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `folder`              | Needed. The path of a folder, from the root or from your home folder (`~/Music/Samples`). Any other path starts where the program was started |
| `forget`              | `true` takes the folder out of the library. Its files stay as they are                                                                        |

- Add the folder that all your packs are in. Each pack can still be searched by its own
  name.
- The first time takes a while: about five minutes for 20,000 sounds. A command waits
  for all of it. A server call answers within 40 seconds and keeps reading; the same call
  again waits for the rest. What was read so far can already be found and played.
- You can stop it. What was read is kept, and the same command goes on from there.
- The folder is not watched. Add it again when something is new. A file whose size and
  time are unchanged is not opened again. A changed file is read again.
- A new version of the program may read a folder again when you next add it, because it
  hears or reads files differently. `sound_folders` says how many files that is and about
  how long it takes. What was said about a sound stays.
- A disk that is not connected takes nothing with it. Its sounds stay in the library and
  play again once it is back. Until then they come last in an answer.
- A folder that was moved is recognized when you add it at its new place, if 90 percent
  of its files are the same and its old place is gone. A copy is another folder.
- `forget` keeps what was said. Names, corrections and rejections come back when the
  folder is added again ([how](./report.md#where-a-rejection-is-kept)). `forget` takes out
  only a folder that was added, not one inside it.

`sound_folders` tells what there is. With `in`, a folder or a pack by its path or its
name, it lists the loops by tempo and key, the single sounds by kind, and the
instruments:

```sh
kkfonie-studio sound-folders in="Dusty Room"
```

```text
"/home/you/Music/Samples/Dusty Room" has 14 sounds, 3 loops among them, 1 instrument: pluck 6, bass 2, hat 1, beat 1, ambience 1 and 3 more.

Loops, by their tempo and key:
- 92 BPM in A minor (1): "Soft keys 92 bpm Am"
- 92 BPM, drums (1): "Dusty break 92 bpm"

What goes on, with no beat that is known:
- ambience (1): "Rain on the roof"

Single sounds:
- bass (2): "Upright C3 f" and "Upright C3 p"
- hat (1): "Closed hat"
…
```

A folder name is matched whatever its capitals, accents and signs. When several folders
have the name, all are searched, and `sound_folders` names them. When a sign is the only
difference, as in `C#` and `C`, the one written as you asked is meant.

### Folders that are looked for by themselves

`sound_folders` also lists these folders when they exist and are in no folder you added.
It only checks that they are there, and reads nothing in them until you add one.

| On a Mac                                    | Where                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| Splice                                      | `~/Splice`                                                               |
| The User Library and the packs of Live      | `~/Music/Ableton/User Library`, `~/Music/Ableton/Factory Packs`          |
| The Core Library of each Live               | `Contents/App-Resources/Core Library` in each Live under `/Applications` |
| Logic                                       | `~/Music/Logic Pro Library.bundle`, `/Library/Application Support/Logic` |
| GarageBand                                  | `/Library/Application Support/GarageBand`                                |
| Apple's loops, and those of your own        | `/Library/Audio/Apple Loops/Apple`, `~/Library/Audio/Apple Loops`        |
| Instruments of your own for Logic's sampler | `~/Music/Audio Music Apps/Sampler Instruments`                           |

| On Windows                             | Where                                                                            |
| -------------------------------------- | -------------------------------------------------------------------------------- |
| Splice                                 | `Documents\Splice` in the home folder                                            |
| The User Library and the packs of Live | `Documents\Ableton\User Library`, `Documents\Ableton\Factory Packs`              |
| The Core Library of each Live          | `Resources\Core Library` in each folder of a Live under `C:\ProgramData\Ableton` |

None are known on Linux.

### Folders that are refused

A whole disk, a whole home folder or anything that holds one, system folders, and the
folders the library and its instruments are kept in. Where programs keep their files,
such as `/Library`, `~/Library`, `/Applications`, `/opt`, `/tmp`, `C:\Program Files` and
`AppData`, only a folder inside is accepted.

```text
"/home/you" is a whole home folder. Name the folder your samples are in, such as ~/Music/Samples.
```

Inside a folder you added, a link is followed only if it stays inside. Nothing outside
the folders you named is ever opened.

## What is read

| Kind          | Endings                                                                                | What it needs                                                                                            |
| ------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Sounds        | `.wav`, `.wave`, `.bwf`, `.aif`, `.aiff`, `.aifc`, `.flac`, `.caf`                     | Nothing                                                                                                  |
| Packed sounds | `.mp3`, `.m4a`, `.aac`, `.ogg`, `.oga`, `.opus`, and a `.caf` whose samples are packed | ffmpeg. On a Mac without it `afconvert`, which every Mac has, unpacks all but `.ogg`, `.oga` and `.opus` |
| Instruments   | `.sfz`, `.dspreset`, `.exs`, `.adg`, `.adv`                                            | The recordings that they name, [in a folder that was added](#the-file-of-a-sampler)                      |

- WAV and AIFF files can hold whole numbers of 8 to 32 bits, or floats of 32 or 64. WAV
  files can also be A-law or mu-law, and RF64 and BW64 count as WAV.
- A sound has up to 32 channels and a rate from 1,000 to 1,048,575 Hz, and lasts ten
  minutes at most. With many channels or a high rate it must be shorter: 466 seconds in
  six channels at 48,000 Hz, 349 in eight, and 349 in stereo at 192,000 Hz. A sound file
  is 500 MB at most, and an instrument file 5 MB.
- What a file says about itself is read too: root notes, loop points, tempo, beats, key
  and text tags ([instrument file formats](./instrument-formats.md)).
- ffmpeg is looked for on the `PATH`, and in `/opt/homebrew/bin`, `/usr/local/bin` and
  `/opt/local/bin`. It, or `afconvert`, gets a copy of the file in a temporary folder that
  is deleted afterwards. No other program is started.

### What is passed over

The answer counts the files for each reason, names the first two and says what you can
do. To hear about the rest, add the folder they are in: it gets an answer of its own.

| What it is                                                                   | What is said                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A sample that Live has locked                                                | Only Live opens these samples, since it packed them in a way of its own. Export from Live what you want to use here, as WAV files.                                                                                                      |
| A pack of Live that is not installed (`.alp`)                                | These are packs of Live that are not installed. Open each of them in Live, which installs it, then look through the folder that it was installed in.                                                                                    |
| `.nki`, `.nkm`, `.nkb`, `.nkx`, `.ncw` and the like                          | These are files of Kontakt, and only Kontakt opens them. Recordings that lie beside them as WAV, AIFF, FLAC or CAF files are read all the same.                                                                                         |
| `.rx2`, `.rex`, `.rcy`                                                       | These are REX loops, which are not read here. Export them as WAV files from a program that plays them.                                                                                                                                  |
| `.sf2`, `.sf3`                                                               | These are SoundFonts, which are not read here yet.                                                                                                                                                                                      |
| A preset with no recordings in it                                            | These are presets with no recordings in them, such as those of a synthesizer or of plug-ins of other makers. There is nothing in them that can be played here.                                                                          |
| A packed sound, where nothing unpacks it                                     | Only ffmpeg reads files of this kind, and none was found on this computer. Install it, then look through the folder again.                                                                                                              |
| A file that lies only in a cloud                                             | These are only in a cloud, and to open them would fetch them. Have them kept on this computer, then look through the folder again.                                                                                                      |
| A sound of more than ten minutes                                             | These are longer than ten minutes, which is the most for one sound.                                                                                                                                                                     |
| A file over the size above                                                   | These are too large: the most is 500 MB for a sound and 5 MB for an instrument.                                                                                                                                                         |
| A link that leads out, or an `.sfz` or `.dspreset` that names a file outside | These lead out of the folder, or are SFZ or DSPRESET files that name a file outside it or by its whole path, and none of that is opened. Name a folder that holds both, and have such a file name its sounds from where it lies itself. |
| An `.sfz` or `.dspreset` with some of its sounds in the folder, others not   | These name a file outside the folder, or one by its whole path, and none of that is opened. Name a folder that holds both, and have such a file name its sounds from where it lies itself.                                              |
| A file that is damaged or cut off, or an instrument with nothing to play     | These could not be read. Each has its own reason beside it.                                                                                                                                                                             |
| A file or a folder whose name is not in UTF-8                                | Its name is not in UTF-8, as older programs leave one, so it cannot be opened here. Give it another name.                                                                                                                               |
| A file that went away meanwhile                                              | These went away or were changed while the folder was looked through. Look through it again.                                                                                                                                             |
| A name that begins with a dot                                                | These are hidden: their names begin with a dot, or a Mac has packed them beside the others.                                                                                                                                             |
| Anything else                                                                | These are neither sounds nor instruments of a kind that is read here.                                                                                                                                                                   |

An instrument with only some of its sounds outside the folder is still added, and listed
under "In the library, but without what lies outside of the folder:". The `.asd` file Live
keeps beside each sample, and a [`credit.txt`](#from-a-link), are not mentioned.

## What is worked out about a sound

```sh
kkfonie-studio describe-sounds sounds='["Dusty break 92 bpm","Upright"]' tempo=88 key="A minor"
```

```text
lib:vcd4gxtzuroc "Dusty break 92 bpm", in the library:
- kind: beat, by its name
- plays: as a loop, by its name
- beats: 8, by its name
- tempo: 92 BPM, by its name
- length: 5.2 s (stereo, 48 kHz, 24 bit, wav)
- level: -16.8 LUFS, -6.3 dB where it is loudest, peaks at -1.0 dB
- spectrum: centred on 329 Hz, with 87% under 150 Hz, 9.7% up to 2 kHz, 1.7% up to 8 kHz and 1.3% over that
- hits, on these of its 8 beats: 0 0.5 0.75 1 1.5 1.75 2 2.5 2.75 3 3.5 3.75 4 4.5 4.75 5 5.5 5.75 6 6.25 6.5 6.75 7 7.5 7.75
- goes: straight
- in a piece at 88 BPM in A minor: it holds 8 beats at 92 BPM and is cut at its hits to play at 88
- to play it: a part with {"sound":"lib:vcd4gxtzuroc"}, and in a section {"hold":true} to let it run, or {"cut":"0-4 0-4 4-8"} for pieces of it by its beats
- words: dusty, break, room
- lies in: "/home/you/Music/Samples/Dusty Room/Loops/Dusty break 92 bpm.wav"
…
```

One call describes one to six sounds. With the `tempo` and `key` of a piece it says what
has to be done to each. With a `tempo` it also says how the hits of a recording lie
against the beat:

```text
- beside the beat at 100 BPM: its 31 hits are 31 ms behind the sixteenths on the whole, with 64 ms between the early ones and the late ones, which stumbles beside a drum unless some of them are an echo
```

From more than 40 ms apart, with twelve hits or more, it says the take stumbles, and a
report on a piece with it beside a drum says it
[strays](./report.md#a-take-that-strays-from-the-beat). For a recording that is no loop,
one line says whether it keeps a beat of its own:

```text
- keeps a beat of its own: 84.1 BPM, nine of ten of its 32 hits within 12 ms
```

Tempos from 56 to 184 are tried, and it needs eight hits or more. A piece at that tempo
plays it as it is, and `"tight": 1` beside a cut lays it on the beat of any other tempo
([a cut](./pieces.md#a-cut)).

| Fact            | What it is                                                                                                                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| kind            | Its family, one of those below                                                                                                                                                                                           |
| plays           | Once, as a loop, or as a note that can be held, when its file has a loop in it. An ambience, a texture or a noise of 4 s or more goes on as long as wanted, with no beat                                                 |
| beats, tempo    | How many beats a loop holds, and how many go into a minute. A sound played once, such as a sung line, has a tempo only if its name or somebody says one                                                                  |
| key             | A root, and major or minor, of a sound with several notes or a loop named for one. When the mode is not known it says so: `C, major or minor not heard`. Drums have a key only when their file or name writes it in full |
| note            | Of a sound with one pitch. C4 is middle C, MIDI note 60                                                                                                                                                                  |
| length          | In seconds, with the channels, rate, bits and format. For a single sound also when it is loudest and when it is gone (40 dB down)                                                                                        |
| level           | Loudness in LUFS, the loudest 50 ms and the highest peak                                                                                                                                                                 |
| spectrum        | Where the middle of its energy lies, in Hz, which is how bright it is, and how the energy is spread                                                                                                                      |
| hits            | Where something is struck in it, counted in its beats                                                                                                                                                                    |
| goes            | For a loop with four or more strokes off the beat: straight, in triplets, or swung, with the `swing` to write beside it                                                                                                  |
| beside the beat | With a `tempo`, for what is struck eight times or more: how far its hits lie behind the sixteenths or triplets, and how far apart the early and late ones are                                                            |
| words           | From its name, its folders and its file, with the tags somebody added                                                                                                                                                    |
| in doubt        | What can hardly be true of it as it is labelled, such as a kick of nine seconds                                                                                                                                          |
| lies in         | Every place it lies in. A copy under another name is the same sound, and each name finds it                                                                                                                              |

The families are:

- drums: kick, snare, clap, rim, hat, cymbal, tom, shaker, percussion, beat (several
  drums together in one recording), kit (an instrument with a drum on each key)
- tuned: bass, piano, keys, organ, guitar, strings, brass, winds, mallet, bell, pad,
  lead, pluck, stab (a chord hit once), synth
- voice: voice, choir
- effects: riser, fall, whoosh, impact, noise, texture, ambience, foley (things handled:
  steps, doors, cloth), effect
- unknown

### How sure it is

Each fact says who says so:

| It says          | Where it comes from                                        |
| ---------------- | ---------------------------------------------------------- |
| as a person said | [A correction](#putting-it-right). It wins over all others |
| as a model said  | A correction too. Only a person's word wins over it        |
| as its file says | What its maker wrote into the file                         |
| by its name      | Its name and the names of its folders                      |
| by its sound     | What was heard in it                                       |

`perhaps` stands before what is less than 0.6 sure on a scale to 1. When two sources
disagree, both are shown: `keys, by its name (synth by its sound)`.

A name is read with its folders, and checked against the length of the sound, since a
loop lasts whole bars:

- A number in a name is a tempo when `bpm` stands beside it. Without `bpm` it is a tempo
  only if the sound lasts whole bars at it.
- A single letter is the root of a loop's key: `Soft keys 92 bpm A`. The notes heard
  decide major or minor, or it says `in A, major or minor not heard`. In drums a letter is
  no key. In a sound struck once it is the note, if that note is heard.
- A recording longer than 64 seconds loops only if its name or file says so.
- What is called a kick, snare, clap, hat or stab and lasts longer than ten seconds
  without looping is judged by the other words of its path, and carries a doubt.
- What the name and folders agree on wins over one word: `Brass rise` in a folder `Brass`
  is `brass`. `no`, `without`, `minus` and `less` say what is not in it:
  `Room tops 92 no kick` is no kick. What it is for wins over what it is made of:
  `String riser` is `riser`.

Check these by ear before you rely on them:

- anything told with `perhaps`;
- a key told `by its sound`: three in ten have other notes, also without `perhaps`;
- major or minor when the name has only the letter: one in seven is the other;
- the tempo of a loop in five or seven whose name has a number without `bpm`. Meters in
  names are not read;
- a loop of five, seven, ten or fourteen beats whose name says nothing about it. It is
  taken for a sound played once. `label_sound` with `"loop": true` and its `beats` fixes
  that;
- which of texture, noise, ambience, foley and effect a recording is;
- whether a sung verse in a folder of loops goes round.

Names from old sampler disks, with several shortened words and no spaces, say nothing
here, and the sound alone decides.

### How often it is right

In a blind check of 200 sounds drawn from one person's library of 20,868, the labels
agreed with what a language model said from the length and the path alone: the family for
96.5 percent, loop or played once for 95.5, the tempo for 97.9 and the key for 91.8.
Nobody listened to them. By sound alone, with no name, a file says much less: the family
was right for 44.9 percent of 247 test sounds, though loop or played once and the tempo of
drum loops were right for all of them. In a checkout of the repository,
`node scripts/measure-library.mjs` measures these sounds again in about a minute.

## Putting it right

```sh
kkfonie-studio label-sound sound=Upright family=piano name="Upright by the window" person=true
```

```text
It is kept as the word of the person, and this is different now:
- family: piano (before: bass, by its name)
- name: "Upright by the window" (before: "Upright"). No file is renamed
In the library it is now lib:frhzxzkxszvk "Upright by the window": piano, an instrument of 8 recordings, C2 to G5, in "Dusty Room/Upright"
```

| Input of `label_sound` | What it is                                                                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sound`                | Needed. One sound or instrument of the library, by its id, its name or its path                                                              |
| `name`                 | What it is called here, 120 letters at most. The file keeps its own name                                                                     |
| `family`               | One of the families above. One recording is never a `kit`                                                                                    |
| `loop`                 | `true` when it goes round, `false` when it is played once                                                                                    |
| `tempo`, `beats`       | 20 to 300 beats a minute, and 1 or more beats. One of the two gives the other from the length. If it rings on after its last beat, send both |
| `key`                  | `G minor`, `Bb`, `F# dorian`. It is kept as the major or minor key with the same notes, and the answer says so                               |
| `note`                 | The note it was recorded at: `A2`, `F#3`                                                                                                     |
| `tags`, `untag`        | Lists of words to find it by, and words to remove. 40 letters each at most                                                                   |
| `rejected`             | Why it should not be used again, 200 letters at most. No search offers it after that                                                         |
| `person`               | `true` when a person said it. Without it, it is kept as the word of a model, and the answer says how to make it the person's                 |

What you leave out stays as it is. `tempo`, `key`, `note` and `rejected` can be `null`,
which says there is none, or that the sound can be used again. In a terminal `note=null`
says it, and so does a file ([arguments](./mcp.md#arguments)). This is `no-note.json`:

<!-- example: examples/library/no-note.json -->

```json
{ "sound": "Soft kick", "note": null }
```

```sh
kkfonie-studio label-sound no-note.json
```

```text
It is kept as your word, and this is different now:
- note: none (before: G1, by its sound)
In the library it is now lib:zhr4xnfhqxxi "Soft kick": kick, one-shot, 0.9 s, in "Dusty Room/Drums"
```

`find_sounds` leaves out a rejected sound from then on, and says so, whose word it was and
how to take it back:

```text
1 was left out, because it was rejected: lib:susvjpndrhmw "Closed hat" (a model said "it is cut off too soon"). label_sound {"sound":"lib:susvjpndrhmw","rejected":null} offers it again.
```

A person's rejection is taken back with `keep_verdict` and `allow`, or with
`"rejected": null` and `"person": true`. `describe_sounds` still describes a rejected
sound, and a piece that names it still plays it. `keep_verdict` can reject many sounds at
once, such as a whole folder or what ships
([left out of every search](./report.md#left-out-of-every-search)). If the sound's folder
or instrument was rejected, `"rejected": null` alone does not bring the sound back, and
the answer says what does.

- A correction belongs to the sound, not its file. It holds after the file is moved or
  renamed, and in every copy.
- For an instrument you can only set `name`, `family`, `tags`, `untag` and `rejected`.
  Everything else is set per recording.
- Another `note` for one recording of an instrument put together by names makes another
  instrument with another id, and so does a new file in its folder. The old id leads to
  the new instrument, and corrections carry over, as long as the library's
  [`index.json`](#where-it-is-kept-and-how-to-throw-it-away) is there.
- Changing the file of an instrument that has its own file also makes another one. The
  old id then leads nowhere, and only a rejection carries over.

## Search in plain words

`find_sounds` searches the library first, then what was made here and what ships. Its
inputs are [in one table](./headless.md#find_sounds): `in`, `like` and `from=library`
keep it to your own sounds, and `tempo` and `key` are those of the piece. In `text` it
reads:

- What it is: a family or a word for one (kick, choir, rain), and any word of its name,
  folders or tags.
- How it sounds: warm, dark, bright, deep, dusty, punchy, dry, soft and gritty are
  measured against others of its kind. For `long`, `short`, `ringing`, `loud`, `quiet`,
  `bright`, `dark`, `soft`, `fast` and `slow`, what was measured counts first, and the name
  only when nothing was measured.
- How it is played or in what room: `plucked`, `muted`, `staccato`, `brushed`,
  `with a room`. That counts for more than a mood.
- Other words for the same: `plucked violin` finds `pizz`, `violin` finds a fiddle, and
  `drum machine` finds an `808`. The word itself comes first, then what means the same.
- A mood, only where somebody wrote it, or a word like it, into a name or tag: `sad`
  finds `Melancholy keys`.
- What should not be in it: `drum loop, no kick`, `without vocals`, `noise-free`.
- Its own name: the whole name, or three words of it, brings that sound first.
- The thing first: in `snare with a short room`, the snare is what you want.
- A kick, snare, `808` or sub is struck once unless you say `loop`, `roll`, `fill` or a
  tempo. A whole loop comes before its parts.
- Ask for one thing at a time: a drum loop in one call and a bass in the next.

A tempo and key that fit the piece count for more than a mood, and the instrument for more
than how it is played. What can be moved to the key comes before what is played once in
another key. A note in the words, as in `sub in F`, puts a bass at F first, but never makes
another instrument of it. A part plays a sound at any note, so a key in a part's words
only decides between two that are alike.

Without `text` it lists what you have of a `kind` or in a folder, or what ships of that
kind if you have none. Of takes that differ only in a number, letter or key at the end,
two at most stand among the first five, and a line says how many more there are:
`3 more takes with a higher "limit"`. `In the library, 5 of 16:` means five are shown of
sixteen that have every word these five have.

The first line says what is missing:

- `There is no "harp" in the library. The nearest in it:` Nothing is one, or is called one.
- `No "piano" in the library is called "felt" or anything like it. The nearest in it:` There
  are pianos.
- `No "shaker" in the library is a loop. The nearest in it:` There are single ones.
- `None of these is called "picking" or anything like it. In the library:` Another one is,
  further down or left out.
- `Nothing has to do with "swing". In the library:` No sound of any kind is called so.
- `Nothing in the library is called "french horn", and what is called "horn" does not tell which one it is.`
  The nearest follow, and one may be it.
- `There is no "door" in the library. Nothing in the library comes near to it.` No nearest
  are shown. Something only named after it, as a song after a train, stands under
  `Only called so in the library:`.

When the kind of one sound in ten or more is unknown, the line says so:
`There is no "piano" in the library as far as is known: nothing tells what 44 of its 79 sounds are.`
While a folder is still being read, it says `what was read of the library so far`.

```sh
kkfonie-studio find-sounds text="church organ" from=library
```

```text
There is no "organ" in the library.

The nearest in the library:
- lib:frhzxzkxszvk "Upright by the window": piano, an instrument of 8 recordings, C2 to G5, in "Dusty Room/Upright"
- lib:5zvuemg43n66 "Soft keys 92 bpm Am": keys, loop of 16 beats at 92 BPM in A minor, 10.4 s, in "Dusty Room/Loops"
- lib:tytojabmjgre "Upright C3 f": bass, one-shot at C3, 3.6 s, plays C1 to C5, a recording of the instrument Upright by the window, in "Dusty Room/Upright"

Nothing has to do with "church".
…
```

How well it finds your sounds depends on how they are named. On 60 requests against
1,674 sounds of one person, the first answer was what was asked for 38 times, and one of
the first five 45 times.

## Instruments out of recordings

An instrument is played by notes, and a kit by the names of its drums, like those that
ship. There are three ways to make one: a call of `make_instrument`, files with notes in
their names, and the file of a sampler. In a piece its `params` are those of
[`zone-sampler`](./zone-sampler.md#parameters).

### Made with one call

`make_instrument` makes a kit, or an instrument with notes, out of recordings in the
library, whatever they are called and wherever they are. They stay where they are: what
is made is a file that names each by its id. This is `kit.json`, with drums from two
folders:

<!-- example: examples/library/kit.json -->

```json
{
  "name": "attic machine",
  "drums": {
    "kick": { "sound": "BD 04", "tune": 2 },
    "snare": ["SD 1", "SD 2"],
    "clap": "CP 1",
    "closed hat": ["CH 1", "CH 2", "CH 3"],
    "open hat": "OH 1",
    "crash": "CY 1"
  }
}
```

```sh
kkfonie-studio make-instrument kit.json
```

```text
"attic machine" is made: a kit of 6 drums out of 9 recordings, which stay where they are (attic machine@1, lib:hhlstqvdqnne).
- kick: "BD 04" (tune 2)
- snare: "SD 1" and "SD 2" in turn
- clap: "CP 1"
- closed hat: "CH 1", "CH 2" and "CH 3" in turn. It stops the open hat
- open hat: "OH 1"
- crash: "CY 1"
- weak: kick, clap, open hat and crash have one recording each, so every stroke of them is the same. A list of recordings is taken in turn.
- levels: Beside the kick, as loud as the ear has them: snare -3.5 dB, clap -5.3 dB, closed hat -14.9 dB, open hat -5.3 dB, crash 0.5 dB.
- note: The kick is heard as A1, 9 cents over it: "tune": 1.91 puts it there.
- to play it: a part with {"sound":"attic machine"}, and in a section {"steps":{"kick":"x... x...","snare":".... x..."}}
- its file: "/home/you/.live-mix/instruments/attic machine@1.sfz"
- a change to it: {"from":"attic machine","change":{"drums":{"snare":{"level":-2}}}}, which makes the snare 2 dB softer
```

| Input of `make_instrument` | What it is                                                                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                     | Needed for a new one: what a piece calls it, 60 signs at most. The name of something that ships, or of a sound made here, is refused             |
| `drums`                    | A kit: each drum with a recording, or a list of them                                                                                             |
| `notes`                    | An instrument with notes: each key (`E2`, `F#3`, `Bb4`) with a recording or a list of them. Or a list of recordings alone, whose notes are heard |
| `of`                       | One recording in which somebody plays single notes, by its id or name                                                                            |
| `stops`                    | Which drums of a kit end which: `{"ride": ["open hat"]}`. Left out, a closed hat and a pedal hat end the open one. `{}` is for none              |
| `loop`                     | `false` keeps held notes from looping. Left out, what is bowed, blown or sung by its name loops, and with `true` whatever was held               |
| `from`                     | One made like this, by its name, a version (`attic machine@1`) or its id. Alone, it describes it                                                 |
| `change`                   | What should differ from the one in `from`: `drums`, `notes`, `stops` or `loop`, and in them only what changes                                    |
| `check`                    | `true` tells what would come of it and keeps nothing. With `from` alone, it checks that instrument again with what the program knows today       |

You need exactly one of `drums`, `notes`, `of` and `from`. A recording is its id or name,
or an object:

| Of a recording | What it is                                                                                                                         |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `sound`        | Needed. Its id or name                                                                                                             |
| `from`, `to`   | The part of it that is played, in seconds                                                                                          |
| `strength`     | The strokes it is for, as the softest and the hardest: `[90, 127]`, from 1 to 127                                                  |
| `tune`         | -24 to 24 half steps. `0.1` is 10 cents                                                                                            |
| `level`        | -48 to 24 dB, on top of the level it is evened out to                                                                              |
| `pan`          | -1 to 1, from left to right                                                                                                        |
| `loop`         | For a note: `false` to end with its recording, `true` to look for a place to loop. It wins over the `loop` of the whole instrument |

- Drum names are those of [a pattern](./pieces.md#the-drums-of-a-kit), with all their
  other words. Any other name, such as `door`, is a drum of its own, and a pattern uses it
  by that name. A name one letter from a known drum is refused. A key such as `C2` or `36`
  is no drum name.
- Several recordings of one drum or key play in turn. When some are 6 dB or more softer
  than others, those are for softer strokes. `"strength": [1, 127]` on each makes them
  play in turn at one level.
- A key plays up to the middle between it and the next key. The first and last go an
  octave further.

What is fixed is told. A note 1 to 60 cents off its key is tuned. Notes are brought to one
loudness, or to a slope of at most a quarter of a dB per half step, and none is turned up
by more than 24 dB. The drums of a kit keep their recorded levels beside each other. Silence
before a stroke is cut. An end that still sounds is faded over 20 ms. When the left and
right side cancel each other, one is flipped.

For a kit it says how loud each drum is beside the kick, and which note the kick is.
`weak` lists what only another recording fixes: one recording for every stroke of a drum, a
note that cannot be told, one that rings much shorter than its neighbours or stops dead, keys
more than nine half steps apart, or a recording turned up so far that its noise comes up.
When a quarter or more of the keys lean 9 dB or more to one side, it says which, and gives
the fix: `{"device": "utility", "params": {"width": 0}}` among the part's `effects`.

A struck or plucked note rings on past the end of its recording when the instrument's
name, or its recordings' names, say it is a piano, guitar, bell or the like, or when it is
6 dB softer by then. A recording where a finger came off the key, so the note is 18 dB
softer within a quarter of a second, is told with the change that fixes it, such as
`{"E2":{"to":1.3}}`.

#### Out of one recording

`of` finds the strokes in a recording of single notes. If you record one for this, let
each note ring out before the next.

```sh
kkfonie-studio make-instrument name="evening piano" of="Evening take"
```

```text
"evening piano" is made: an instrument of 3 keys out of 6 strokes of one recording, "Evening take", which stays as it is (evening piano@1, lib:dfp5ycgx43ln).
- keys: C3 (soft and hard), Eb3 (soft and hard), F#3 (soft and hard). It is played from C2 to F#4
- put right: On C3, Eb3 and F#3 the softer recordings are for soft strokes and the harder ones for hard strokes, 10 dB apart as they were played. With "strength":[1,127] on each they are played in turn.
- to play it: a part with {"sound":"evening piano"}, and in a section {"notes":"C3:1 Eb3:1"}
- a note lasts as long as its recording: 2 s. One that stops while it sounds rings on from there
- from pp to ff: 10 dB by its recordings. A part plays it so with "range":10
…
```

It takes strokes of 0.22 s or longer with a note it can tell, up to four per key. A stroke
cut before it is 6 dB softer must last 0.4 s.

- Of the strokes that stand alone, the room 15 dB or more under them in their first half
  second, the longest are taken. A stroke that slides into its note gives way to one that
  does not.
- A note ends where the same note is struck again. A key whose strokes are all struck
  again, as in a roll, is named.
- A key gives way to a better one up to four half steps away, when its own strokes are
  covered by what rang before, slide or stop at once.
- A note stopped while it rang plays up to there, and rings on.
- A bowed, blown or sung note begins where its tones come up, and loops in its steady part.
- What it leaves out it tells, with the time and the reason: a note five half steps or
  more from every key, noise before the first note, steps and hands after the last one.

A recording with several notes at once is refused. So is a drum loop, with the drums heard
in it and the call that makes a kit of the strokes that stand alone. In a loop the snare
must be one of the loudest strokes and come again half a bar or a bar later. A loop whose
snare is struck once gives a kit without one, and toms are always left out. Listen to a
kit made this way before you use it.

#### Notes that are held

A bowed, blown or sung note lasts as long as a piece holds it. In each new recording of
such a note, a stretch of 1 to 10 seconds is looked for in its first 16 seconds, after it
has spoken and before it is let go, where both ends match in level, overtones and pitch.
The end crossfades into the start over 0.06 to 2 seconds. Where no stretch fits, the note
ends with its recording, and the answer says so:

```text
"old viola" is made: an instrument of 5 keys out of 5 recordings, which stay where they are (old viola@1, lib:23jq447o7v7y).
…
- C3, G3 and E5 go round in their recordings, so a note of them lasts for as long as it is held. A4 is over after 5.2 s and D4 after 6.6 s: a recording of each that is held more steadily can go round
```

- Whether a note is held is told by the instrument's name, or those of its recordings and
  folders. Struck and plucked notes are not looked at. When no name says it,
  `"loop": true` in a change looks anyway.
- `"loop": false` keeps all notes, or one key's, from looping. `null` in a change undoes
  that.
- An instrument made before notes could loop stays as it is until `"loop": true` in a
  change.
- A released key keeps looping while it fades.
- A piece that holds a note longer than its recording lasts is told so.
- A long bowed, blown or sung note swells to its middle and falls again, whatever its
  recording does. With `"feel": {"shape": 0}` on its part ([feel](./pieces.md#feel)) it
  stays level.

#### Versions

A change makes the next version. Nothing is overwritten:

```sh
kkfonie-studio make-instrument from="attic machine" change='{"drums":{"clap":{"level":3.3},"crash":null}}'
```

```text
"attic machine" is changed: a kit of 5 drums out of 8 recordings, which stay where they are (attic machine@2, lib:idn7bbbi6ytl). What was made with attic machine@1 plays that as before.
- changed: clap has {"level":3.3}, crash is taken away
…
```

- `null` removes a drum, a key or a setting of a recording. A `level` or `tune` is the new
  value, not a step: a clap at 3.3 that should be 2 dB softer gets 1.3.
- `null` for `loop` looks for a place to loop again.
- The name means the newest version, and `attic machine@1` the first. A piece keeps the
  version it was made with, and gets the newest when a change names the instrument again.
- Another `name` beside `from` makes a new instrument, and the old one stays.

#### What it refuses, and what it needs

- A loop, a recording with six strokes or more, or one longer than 20 s for a drum or 60 s
  for a note is refused, with a stretch of it that would do. With `from` or `to` it is
  taken as it is.
- 128 drums or keys at most, with 32 recordings each, and 512 in a list without keys.
- An instrument holds no sound. If a recording is gone, a piece that plays the instrument
  is refused with the name and place of that recording. It plays again once it is back.

### Files that are named by note

Files in one folder whose names differ only in the note, the loudness and the take make an
instrument:

```text
Upright C3 p.wav   Upright C3 f.wav   Upright G3 p.wav   Upright G3 f.wav   …
Glass bowl A4 v1 1.wav   Glass bowl A4 v1 2.wav   Glass bowl A4 v2 1.wav   …
```

- The note is a letter with its octave: `C3`, `F#3`, `Bb3`. A key number such as 48 is
  not read. It needs three different notes at least.
- Loudness is `p`, `mf`, `f`, or `v1`, `v2`, `v3`. The layers share the velocities evenly.
- Takes of one note play in turn.
- Each recording plays the keys up to the middle between its note and the next, and an
  octave past the last one.
- Programs count octaves in two ways. The root notes in the files, or what is heard,
  decide which, and the answer says so when it is not the usual one.
- A recording heard at another note than its name says is left out, and named.

### The file of a sampler

| File                           | What is taken from it                                                                               | More                                                                                                     |
| ------------------------------ | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `.sfz`                         | Regions with their keys, velocities, tuning, level, loops and takes, and the attack and the release | [SFZ](./instrument-formats.md#sfz)                                                                       |
| `.dspreset`                    | The same                                                                                            | [Decent Sampler](./instrument-formats.md#decent-sampler)                                                 |
| `.adg`, `.adv` of Live         | The recordings of its samplers and drum pads, their keys, layers, tuning and envelope               | [Racks and presets of Live](./instrument-formats.md#racks-and-presets-of-live)                           |
| `.exs` of Logic and GarageBand | Zones and groups with their keys, velocities, tuning and level                                      | [Instruments of the sampler](./instrument-formats.md#instruments-of-the-sampler-in-logic-and-garageband) |

An `.sfz`, `.adg` or `.exs` can say which of its drums end which, as a closed hat ends the
open one, and [a piece](./pieces.md#the-drums-of-a-kit) does what it says. Filters,
effects, what a wheel or pedal moves, and devices beside a sampler in a rack are left out,
and `describe_sounds` says what was left out.

An `.sfz` is a text file you can write yourself, and other samplers open it. This one,
`Upright.sfz`, is in the folder `Dusty Room`:

```text
<control> default_path=Upright/
<global> ampeg_release=0.6

<group> hivel=79
<region> sample=Upright C3 p.wav pitch_keycenter=c3 lokey=c2 hikey=e3
<region> sample=Upright G3 p.wav pitch_keycenter=g3 lokey=f3 hikey=a3
<region> sample=Upright C4 p.wav pitch_keycenter=c4 lokey=a#3 hikey=c5

<group> lovel=80
<region> sample=Upright C3 f.wav pitch_keycenter=c3 lokey=c2 hikey=e3
<region> sample=Upright G3 f.wav pitch_keycenter=g3 lokey=f3 hikey=a3
<region> sample=Upright C4 f.wav pitch_keycenter=c4 lokey=a#3 hikey=c5
```

```sh
kkfonie-studio add-sounds folder=~/Music/Samples
kkfonie-studio describe-sounds sounds='["Upright"]'
```

```text
lib:tugonfso36zd "Upright", in the library:
- kind: perhaps bass or piano, by its name
- made of: 6 recordings from C3 to C4, put together by its .sfz file, 2 layers from soft to loud
- notes: C2 to C5
- a note lasts as long as its recording: 3.6 s. One that stops while it sounds rings on from there, where it is 6 dB softer by then
- from pp to ff: 28 dB by its recordings and its file. A part plays it so with "range":28
- dies away over 0.6 s once let go
- to play it: a part with {"sound":"lib:tugonfso36zd"}, and in a section notes: "C4:2". Its "params" are those of zone-sampler
…
```

- An `.sfz` or `.dspreset` names its recordings relative to itself, and only inside the
  folder that was added. A rack or an `.exs` has full paths, which are followed into any
  folder that was added. If nothing is there, the recordings are looked for beside the
  file, in the pack it names, and by name
  ([in this order](./instrument-formats.md#where-its-sounds-are-looked-for)).
- An `.sfz` can name a sound by its id instead of a path, and that sound can be in any
  folder ([how](./instrument-formats.md#a-sound-by-its-id-and-files-that-are-made-here)).
- What is not found is said, and for a rack of Live which pack to add:

  ```text
  12 of its 14 sounds were not found. They belong to the pack "Tin Roof", which is in none of the folders you named that are there now.
  ```

  The instrument has the two that are there. If nothing is found, there is no instrument.

- A file that plays every recording of a set named by note replaces that set.
- When the file changes so that something else plays, it is another instrument with
  another id, and the old id leads nowhere.
- An instrument whose file has it an octave off is moved to the notes that are heard
  ([when](./instrument-formats.md#the-note-that-is-written-is-the-note-that-is-heard)).

### What is done to the recordings

An instrument is evened out as it loads, whether names or a file made it. One
[made with one call](#made-with-one-call) has its levels, tuning and starts in its file,
and those are used as they are. The files on disk stay as they are.

- Notes are brought to one loudness, and none is turned up by more than 24 dB. A slope
  from low to high of up to 0.25 dB a semitone is kept. A note struck twice as hard is
  9 dB louder.
- A note heard 4 to 60 cents off is tuned.
- Silence before a note is cut. A note that is slow to speak starts earlier, so it speaks
  on the beat.
- Short notes with fewer than four takes play in turn with those of neighbours within five
  semitones.
- A struck or plucked note rings on where its recording stops while it still sounds, and
  a short gap in a recording is closed
  ([how](./instrument-formats.md#recordings-that-stop-while-they-sound)). A bowed, blown or
  sung note ends with its recording unless its file loops it.
- Bowed, blown and sung notes swell as the piece asks, and can be slurred.
- After release a note dies away over 0.12 s for an organ, 0.35 s for a piano, 0.7 s for
  strings, 3 s for a mallet and 8 s for a bell, and over half a second when its family was
  only guessed. Short notes ring out for 4 s. The sampler file's release wins over this, and
  `"params": {"release": 2}` on the part wins over both.

Drums, and whatever does not follow the keys, play as recorded. So do the levels and tuning
of an instrument with several recordings per note, or whose notes are parts of one
recording.

### One sound by its notes

Any single pitched sound can play notes too: `"glass": "A4:1 C5:1 E5:2"`. It plays faster
for a higher note and slower for a lower one, so an octave up lasts half as long
([how far it goes](./pieces.md#what-a-part-can-play)).

## A loop in a piece

A loop is held (`{"hold": true}`) or cut (`{"cut": "0-4 4-6 0-2"}`), and plays at the
tempo of the piece either way:

- Its tempo can go from 80 to 133 percent of its own, so a loop at 92 plays from 74 to 122.
  Half and double count as the same tempo when that is nearer. Within half a percent it
  plays as it is.
- What is struck is cut at its hits, and each hit plays on from there as it did. Made
  shorter, it breaks off right before the next hit. Made longer, it goes back once by the
  missing amount, with a joint of 12 to 30 ms. What is bowed, blown, sung or held is
  stretched whole.
- Its key moves to that of the piece the shortest way, by six semitones at most. A minor
  and C major count as one. Drums stay as they are. When the key of a loop is unknown, or
  told with `perhaps`, its pitch is left alone, and the answer says so. When only its root
  is known, it takes the mode of the piece.
- Without a known tempo it is taken to hold as many beats as fit the piece best, and the
  answer says so.

Hits land within 0.02 ms of their place between 0.8 and 1.25 of the loop's own tempo.
Where the loop goes back, a held tone can be off pitch for the moment of the joint, and a
recorded loop can have a short dip or bump right before the next hit. A soft note right
before a hit can be cut off when the loop is made shorter, or play twice when it is made
longer.

What cannot fit is refused with the tempos that would, and a way to play it anyway.
`find_sounds` with the piece's `tempo` lists loops that fit first. This is the loop at 92
in a piece at 140:

```text
- sections.A.play.break: "Dusty break 92 bpm" does not fit: read as 8 beats at 92 BPM; even as 16 beats it is at 184 BPM and would have to slow by 24 percent for 140; one from 105 to 175 BPM would fit. {"cut": "0-16", "speed": 0.76} plays it
```

## From a link

`fetch_sounds` downloads one sound, or an archive with a whole library, and adds it:

| Input of `fetch_sounds` | What it is                                                                                                 |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| `link`                  | Needed. It begins with `https://`. It is kept and told nowhere, since such a link can be a key to the file |
| `name`                  | Needed. What it is called from then on. A tempo and a key in it are read: `Felt chords 84bpm Dm`           |
| `library`               | `true` for an archive: `.zip`, `.7z`, `.tar`, `.tar.gz` or `.tar.xz`                                       |
| `page`                  | The page where its makers publish it                                                                       |
| `credit`                | What they ask to be said, 500 letters at most. Every report of something that is made with it repeats that |
| `stop`                  | `true` ends the download that is going on under this `name`. The rest is sent as it was                    |

- It goes into `Fetched sounds` or `Fetched libraries/<name>` in the output folder
  ([what is kept](./headless.md#what-is-kept-and-where)). These are library folders like
  any other, and nothing in them is overwritten.
- A sound can be 100 MB and ten minutes, or
  [less with many channels or a high rate](#what-is-read). An archive can be 4 GB with
  100,000 files at most, and unpacked at most ten times its size and 1 GB. A server that
  sends less than 60,000 bytes a minute is not waited for.
- Only the public internet. A link to this computer or its network is refused. It may
  redirect five times. No proxy is used, so behind one it reaches nothing.
- A page that needs a sign-in does not work. Save the file with a browser, and add its
  folder.
- `credit.txt` beside the files has the page and the words. One you write by hand counts
  as well, for everything in its folder and below:

  ```text
  Kettle Choir is from https://example.org/kettle-choir
  Wherever it is heard, say: Kettle Choir by its makers, CC BY 4.0
  ```

  What is to be said stands on one line that begins with `Wherever it is heard, say: `, word
  for word. A file without such a line asks for nothing, and no answer tells of that.

Through the server it goes on after 40 seconds, as reading a folder does. The same call with
`"stop": true` ends it.

## Sounds from Splice

Splice has a server of its own for agents, `https://mcp.splice.com/mcp`. Each person adds
it to their client and signs in there with their own account. Kkfonie Studio has no part in
that: it never asks for a password and has none of the credits. In Claude Code:
`claude mcp add --transport http splice https://mcp.splice.com/mcp`.

1. What you already have is in `~/Splice` on a Mac and `Documents\Splice` on Windows, and
   is paid for. Add that folder first.
2. Searching costs nothing: `describe_a_sound` takes plain words, and
   `find_similar_sounds` and `find_compatible_sounds` go on from a sound that was found.
3. Downloading costs one credit the first time and nothing after, and needs a paid
   membership. `download_asset` gives a link that works for a short time.
4. `fetch_sounds` takes that link right away. Keep the tempo and the key in the `name`.

By its terms, sounds may be used in music, films and games, also after the membership has
ended. They may not be handed on alone, and no model may be trained on them. The terms are
Splice's, and can change. So can its server, which is new and which Splice calls a trial.

## Where it is kept, and how to throw it away

In `~/.live-mix/library`, or in `library` under the folder `LIVE_MIX_HOME` names:

| File               | What is in it                                                                 | Without it                                  |
| ------------------ | ----------------------------------------------------------------------------- | ------------------------------------------- |
| `index.json`       | Every sound with its place and what was heard in it. No sound                 | Name the folders again, and it is made anew |
| `folders.json`     | The folders that were named, with what the `credit.txt` files in them ask for | Name the folders again                      |
| `corrections.json` | What people and models said                                                   | It is gone. Nothing can make it again       |

To throw it all away, delete the folder `library`. No sound is in it, and none is touched.

Beside it is the folder `instruments`, with one file per version of an instrument
[made with one call](#made-with-one-call): `attic machine@1.sfz`. These hold no sound
either, and nothing can make them again. They stay when `library` is deleted, and play
again once the folders of their recordings are added again. You can open one and change
it: a copy with the next number in its name is the next version.

A damaged file in it counts as not there, and no answer says so. Before a new file is
written in its place the old one is set aside, as `index.unread-1.json` for the first. So
if corrections seem gone, look for `corrections.unread-1.json`. A file a newer version
wrote is refused with a sentence, and left as it is.

Several programs can have one library open. One of them reads folders at a time, and the
others are told so.

## From code

Save this as `own-sounds.ts` in the folder [the package is installed in](./headless.md#install-it),
and run it there with `node own-sounds.ts ~/Music/Samples` (Node 22.18 or later):

<!-- example: examples/headless/own-sounds.ts -->

```ts
// A person's own sounds from a program: a folder is read, searched for a loop,
// and the loop opened as samples.
//
//   node own-sounds.ts ~/Music/Samples

import { DiskLibrary } from '@kieranklaassen/kkfonie-studio/node'

const [, , folder = '~/Music/Samples'] = process.argv

const library = await DiskLibrary.open()
try {
  // Files that have not changed since the last time are not opened again.
  const { sounds, instruments, read, passed } = await library.add(folder)
  console.log(`${sounds} sounds and ${instruments} instruments, ${read} files read`)
  for (const { count, said } of passed) console.log(`${count} passed over: ${said}`)

  // The best first. `meets` says how well one is what was asked for: under 0.5 it hardly is.
  const { hits } = await library.search({ text: 'dusty break', piece: { bpm: 88 }, limit: 5 })
  const [best] = hits.filter(({ meets }) => meets >= 0.5)
  if (best?.entry.type === 'sound') {
    const { id, name, tempo, beats } = best.entry
    console.log(id, name, best.why.join(', '))
    // What is known says where it is from, and how sure it is from 0 to 1.
    if (tempo) console.log(`${tempo.value} BPM, from the ${tempo.from}, sure to ${tempo.sure}`)
    if (beats) console.log(`${beats.value} beats`)
    const { channels, sampleRate } = await library.audio(id)
    console.log(`${channels.length} channels of ${channels[0].length} samples at ${sampleRate} Hz`)
  }
} finally {
  await library.close()
}
```

### In Node

`DiskLibrary` of `@kieranklaassen/kkfonie-studio/node` is what the tools run on:

| Method                                 | What it takes and gives                                                                                                                                                                                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DiskLibrary.open(options?)`           | Opens the library of this computer, or starts it. `home` is where it is kept, `workers` who reads the files, `ffmpeg` its full path, or `null` to start no other program                                                                                  |
| `add(folder, { onProgress, signal }?)` | Reads a folder. Gives a `ScanReport`: `folder`, `sounds`, `loops`, `families`, `instruments`, `away`, `known`, `read`, `again`, `changed`, `anew`, `passed`, `seconds`                                                                                    |
| `folders()`                            | Each folder with how much is in it, whether it is `there`, and how many files are `waiting` to be read                                                                                                                                                    |
| `roots()`                              | The same folders by where they are and how far they were read: `id`, `path`, `name`, `lookedMs`, `scanning`, `waiting`, and `there` as it was at the last look. It reads nothing on disk                                                                  |
| `forget(folder)`                       | Takes one out                                                                                                                                                                                                                                             |
| `refresh()`                            | Takes in what another program wrote meanwhile                                                                                                                                                                                                             |
| `search(query)`                        | `{ hits, unused, asked, lacks, scan }`. `scan` is there while something is still to be read                                                                                                                                                               |
| `get(id)`                              | A sound or an instrument, or `undefined`                                                                                                                                                                                                                  |
| `rejected()`                           | What should not be used again, as somebody said. A search has it too                                                                                                                                                                                      |
| `allowed()`                            | What a person said can be used, mostly something that had been turned down                                                                                                                                                                                |
| `known(place)`                         | The id of the sound at one of an entry's `places`, as long as the file there is the one that was read                                                                                                                                                     |
| `missing(id)`                          | Why it cannot be played now, in a sentence, with others like it. `null` when it can                                                                                                                                                                       |
| `audio(id)`                            | The samples of a sound, as they were recorded                                                                                                                                                                                                             |
| `credit(id)`                           | What its makers ask to be said                                                                                                                                                                                                                            |
| `correct(id, correction)`              | Says what it is: `by`, which is `'person'` or `'model'`, and any of `name`, `family`, `loop`, `note` (a MIDI note), `key` (`{ root, mode }`), `tempo`, `beats`, `tag` and `untag` (two lists) and `rejected`. `null` says that there is none              |
| `instruments`                          | The instruments made here: `folder` is where their files are, `named(name)` is the newest version of a name or the one it ends with, `byId(id)` the one an entry is. `text(version)` gives the text of a file, and `keep(name, text)` writes the next one |
| `close()`                              | Ends what goes on and lets go of the files                                                                                                                                                                                                                |

Each fact of an entry has its source, as `{ value, from, sure }`: its `family`, `loop`,
`note`, `key`, `tempo`, `beats` and, if it was turned down, `rejected`, with the reason in
`value`. `also` beside them is what another source said and was not believed. A `tempo`
can stand on a sound whose `loop` is `false`, so check both when you want a loop. When the
root of a key is known and its mode is not, `key` is `null` and `keyRoot` has the root, 0
for C.

A `query` has any of these. `text` and `piece` are wished for, `anyNote`, `limit` and
`least` say how to look, and all the others must hold:

| Field                    | What it is                                                                                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `text`                   | Plain words                                                                                                                                                    |
| `piece`                  | `{ bpm, key }` of the piece it is for. A key is `{ root, mode }`: 9 and `'minor'` for A minor                                                                  |
| `named`                  | What it is called, however that is written: `dusty-kick-01` is "Dusty Kick 01"                                                                                 |
| `type`, `family`, `loop` | `'sound'` or `'instrument'`, a family, `true` or `false`                                                                                                       |
| `key`                    | A key. Its relative, the keys next to it and what has its root and no known mode come after it                                                                 |
| `tempo`                  | A tempo, also at half or double, or a list of the least and the most, where half and double count for drums alone                                              |
| `seconds`, `brightness`  | A list of the least and the most, in seconds and in Hz                                                                                                         |
| `like`                   | The id of an entry                                                                                                                                             |
| `within`                 | `{ folder, path, whole }`: a folder that was added, by its id, and words in the path. With `whole: true` they are whole names of folders, and not parts of one |
| `anyNote`                | `true` when it is played at any note, as in a part of a piece. A key or a note in the words then only says which of two that are alike comes first             |
| `limit`                  | 10 unless given                                                                                                                                                |
| `least`                  | How much a hit has to be the thing, as `meets` below. If none is, all related hits come, and if none is related, the few that come first                       |

Since words are only wished for, a hit can have little to do with them:

- `meets`, from 0 to 1, is how much it is what was asked for. From 0.5 on the tools say it
  is. `told` is the same by what is said of it.
- `score` is the share of all that was wished for, and `why` says what of it was met.
  `isNamed` is `true` when the words are its whole name.
- `asked` in the result has the words a sound can be called by: `thing` for what is asked
  for, and `words` for what is said of it. `called` of a hit has those it is called by, or
  by words like them, and `says` those it is called by, or by words that mean the same.
- `isOfFamily` is `true` when it is of the family asked for. `met` has one bit per wish it
  meets, and `goes` those no word names: tempo, key, and loop or played once.
- `lacks` has what nothing in the library is or is called: `thing` when there is none at
  all, `which` instead when something is called by only the last word of its name (a horn
  for a french horn), `words` with `of`, what they are said of, and `going`, `'loop'` or
  `'one-shot'` when none is that. `unused` has the words nothing meets.

From code, your sounds reach a piece through the tool `make_music`
([the tools as functions](./headless.md#the-tools-as-functions)). `checkPiece` alone knows
only what ships, unless you pass it a `finder`.

### In a page

`@kieranklaassen/kkfonie-studio/library` works on bytes, without a disk, so a page can use
it on files somebody dropped on it. In Safari it needs 16.4 or later.

| Function                                                   | What it does                                                                                                                                    |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `decodeSound(bytes, { maxSeconds }?)`                      | Reads a WAV, AIFF, FLAC or open CAF file: its samples and what it says of itself. Throws a `SoundFileError` with a sentence                     |
| `readSoundHeader(bytes, fileSize?)`                        | The same without the samples, from the start of a file                                                                                          |
| `sniffSound(bytes)`                                        | Which of these formats it is, by its first bytes                                                                                                |
| `hearSound(audio, sampleRate)`                             | What is heard in it: level, spectrum, hits, pitch, key, tempo, loop and family, the last five with how sure, and the shares of the twelve notes |
| `soundId(audio, sampleRate)`                               | Its id                                                                                                                                          |
| `planFit(loop, { bpm, key })`                              | What has to be done to a loop for a piece: `{ beats, ratio, semitones, how, said }`, or `{ refused }` with the reason                           |
| `fitLoop(audio, sampleRate, plan, { seconds }, onsetsSec)` | Does it, for the length that those beats take in the piece                                                                                      |
| `readInstrumentFile(…)`                                    | [An instrument out of a file](./instrument-formats.md#in-the-sound-library)                                                                     |
| `new SoundLibrary()`                                       | The library itself, in memory: `put`, `search`, `correct`, and `index()` and `corrections()` to keep it as JSON                                 |

## What has not been tried

Windows, disks in FAT or exFAT, network drives, a real folder in a cloud, libraries much
larger than 20,000 sounds, and `fetch_sounds` with a working link. Instruments were not
compared by ear with the program that made their file.
