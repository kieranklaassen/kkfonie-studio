# Pieces

A piece is one JSON document: what plays, what each part plays, and in which
order. The engine turns it into a finished mix.

This JSON format is what the studio's own program, `kkfonie-studio`, reads, and it
works without a browser.

This page has every field of the document, every sign of the text notes are written
in, and the messages for wrong values. How to install the program, run it and call it
from code is on [headless.md](./headless.md).

## The shortest thing that works

Two bars of drums. Save this as `two-dusty-bars.json`:

<!-- example: examples/pieces/two-dusty-bars.json -->

```json
{
  "title": "Two dusty bars",
  "tempo": 94,
  "loop": true,
  "feel": { "swing": 0.56, "grid": 0.25 },
  "parts": { "drums": { "sound": "club-kit", "preset": "Worn tape" } },
  "sections": {
    "A": {
      "bars": 2,
      "play": {
        "drums": {
          "steps": {
            "kick": "x.....x...x..... | x..x......x..x..",
            "snare": "....X..o....X... | ....X....o..X.o.",
            "closed hat": "x.x.x.x.x.x.x.xo | x.x.x.x.x.x.x...",
            "open hat": "................ | ..............x."
          }
        }
      }
    }
  }
}
```

```sh
kkfonie-studio make-music piece=two-dusty-bars.json
```

`piece=` takes a file that holds the piece alone. A file passed by itself holds the
whole call, `{"piece": {…}}` ([how arguments are written](./mcp.md#arguments)). If it
holds a piece and no call, it is read as the piece, and the answer says so.

You get a WAV file of 5.1 s that loops, a MIDI file, a picture and a report
([what is kept](./headless.md#what-is-kept-and-where)).

One part plays here, a drum kit. Each row says when one drum is struck: `x` is a
stroke, `X` a hard one, `o` a soft one and `.` a rest. Each sign is a quarter of a
beat, so a bar of four beats has sixteen.

## A whole one

A tune, a piano, a bass and drums in a small room, 47 s of them:

<!-- example: examples/pieces/kettle-on-the-stove.json -->

```json
{
  "title": "Kettle on the stove",
  "about": "A slow tune for a clarinet in the kitchen: a call, an answer that stays open, and one that closes.",
  "tempo": 88,
  "key": "Bb major",
  "feel": { "swing": 0.62, "loose": 0.3 },
  "parts": {
    "tune": { "sound": "clarinet", "preset": "Warm clarinet", "send": { "room": -14 } },
    "keys": { "sound": "felt-piano", "pan": -0.25, "send": { "room": -18 } },
    "bass": { "sound": "string-bass", "preset": "Round upright" },
    "drums": { "sound": "drum-kit", "preset": "Brushed", "pan": 0.15 }
  },
  "spaces": {
    "room": { "device": "hall-reverb", "preset": "Room" }
  },
  "motifs": {
    "call": "F4:.5 G4 D5:1.5 C5:.5 A4:1 F4 Ab4:1.5 G4:.5 F4:2",
    "open": "Eb4:.5 G4 Bb4 D5:1.5 C5:1 | A4:2 r",
    "closed": "Eb5:1 D5:.5 C5 A4:1 G4 | Bb4:3 r:1"
  },
  "sections": {
    "A": {
      "bars": 4,
      "pickup": 1,
      "chords": "Bbmaj9 | G7b9 | Cm9 | F13",
      "play": {
        "tune": [
          { "motif": "call", "at": -1 },
          { "motif": "open", "at": 8 }
        ],
        "keys": {
          "follow": "chords",
          "range": ["C3", "A4"],
          "rhythm": "x..x.... | x..x.... | x..x.... | x..x..x.",
          "step": 0.5
        },
        "bass": { "follow": "bass", "line": "fifths", "every": 2 }
      }
    },
    "A2": {
      "like": "A",
      "chords": "Bbmaj9 | G7b9 | Cm9 F13 | Bb6/9",
      "play": {
        "tune": [
          { "motif": "call", "at": -1 },
          { "motif": "closed", "at": 8 }
        ],
        "keys": {
          "follow": "chords",
          "range": ["C3", "A4"],
          "rhythm": "x..x.... | x..x..x. | x...x... | x..x....",
          "step": 0.5
        },
        "drums": {
          "step": 0.5,
          "steps": {
            "brush": "x.xxx.xx | x.xxx.xx | x.xxx.xx | x.xxxxxo",
            "closed hat": "..o...o. | ..o...o. | ..o...o. | ..o...o.",
            "kick": "o...o... | o...o... | o...o... | o..o...."
          }
        }
      }
    },
    "B": {
      "like": "A2",
      "pickup": 0,
      "chords": "Ebmaj9 | Edim7 | Bb/F | F13b9",
      "play": {
        "tune": "r:.5 G4 Bb4 D5 F5:2 | E5:1.5 Db5:.5 Bb4:1 G4 | F4:1 Bb4:.5 D5:1.5 C5:.5 Bb4 | A4:1 Gb4 F4 r",
        "bass": { "follow": "bass", "line": "walk" }
      },
      "moves": { "tune.dynamics": ["mf", "f", "mp"] }
    }
  },
  "form": "A A2 B A2",
  "mix": { "effects": [{ "device": "tape", "preset": "Quarter inch" }], "loudness": -18 }
}
```

```sh
kkfonie-studio make-music piece=kettle-on-the-stove.json
```

From the top:

- `parts` says what plays. You choose the names. A name that says what a part is,
  such as `bass`, also sets its place in the mix ([roles](#roles)).
- `spaces` has one room, and `send` says how much of a part goes there.
- `motifs` has three short tunes that the sections play by name.
- `sections` has three sections. `A2` is `like` `A` and says only what differs.
  `B` is like `A2`.
- `form` puts them in order. `A2` comes twice.
- `mix` runs everything through a tape and sets how loud the whole is.

These pieces and the two further down are in the repository:
[two-dusty-bars.json](../examples/pieces/two-dusty-bars.json),
[kettle-on-the-stove.json](../examples/pieces/kettle-on-the-stove.json),
[kettle-late-at-night.json](../examples/pieces/kettle-late-at-night.json) and
[dusty-bars-cut-up.json](../examples/pieces/dusty-bars-cut-up.json). None needs a sound
of your own.

## How a document is read

The whole document is read at once, and every problem comes back in one answer with
its place in the document. Fields under a name that does not exist, such as the
`params` of an unknown effect, are only read once the name is fixed. There are two
kinds of message:

- **Wrong** stops the render until you fix it.
- **Mended** had one sensible reading, which was taken. You are told, and the piece is
  made.

These rules hold everywhere:

- A beat is a quarter note in every meter. A bar of 4/4 has four, 3/4 or 6/8 three,
  and 7/8 three and a half. Lengths are in beats, counted from the start of the
  section, which is beat 0.
- A number outside its range is either _brought in_ (moved to the nearer end, and
  you are told) or _refused_ (wrong). The tables say which.
- A field takes a decimal, so a third is 0.3333. Only the text of notes, chords and
  cuts takes fractions: `C4:1/3`.
- A number, `true` or `false` in quotes is read without the quotes. A percent is not:
  `"pan": 30` is 0.3, and `"pan": "30"` is 1.
- A control from 0 to 1 with no unit also takes percent, in `params` and in a move:
  over 2 and up to 100 it is divided by 100, so 60 is 0.6. Over 1 and up to 2 is
  brought to 1: write 1.2 percent as 0.012.
- One thing alone is read as a list where a list is meant: `"effects": "tape"`.
- The engine's own words (devices, presets, controls, roles) are read whatever their
  capitals, spaces and signs. Your own names are read as written, except in `form`,
  where capitals do not count, and in [a change](#changing-a-piece).
- A name of a part, group, space, motif or section holds letters, digits, spaces and
  `- _ . ' & +`. It starts with a letter or digit and ends with one, or with `_`, `'`
  or `+`. Parts, groups and spaces cannot share a name, and none can be called `mix`.
- `null` is read as left out. Where a section says what a part plays, it means `"off"`.
- The keys `__proto__`, `constructor` and `prototype` are refused at any depth.
- You are told about what is written but not heard: a section the form does not name,
  a part no section plays, a motif no part plays, an empty group, a space nothing is
  sent to.
- Defaults are as the tables say. A missing title, tempo, or form with several
  sections is told.

Sizes and message counts are under [limits](#limits).

The document saved beside the sound is yours with the choices written in: the seed,
the id of each sound, the preset as the engine spells it. A value that was brought in
stays as you wrote it, so each later version tells it again.

## The document

<!-- fields: piece -->

| Field        | Takes                                                            | Left out                                         | Out of range | What it is                                                                                                                                            |
| ------------ | ---------------------------------------------------------------- | ------------------------------------------------ | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`      | text, up to 120 characters                                       | `"Untitled"`                                     | refused      | What it is called. Its files are named after it                                                                                                       |
| `about`      | text, up to 4,000 characters                                     | nothing                                          | refused      | A note for whoever reads the document. The engine does nothing with it                                                                                |
| `tempo`      | 20 to 300                                                        | `100`                                            | refused      | Quarter notes a minute. A section can have its own                                                                                                    |
| `meter`      | text: `"4/4"`, `"3/4"`, `"7/8"`                                  | `"4/4"`                                          | refused      | The second number is 1, 2, 4, 8 or 16, and a bar lasts 0.5 to 16 beats                                                                                |
| `key`        | text: `"D minor"`, `"Bb"` ([keys](#keys))                        | none                                             | refused      | What `up` and `flip` of a motif move in, which note `"hold": true` holds, and what a loop is brought to. No written note or chord is changed by it    |
| `tuning`     | text: `"Just"`, `"by-ear"` ([tunings](#tunings))                 | twelve even steps                                | refused      | What it is tuned in, on the root of its key                                                                                                           |
| `feel`       | fields of its own ([feel](#feel))                                | the values there                                 |              | How every part is played that does not say otherwise                                                                                                  |
| `performing` | `true`, a hand, or fields of its own ([performing](#performing)) | nobody: each part keeps to its [feel](#feel)     |              | Who plays it, and how far ([performing](./performing.md))                                                                                             |
| `parts`      | names, up to 32                                                  | needed                                           | refused      | What plays ([parts](#parts))                                                                                                                          |
| `groups`     | names, up to 16                                                  | none                                             | refused      | What several parts go through together ([groups](#groups))                                                                                            |
| `spaces`     | names, up to 8                                                   | none                                             | refused      | Rooms and echoes that parts are sent to ([spaces](#spaces))                                                                                           |
| `motifs`     | names, up to 64                                                  | none                                             | refused      | Short tunes that sections play by name ([motifs](#motifs))                                                                                            |
| `sections`   | names, up to 64                                                  | needed                                           | refused      | What is played ([sections](#sections))                                                                                                                |
| `form`       | text, or a list, up to 400                                       | each once: numbers first, then others as written | refused      | The order of the sections ([form](#form))                                                                                                             |
| `loop`       | `true` or `false`                                                | `false`                                          | refused      | Whether it goes round. What still rings at its end is then heard over its start, a pickup before its start over its end, and fades are left out       |
| `mix`        | fields of its own ([the mix](#the-mix))                          | the values there                                 |              | How loud the whole is, what it goes through and how it fades                                                                                          |
| `seed`       | a whole number, 0 to 4,294,967,295                               | `1`                                              | refused      | Where chance is drawn from: the small shifts of `feel`, an arpeggio in random order, the walk of a bass. The same document sounds the same every time |
| `format`     | `1`                                                              | `1`                                              | refused      | The version of the format                                                                                                                             |

## Parts

A part written as text is just its sound: `"bass": "string-bass"` is
`"bass": {"sound": "string-bass"}`.

<!-- fields: part -->

| Field        | Takes                                                                                                         | Left out                            | Out of range | What it is                                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `sound`      | text, up to 400 characters                                                                                    | needed                              | refused      | What plays it ([below](#what-a-part-can-play))                                                                                  |
| `preset`     | text                                                                                                          | the instrument as it comes          | refused      | A preset of the instrument, by its name                                                                                         |
| `params`     | controls of the instrument, by name                                                                           | as the preset has them              | brought in   | What is set apart from the preset. A control is named by its key or as its panel prints it, and one with named settings by word |
| `role`       | a word ([roles](#roles))                                                                                      | what its name says, or its sound is | refused      | What it is in the mix                                                                                                           |
| `level`      | -40 to 12                                                                                                     | `0`                                 | brought in   | In dB from where its role puts it                                                                                               |
| `pan`        | -1 to 1                                                                                                       | `0`                                 | brought in   | From left to right. Past 2, up to 100 to either side, it is read as percent, and from 1 to 2 it is all the way to that side     |
| `effects`    | a list, up to 16 ([effects](#effects))                                                                        | none                                | refused      | What it goes through, after the effects its preset has                                                                          |
| `send`       | -80 to 12 for each space, as in `{"room": -14}`                                                               | none                                | brought in   | How much of it goes to a space, in dB ([spaces](#spaces)). A name alone or a list of names is sent at -12                       |
| `duck`       | the name of a part, a list of names, or fields of its own ([duck](#duck))                                     | none                                | refused      | What it steps back for                                                                                                          |
| `feel`       | fields of its own ([feel](#feel))                                                                             | as the piece has it, field by field |              | How it is played                                                                                                                |
| `range`      | 3 to 40                                                                                                       | as what plays it has it             | brought in   | How many dB louder it is at `ff` than at `pp` ([range](#range))                                                                 |
| `tuning`     | text: `"Pelog"`, `"equal"` ([tunings](#tunings))                                                              | as the piece has it                 | refused      | What it is tuned in, whatever the piece is                                                                                      |
| `pedal`      | a word, a number of beats from 0.5 to 32, a list of beats, or fields of its own ([pedal](#the-sustain-pedal)) | none                                | refused      | How it uses the sustain pedal                                                                                                   |
| `moves`      | what changes over the whole piece, by the name of the control ([moves](#over-the-whole-piece))                | none                                | refused      | A filter that opens from the first bar to the last, a sound that goes from side to side                                         |
| `performing` | the same as the piece's ([performing](#performing))                                                           | as the piece has it                 |              | Who plays this part, where another hand plays it than its sound says, or nobody (`false`)                                       |
| `group`      | the name of a group ([groups](#groups))                                                                       | none                                | refused      | What it goes through together with others                                                                                       |

### What a part can play

`sound` is looked up in this order:

1. An instrument that ships, by id or name: `felt-piano`. It takes a `preset` and
   `params`. [devices.md](./devices.md) lists them all.
2. A preset of the factory bank, by id or name: `ember-tine-keys`. It brings an
   instrument and effects, and has no presets of its own ([factory.md](./factory.md)).
3. What the tools find: a file, something you made, a
   [sound recipe](./sound-recipes.md) that ships, an instrument
   [made of your recordings](./sound-library.md#made-with-one-call), a sound of your own
   library, or plain words ([the order](./headless.md#make_music-and-make_sound)).

In code, `checkPiece` knows only the first two unless you hand it a `finder`.

The first command searches both kinds by words. The second prints an instrument's
presets and controls, each with its range:

```sh
kkfonie-studio find-sounds text="warm slow pad" kind=instrument
kkfonie-studio describe-sounds sounds='["felt-piano"]'
```

An instrument that ships plays any note. The second command says its usual range, and a
note far outside it still plays, with no message.

An instrument of your own library has no presets, and its `params` are those of
[`zone-sampler`](./zone-sampler.md#parameters). A bowed, blown or sung note held longer
than its recording is told, with the second and how much is missing.

Anything that is not an instrument is a **recording**, with no `preset` and no `params`.
With `"hold": true` it runs from the start of the section:

- A loop with a beat goes round, brought to the tempo and key of the section.
- A bed with no beat, such as rain, goes round for as long as it is held.
- Anything else plays once. Single notes with rests between them come where they are in
  the recording, not on the beat. The answer says so once, with the call that
  [makes an instrument of them](./sound-library.md#out-of-one-recording).

Notes and steps restart a recording from its beginning each time. A loop then plays at
its own tempo, which is rarely what you want.

A step plays the recording as recorded, and a [cymbal](#cymbals) as struck about that
hard. A note shifts it up or down like a tape where the recording has a note or a key of
its own, which counts as its root nearest to C4. It goes two octaves each way, and a note
beyond is refused: `C4 is outside what "Glasses clink" has, G4 to G8`. A recording with
neither, such as a door, sounds the same for every note. A single note whose file has a
loop point is played as an instrument and lasts as long as written.

A loop follows the piece's tempo when that is between 80 and 133 percent of its own,
counted at half or double where nearer: a loop of 100 BPM fits from 80 to 133
([what is done to it](./sound-library.md#a-loop-in-a-piece)). Any recording can also be
[cut into pieces](#a-cut).

### Roles

Each part sits at a depth in the mix before its `level` is applied: a tune in front, a
pad behind. The role sets the depth. It is `role` where written, else what the part's
name says, with or without a number after it, so `pad 2` is a pad. A number alone says
nothing, except `808`, which is a bass.
Else it is what the sound usually is. A kit stays with the drums whatever its name. A kit
part named after one drum, such as `closed hat` or `crash`, is as loud as a whole kit
unless it sets `role` or `level`, and you are told.

A recording goes by its [family](./sound-library.md#what-is-worked-out-about-a-sound),
from its name, folders and sound. So does a sound recipe that ships. A door can come out
as a `texture`, far back in the mix. Set the `role` of one that has to be heard.

<!-- table: roles -->

| Role         | Under the mix, in LU | Other words for it                                  |
| ------------ | -------------------- | --------------------------------------------------- |
| `lead`       | 6                    | melody, tune, solo, theme, topline, hook            |
| `voice`      | 5                    | vocal, vocals, vox, singer, speech                  |
| `bass`       | 8                    | bassline, sub, sub bass, low end                    |
| `drums`      | 6                    | drum, drum kit, kit, beat, groove, break            |
| `kick`       | 6                    | kick drum, bass drum, bd                            |
| `snare`      | 6, 2 under the kick  | clap, snare drum, backbeat                          |
| `hats`       | 6, 10 under the kick | hat, hihat, hihats, hi hats, ride, cymbals          |
| `percussion` | 6, 8 under the kick  | perc, shaker, congas, bongos, toms, tambourine      |
| `chords`     | 10                   | keys, piano, guitar, organ, harmony, rhythm, stabs  |
| `pluck`      | 11                   | arp, arpeggio, plucks, harp, mallets, sequence      |
| `bell`       | 12                   | bells, chimes, glass                                |
| `pad`        | 13                   | pads, strings, choir, warmth, bed                   |
| `drone`      | 14                   |                                                     |
| `effect`     | 13                   | effects, fx, sfx, riser, impact, sweep, transition  |
| `texture`    | 20                   | textures, ambience, atmosphere, noise, foley, field |

These depths are this package's choice, not a standard. Parts of one role share a depth:
two pads sit where one would, equally loud. The five drum roles share one too, so `kick`,
`snare` and `hats` as three parts sit together where one kit would.

Each part is measured by itself over the whole piece, where it sounds. So its preset,
how hard it is played and its effects do not change its depth. Only `level` does.

A sound that is all peak, such as a clock tick or a finger snap, has little loudness. So
no part is raised further than its peaks allow: 12 dB over the mix at most for
`percussion`, `hats` and `effect`, and 16 dB for everything else, counted from where the
table's depths are counted. Its `level` counts from there. Where two or more drums of a
kit are struck, none is held back. A tick meant to stay in the background needs a lower
`level`.

### Feel

What a player adds to what is written. A part takes each field it leaves out from the
piece's `feel`.

<!-- fields: feel -->

| Field   | Takes       | Left out | Out of range | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------- | ----------- | -------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `swing` | 0.5 to 0.75 | `0.5`    | refused      | The share of a pair of notes that the first of them takes. 0.5 is straight, 0.56 a light swing, and triplets are 0.67. 50 to 75 is read as percent                                                                                                                                                                                                                                                                                                                                                      |
| `grid`  | 1/16 to 2   | `0.5`    | refused      | The beats of one half of a pair: 0.5 swings eighths, 0.25 sixteenths                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `loose` | 0 to 1      | `0.2`    | brought in   | How far notes stray in time: at 1 by up to 30 ms, and never by more than a quarter of the way to the next                                                                                                                                                                                                                                                                                                                                                                                               |
| `touch` | 0 to 1      | `0.2`    | brought in   | How far they stray in how hard they are played: at 1 by up to 0.4 of full                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `shape` | 0 to 1      | `0.5`    | brought in   | How far phrases grow and fall. They end at rests, or after four bars. At 1 one is up to 42 percent harder at its highest note and as much softer at its end, and the first beat of a bar up to 16 percent harder. A long note of a pad, a drone, a lead, a voice or a texture swells with it: at 0.5 one of twelve seconds rises by 7 dB to its middle and falls by 9, and at 0 it stays level. Not for a kit. Where a hand [performs](#performing) the part, it is how far the hand lets a phrase grow |
| `late`  | -60 to 60   | `0`      | brought in   | Milliseconds behind the beat, and before it under 0. What is held does not move                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `roll`  | 0 to 400    | `0`      | brought in   | Milliseconds from the lowest note of a chord to its highest, and half of its time at most                                                                                                                                                                                                                                                                                                                                                                                                               |

Swing pairs are counted from the start of the section, not of each bar. So in 7/8 with a
`grid` of 0.5, every second bar starts inside a pair and its first beat comes late.
Everything inside a pair moves with it, triplets too.

A cut follows `swing`, `grid` and `late`, and none of the others.

### Range

How much louder a part is played hard than soft. Each instrument has its own: one of
your library goes 16 dB from `pp` to `ff`, and most that ship 4 to 16. With
`"range": 24` it is 24 dB whatever plays the part, and the other marks lie in between.

- It changes loudness, not tone.
- Phrase shape and `touch` scale with it. At 28 dB, half the `touch` keeps notes of one
  mark about as even as before.
- A hand that [performs](#performing) the part follows it, and its own `depth` is not
  used. It then does not even out keys that are louder than others, as some of
  `felt-piano` are by 13 to 24 dB. `describe_sounds` and the check of a piece warn about it.
- A kit has none. Each drum's strength is in its steps.
- `describe_sounds` tells how far an instrument's recordings went from soft to hard, and
  what to write for that.
- Names from other programs are understood: `dynamicRange` in dB, and `amp_veltrack` or
  `velocitySensitivity` in percent.

### A stroke of the felt piano

`felt-piano` is synthesized, not recorded. Depending on preset and key, a note strikes at
once or swells up. In "Felt", "Driven grand", "Hall", "Half pedal", "Pedal down" and
"Glass upright", a soft E4 takes about 90 to 220 ms to reach full level. Every other key
and preset is there within about 45 ms.

For a clear stroke:

- `"thump": 1` gives the full knock of the hammer.
- `"reverbMix": 0` removes the piano's own room, which swells under a soft note. A `send`
  to a space of the piece gives the part a room again.

`felt` and `hardness` set how much lies over the first partial. More `felt` with less
`hardness` comes close to a pure tone. The octave over a note jumps from key to key
whatever you set.

### The sustain pedal

A note ends with its key. With a `pedal` it rings on while the pedal is down, or until
the same key is struck again. At a change the pedal comes up with the stroke and goes
down 70 ms later, as players do, with the dampers off 0.15 s after the stroke: the new
notes ring on and the old ones are damped. The last notes ring to the end of the bars, or
for 8 seconds where that is longer. `"pedal": "chords"` is usually enough.

<!-- fields: pedal -->

| Field    | Takes                                                                             | Left out   | Out of range | What it is                                                                                                                               |
| -------- | --------------------------------------------------------------------------------- | ---------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `change` | `"chords"`, `"bars"`, `"beats"`, `"down"`, `"off"`, 0.5 to 32, or a list of beats | `"chords"` | refused      | When it is changed: with the harmony, once a bar, once a beat, every so many beats, or on the beats of the list. `"down"` never comes up |
| `depth`  | 0 to 1                                                                            | `1`        | brought in   | How far down it goes. Half of the way, low strings ring on and high ones die soon. From 2 up to 100 it is read as percent                |

The beats of a list count from the start of the section, and each is a change. A beat can
also set the depth from there on, as in `[[0, 1], [3, 0]]`: down from beat 0, up from
beat 3. The pedal is up until the first beat that puts it down.

With the harmony it changes at each of the section's `chords`. With no `chords`, it changes
where the part plays another chord: at a new bass note, where most tones are new, or on a
bar line at any new tone. Written chords are more reliable. While something is struck it
changes at least once in two bars, and never twice within half a second.

A kit has no pedal, nor has a recording that is held or cut, and you are told. An
instrument that rings by itself, such as `mallets`, sounds the same with one. One that
sounds while its key is held, such as `organ`, goes on at full level under the pedal and
ends with the last bar.

### Performing

`feel` is what a player adds to the notes. `performing` is the player. With
`"performing": true` on the piece, each part is played by the hand its sound calls for:
the line is struck harder as it climbs, chords are spread, notes are held over or let go
early, and one clock bends the tempo for all parts. A wind, a singer or a solo string
plays one note at a time ([one voice](./performing.md#one-voice-pieceone-voicets)).

A part can name a hand, set shares, or say `false` to keep to its [feel](#feel). Every
field, hand and figure is on [performing.md](./performing.md).

A left hand in a part of its own is another player. Give it a `late`, which works the
same with a hand or without.

### Duck

A part can duck each time another one strikes, as a bass does for a kick.
`"duck": "kick"` is enough. Name a drum of a kit after its part, as in `"drums.snare"`,
or alone where only one kit has it. A kit named alone means its kick. Each note, stroke
and piece of a cut counts. A held loop never strikes, and you are told.

A part that only triggers ducking and is not meant to be heard has a `level` of -30 or
less, with its group's added. The report then does not call it silent or hidden.

A list takes up to eight: with `"duck": ["keys", "kick"]` held strings duck for both
equally. Where two strike close together, it ducks again from where it is.

<!-- fields: duck -->

| Field   | Takes                                                  | Left out                                            | Out of range | What it is                                                          |
| ------- | ------------------------------------------------------ | --------------------------------------------------- | ------------ | ------------------------------------------------------------------- |
| `by`    | the name of a part, a drum as above, or a list of them | needed                                              | refused      | What it steps back for                                              |
| `voice` | the name of a drum                                     | the kick of a kit, and every note of any other part | refused      | Which drum of `by` counts. In a list a drum is named after its part |
| `down`  | -40 to 40                                              | `6`                                                 | brought in   | How far, in dB. It goes down whichever sign it has                  |
| `back`  | 1/16 to 16                                             | `0.5`                                               | brought in   | The beats it takes to come back                                     |

### The drums of a kit

The keys of a kit are drums, so a pattern names them. Three kits ship, each with twelve:

<!-- table: drums -->

| Key | `drum-kit` | `club-kit` | `glitch-kit` |
| --- | ---------- | ---------- | ------------ |
| C4  | kick       | kick       | click        |
| C#4 | sub        | crash      | double       |
| D4  | snare      | snare      | pop          |
| D#4 | brush      | ride       | crackle      |
| E4  | rim        | rim        | pip          |
| F4  | closed hat | closed hat | cut          |
| F#4 | shaker     | shaker     | static       |
| G4  | open hat   | open hat   | buzz         |
| G#4 | clap       | clap       | zap          |
| A4  | low tom    | low conga  | chirp        |
| A#4 | tick       | cowbell    | stutter      |
| B4  | high tom   | high conga | bit          |

These other words work too:

<!-- table: drum words -->

| Drum       | Also                                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| kick       | bd, bass drum, kick drum                                                                              |
| snare      | sd, sn, snare drum                                                                                    |
| rim        | rs, rimshot, side stick, cross stick                                                                  |
| closed hat | hh, ch, chh, hat, hats, hi-hat, hi-hats, closed hats, closed hi-hat, hat closed, hh closed, pedal hat |
| open hat   | oh, ohh, open hats, open hi-hat, hat open, hh open                                                    |
| clap       | cp, claps, hand clap                                                                                  |
| shaker     | shakers, maracas                                                                                      |
| low tom    | tom, floor tom, mid tom, lo tom                                                                       |
| high tom   | hi tom                                                                                                |
| low conga  | conga, conga low                                                                                      |
| high conga | conga high                                                                                            |
| crash      | crash cymbal, cymbal                                                                                  |
| ride       | ride cymbal                                                                                           |

A drum rings until it is struck again, for 8 s at most. Notes play a kit too: the key picks
the drum and the octave tunes it, so `C3` is the kick an octave down.

Some drums cut off another. The closed hat of `drum-kit` and `club-kit` ends the open hat
of the same part, and so does the shaker of `drum-kit`. In a kit of recordings the file
says what ends what ([what ends what](./instrument-formats.md#what-ends-what)), and in one
[made with one call](./sound-library.md#made-with-one-call) the hats do it unless told
otherwise. In such a kit:

- It works across all parts that play the kit, so the hats can have a part of their own.
- Drums written for the same moment sound together, and nothing is cut.
- A drum that others can end rings its whole recording where none of them comes, also when
  struck again.

### Cymbals

Seven of the [sound recipes](./sound-recipes.md#cymbal) that ship are cymbals: `ride-cymbal`,
`ride-bell`, `flat-ride`, `crash-cymbal`, `crash-choke`, `splash-cymbal` and `cymbal-swell`. A
part plays one like any recording, with or without a kit:
`"ride": {"sound": "ride-cymbal"}`, and in a section `"ride": {"steps": "x.o.x.o."}`.
In a part, the words `crash` and `splash` find them too
([in plain words](./headless.md#make_music-and-make_sound)).

They have no note, so they fit every key. The `ride` of `club-kit` does ring at D7, A7, E8
and G8, which only the kit's `tune` moves. Where its strongest tones lie outside the key,
[the report says so](./report.md#a-drum-that-rings-at-notes-of-its-own).

- The strength of a step picks the stroke, not only the loudness. `o` is a soft, darker
  stroke, `x` the stroke the recipe describes, and `X` a full, bright one. Values between
  go to the nearest. Each has four takes, played in turn.
- A cymbal rings on when struck again, until it has rung out. So does a sound made here with
  a `cymbal` layer. A note with a length, as in `C4:1`, is stopped by hand after that.
- It sits as deep as [`hats`](#roles), unless the part sets another `role`.
- `cymbal-swell` reaches full level 3 s after it starts, so start it 6 beats early at 120 BPM.
  For a shorter one, [make one from it](./sound-recipes.md#starting-from-another-recipe) with
  another `roll`.

## Effects

An entry of `effects` is one of these. The sound goes through them in list order.

<!-- try: effects -->

| Written                                        | What it is                                                                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `"tape"`                                       | An effect as it comes, by its id                                                                                                      |
| `{"device": "tape", "preset": "Quarter inch"}` | One of its presets                                                                                                                    |
| `{"device": "tape", "params": {"drive": 0.6}}` | One with controls set                                                                                                                 |
| `"Long plate"`                                 | A chain of the factory bank, by its name or its id, `long-plate`. It stands for the effects in it and takes no preset and no controls |

<!-- fields: effect -->

| Field    | Takes                              | Left out               | Out of range | What it is                        |
| -------- | ---------------------------------- | ---------------------- | ------------ | --------------------------------- |
| `device` | the id of an effect, or of a chain | needed                 | refused      | Which one                         |
| `preset` | text                               | the effect as it comes | refused      | One of its presets, by name       |
| `params` | controls of the effect, by name    | as the preset has them | brought in   | What is set apart from the preset |

An instrument in place of an effect, or the other way round, is refused. A few effects,
such as `swell`, share a name with a sound, and as a `sound` that is what plays.
[devices.md](./devices.md) lists the effects except nine made of a browser's own nodes:
`compressor`, `gate`, `ducker`, `filter`, `eq3`, `parametric-eq`, `delay`,
`convolver-reverb` and `utility`. These commands find an effect or chain by words, and
print an effect's presets and controls:

```sh
kkfonie-studio find-sounds text="warm old tape" kind=effect
kkfonie-studio describe-sounds sounds='["tape","compressor"]'
```

## Spaces

A space is a room or echo that parts share. Each part goes there by its `send`. Only the
room or echo comes back, not the dry sound.

<!-- fields: space -->

| Field     | Takes                                                                    | Left out               | Out of range | What it is                                                                                                               |
| --------- | ------------------------------------------------------------------------ | ---------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `device`  | the id of an effect, or of a chain                                       | needed                 | refused      | The room or the echo. A text in place of all the fields is this alone: `"spaces": {"room": "hall-reverb"}`               |
| `preset`  | text                                                                     | the device as it comes | refused      | One of its presets                                                                                                       |
| `params`  | controls of the device, by name                                          | as the preset has them | brought in   | Set `mix` only to let the sound through as well: left out, the last reverb or delay of the space gives back nothing else |
| `effects` | a list, up to 16                                                         | none                   | refused      | What comes after it                                                                                                      |
| `level`   | -60 to 12                                                                | `0`                    | brought in   | How loud it comes back, in dB from where the sends put it                                                                |
| `moves`   | what changes over the whole piece, [as of a part](#over-the-whole-piece) | none                   | refused      | A room that gets longer                                                                                                  |

A `send` sets what you hear, not what goes in. Each part is first tried in each of its
spaces, on its busiest 12 s, and turned up or down by up to 24 dB. So a part sent at
-12 dB has its room 12 dB under itself, whichever room it is.

A room is a reverb: `expanse`, `plate-reverb`, `hall-reverb`, `spring-reverb`. Each has its
own controls, which `describe-sounds` prints, [as for any effect](#effects). The hall has no
`decay`: it rings as long as its `lowDecay` and `midDecay` say, 1 s at least, and starts
at least 20 ms after the sound (`preDelay`). For a small room use another, such as the
plate with its preset `Tight room`. A word such as "reverb", "echo", "EQ" or "distortion"
names no effect, and is answered with a few that exist.

An echo is a delay: `delay`, `tape-echo`. Neither follows the tempo. Write the time in the
control's unit, `timeSec` in seconds for `delay` and `time` in milliseconds for `tape-echo`.
A beat is 60 divided by the tempo, so three quarters of a beat at 88 BPM is 0.51 s:
`"spaces": {"echo": {"device": "delay", "params": {"timeSec": 0.51, "feedback": 0.4}}}`.

## Groups

A group is what several parts go through together: the drums through one compressor,
or a band through one tape. A part names its group. The group does not list its parts.

<!-- fields: group -->

| Field     | Takes                                                                    | Left out | Out of range | What it is                                                    |
| --------- | ------------------------------------------------------------------------ | -------- | ------------ | ------------------------------------------------------------- |
| `effects` | a list, up to 16                                                         | none     | refused      | What its parts go through together                            |
| `level`   | -40 to 12                                                                | `0`      | brought in   | All of them up or down, in dB from where their roles put them |
| `moves`   | what changes over the whole piece, [as of a part](#over-the-whole-piece) | none     | refused      | One filter that opens over all of them                        |

## The way through the mix

1. The instrument plays, through its preset's effects.
2. The part's effects. They always get the part at -20 LUFS. With [a desk](#on-one-desk)
   its strip is the last of them, for a group too. The desk's sum is the first effect of
   the mix.
3. `duck`.
4. The level: what the role says, plus the part's `level` and its group's.
5. `pan`.
6. To each space by `send`, and to the group or straight into the mix.
7. The group's effects, which get its parts together at -20 LUFS. Any level change they
   make is measured and undone.
8. The mix's effects. The parts together reach them at -20 LUFS, plus what the spaces
   return, with the levels as written. Where [moves](#moves) raise or lower a part, a group
   or the `mix`, in a section or [over the whole piece](#over-the-whole-piece), the effects
   get that much more or less. With `into` in [the mix](#the-mix) the moves and spaces count
   too, and everything arrives as loud as `into` says. A [ready chain](#a-chain-by-name)
   sets it.
9. The loudness of the whole, and its ceiling.

What follows from that order:

- An effect changes how a part sounds, not how loud it is. A compressor works as hard on
  a soft part as a loud one, and only `level` moves a part. With no `knee` written it has
  one of 30 dB, so a gentle setting does almost nothing: a `threshold` of -18 and a
  `ratio` of 1.5 take 0.2 dB off a peak at -6 dB, and 3 dB with `"knee": 6`. The check
  tells you when that happens.
- What a group's effects cut is still heard in the spaces, because a part is sent before
  it reaches its group.
- Where a group's effects hold it back more than usual, as when a filter closes, at most
  6 dB is made up. So a group meant to vanish does.

## Motifs

A motif is a named short tune, written in [the text of notes](#the-text-of-notes). A
section plays it by name, as it is or [turned](#a-motif). It lasts as long as written,
and its bar lines follow the piece's meter, even in a section with another meter.

Write a motif with an upbeat without bar lines, as `call` is in the kettle, and play it
with an `at` under 0 in a section with a `pickup`. A bar line after the upbeat makes a
short bar, which gets a rest at its end and leaves a hole in the tune.

## Sections

<!-- fields: section -->

| Field    | Takes                                                                                                  | Left out                     | Out of range | What it is                                                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------ | ---------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `bars`   | a whole number, 1 to 512                                                                               | as many as its `chords` have | refused      | How long it is                                                                                                                    |
| `chords` | text, or a list with the text of each bar                                                              | none                         | refused      | What parts that [follow](#following-the-chords) play ([chords](#chords))                                                          |
| `play`   | what each part plays, by the name of the part                                                          | every part rests             | refused      | See [below](#what-a-part-plays)                                                                                                   |
| `moves`  | what changes on the way, by name ([moves](#moves))                                                     | none                         | refused      | A part that comes up, a filter that opens                                                                                         |
| `pedal`  | how each part uses it, by the name of the part, as in `{"keys": "bars"}` ([pedal](#the-sustain-pedal)) | as the part has it           | refused      | The sustain pedal, for those that use it otherwise in this section                                                                |
| `like`   | the name of a section                                                                                  | none                         | refused      | Takes over all that this one does not say, and of `play`, `moves` and `pedal` each entry by itself. The other may be further down |
| `pickup` | 0 to the beats of one bar                                                                              | `0`                          | refused      | Beats before its first bar in which it begins already. They are played over the end of the section before it                      |
| `tempo`  | 20 to 300, or a list of two                                                                            | as the piece has it          | refused      | With two it goes evenly from the one to the other, from its first beat to its last                                                |
| `meter`  | text: `"3/4"`                                                                                          | as the piece has it          | refused      | As that of the piece                                                                                                              |
| `key`    | text: `"F major"`                                                                                      | as the piece has it          | refused      | As that of the piece                                                                                                              |

A part a section does not mention rests in it. In a section that is `like` another,
`"off"` silences a part that plays in the other. A kit written there replaces all its
rows, and you are told which drums fall silent. To stop a move taken over from the other
section, give another value, such as 0 for a level. `null` leaves it as it is.

A piece whose first section has a pickup starts that much earlier. A part that holds or
cuts a loop needs one tempo for the whole section.

### Form

The order of the sections, by name. Spaces, commas and bar lines separate them, and `*`
or `x` with a number repeats one. A name with a space in it is read whole. A list of names
works the same.

<!-- try: forms -->

| Written               | What it is                                            |
| --------------------- | ----------------------------------------------------- |
| `"A A2 B A2"`         | Four sections, one of them twice                      |
| `"A*2 B A2 x2"`       | Repeats. A space may stand on either side of the sign |
| `"A, A2 \| B, A2"`    | The same as the first                                 |
| `["A", "A2 B", "A2"]` | A list, in which each entry can hold several          |

Letters without spaces, `"AABA"`, are read as sections where each letter names one.
There are no brackets: A and B played twice is `"A B A B"`. A section the form does not
name is not heard.

## What a part plays

An entry of `play` is a text, an object, or a list of these that sound together. An
object has exactly one of `notes`, `steps`, `follow`, `motif`, `hold` or `cut`.

<!-- try: plays -->

| Who plays  | Written                                                   | What it does                                                                          |
| ---------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| instrument | `"C4:2 E4 \| G4:4"`                                       | [Notes](#the-text-of-notes)                                                           |
| instrument | `{"notes": "C4:2 E4 \| G4:4", "hold": 0.5}`               | Notes with more said of them                                                          |
| instrument | `{"notes": [[0, 1.5, "C4"], [1.5, 0.5, "E4", 90]]}`       | Notes as a [list](#notes-as-a-list)                                                   |
| kit        | `{"steps": {"kick": "x..x", "snare": "..x."}, "step": 1}` | A [row of steps](#steps) for each drum                                                |
| instrument | `{"follow": "chords"}`                                    | [Follows](#following-the-chords) the chords of the section. `"chords"` alone does too |
| instrument | `"call"`                                                  | The motif of that name                                                                |
| instrument | `{"motif": "call", "up": 2, "at": [0, 4]}`                | A motif, [turned](#a-motif) and at its places                                         |
| instrument | `{"hold": "C3"}`                                          | One note from the start of the section to its end ([held](#held))                     |
| recording  | `{"hold": true}`                                          | The recording itself, from the start of the section                                   |
| recording  | `"x... x..."`                                             | A row of steps: the recording is struck at each                                       |
| loop       | `"0-2 2-4 \| 4-0"`                                        | Pieces of a loop, [cut](#a-cut)                                                       |
| anything   | `"off"`                                                   | Rests. Capitals do not count                                                          |
| instrument | `["C4:2 E4 \| G4:4", {"follow": "bass"}]`                 | Several things at once                                                                |

A text is read as the first of these it fits: `off`, a motif name, a way to follow the
chords, `hold`, a row of steps, pieces of a recording, notes. So a misspelled motif is
read as notes, and the message says its name is not a note.

## The text of notes

Notes are separated by spaces. What you add to a note goes right after it, with no space.

<!-- try: notes -->

| Written                          | What it says                                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `C4` `g3`                        | A note: a letter from A to G and its octave. `C4` is middle C, MIDI 60. They go from `C-1` to `G9`                                                |
| `F#3` `Bb2` `F##3` `Bbb2` `Fx3`  | One or two sharps or flats between the two, and `x` for a double sharp. The printed signs ♯ and ♭ are read as well                                |
| `60`                             | The same as a number, 0 to 127. One under 12, or one behind a length and a comma, is told, since it was likelier meant for a length               |
| `C4:1.5` `C4:.5` `C4:1/3`        | A length in beats. It holds for every note, chord and rest after it, until another is written. Before the first it is 1                           |
| `C4@80` `C4@mf`                  | How hard, for this note alone: a whole number from 1 to 127, or a mark                                                                            |
| `C4:2@80` `C4@80:2`              | Both, in either order                                                                                                                             |
| `[C4 E4 G4]:2@80`                | Notes struck together. What is said of them stands after the bracket                                                                              |
| `[C4@50 E4 G4@100]:2@80`         | One of them can say for itself how hard it is struck. How long they are is said of all. A number by itself in a chord is a note, 60 for C4        |
| `r` `r:2`                        | A rest                                                                                                                                            |
| `C4:4 \| D4:2 E4`                | A bar line. It holds each bar to its beats: one with too few gets a rest at its end and is told, and one with too many is refused                 |
| `C4:4~ \| C4:1 D4 E4 F4`         | `~` ties a note to the same one after it, over a bar line and not into the next section. It stands last. In a chord it ties what the next has too |
| `C4:8 \| D4:4`                   | A note, a chord or a rest that stands alone in its bar may last several bars. These are three                                                     |
| `(C4:1 D4)*2` `(C4:4 \| D4:4)*2` | A group, and how often it is played. Groups can stand in each other                                                                               |
| `C4:1, D4, E4`                   | Commas and new lines are read as spaces                                                                                                           |

The marks and their numbers:

<!-- table: marks -->

| `ppp` | `pp` | `p` | `mp` | `mf` | `f` | `ff` | `fff` |
| ----- | ---- | --- | ---- | ---- | --- | ---- | ----- |
| 16    | 33   | 49  | 64   | 80   | 96  | 112  | 127   |

A note with no strength is played at 0.72 of full, which is 91.

How a text fills its section:

- A text that is too short repeats until the section is full, and you are told. One that
  is too long is refused.
- Without bar lines a text is one run. A rest fills the last bar it reaches.
- An empty bar, with nothing between two lines, is a rest. Where the section has no room
  for it, it is taken as a bar the note before fills: in three bars `C4:8 | | D4:4` is
  `C4:8 | D4:4`.
- In a section with a pickup, a first bar no longer than the pickup is played before
  beat 0, and does not repeat.

A text has no pedal sign. Use the part's [`pedal`](#the-sustain-pedal), or write a chord
as long as it should sound.

<!-- fields: notes -->

| Field      | Takes           | Left out | Out of range | What it is                                                                                                                                 |
| ---------- | --------------- | -------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `notes`    | text, or a list | needed   | refused      | The notes. A text alone in place of the object is this field                                                                               |
| `velocity` | 0.01 to 127     | `0.72`   | brought in   | How hard the notes are played that say nothing of it. Up to 1 it is a share of full, and over 1 it counts to 127. Of a list it is not used |
| `hold`     | 0.05 to 1.5     | `1`      | brought in   | The share of its time that each note lasts: 0.5 is short, and over 1 runs into the next                                                    |

Watch the two scales: in the text `@1` is the softest, and `"velocity": 1` the hardest.

### Notes as a list

Each entry is `[at, beats, note, velocity]`, or an object with those names. `at` is the
beat of the section, and `velocity` is optional: `[1.5, 0.5, "E4", 90]`.

A list is exact. It plays once, bars are not counted, and a note may ring past the end of
the section. Velocities go from 1 to 127. If any lies between 0 and 1, every one up to 1
is read as a share of full, and you are told: `1` is then the hardest and `90` stays 90.
Otherwise `1` is the softest, and you are told that full is 127.

## Steps

One row for each drum, or for each note of an instrument. A recording's row needs no name.

<!-- table: steps -->

| Sign | What it is     | How hard |
| ---- | -------------- | -------- |
| `x`  | A stroke       | 0.72     |
| `X`  | A hard one     | 0.96     |
| `o`  | A soft one     | 0.42     |
| `.`  | A rest         | 0        |
| `-`  | A rest as well | 0        |

Spaces in a row do not count, and bar lines work as in notes. Without them, a row that
divides a bar evenly repeats within it: `x...` strikes every beat. Whole bars repeat until
the section is full, and you are told. A row shorter than a bar is filled with rests, and
you are told. Groups work as in notes: `(x...)*4` is `x... x... x... x...`, in a `rhythm`
too.

<!-- fields: steps -->

| Field   | Takes                                    | Left out | Out of range | What it is                                                                                                |
| ------- | ---------------------------------------- | -------- | ------------ | --------------------------------------------------------------------------------------------------------- |
| `steps` | rows, by the name of a drum or of a note | needed   | refused      | `{"kick": "x...", "snare": "..x."}`, or `{"C3": "x..x..x."}` for an instrument                            |
| `step`  | 1/32 to 4                                | `0.25`   | refused      | The beats of one sign. It has to go evenly into a bar: 0.5 for eighths, 0.3333 for the thirds of triplets |
| `hold`  | 0.05 to 1.5                              | `1`      | brought in   | The share of a step that a note of an instrument lasts. A drum and a recording ring out all the same      |

## Following the chords

The part works out its own notes from the section's `chords`.

<!-- table: styles -->

| `follow` | Plays between | Also written                         | What it does                                                                               |
| -------- | ------------- | ------------------------------------ | ------------------------------------------------------------------------------------------ |
| `chords` | D3 to D5      | chord, pad, pads, block, comp, stabs | Strikes each chord as one                                                                  |
| `strum`  | E2 to E5      | strummed, strumming                  | The same string by string. Of the strokes on one chord every second goes from the top down |
| `arp`    | G3 to C6      | arpeggio, arpeggiated                | One note at a time                                                                         |
| `bass`   | E1 to D3      | bassline, roots                      | The lowest note of its range that the chord stands on: its root, or the note after a slash |

Each chord is voiced so that as little as possible moves from the one before, in the
same section or the one before. Notes under C3 stay at least three semitones apart. Where
two low notes would lie a half step, an octave and a half step, or lower down a major
seventh apart, the nearest voicing without that is used, if the range has one
([what is low](./report.md#what-has-a-reason)). With fewer voices than the chord has notes,
a plain fifth goes first, then the root, then notes above the octave, and the third stays
longest. With more voices, the root doubles first, then the fifth.

`chords` of bowed, blown or sung instruments flow into each other: `chamber-strings`,
`bowed-string`, `flute`, `clarinet`, `horns`, `hand-horn` and `choir`, `solo-violin`,
`solo-viola`, `solo-cello` and `double-bass` with `leftHand` at Fresh bow, and
`string-section` with `way` at Short bows or Thrown bows. A voice that keeps its note holds
it across chords. The rest is held under the next chord until that one has come up: three
quarters of the instrument's `attack`, and a quarter of that chord at most. The held note
is not part of the next chord: no clash is reported, and `read_notes` and the MIDI file end
it where that chord begins. A hand that [performs](#performing) the part still lets go at
the end of a phrase. A `rhythm`, an `every` or a `hold` (even `"hold": 1`) has each chord
struck anew.

Every other instrument strikes each chord anew. If its notes come up slowly, it dips at
every change: a shorter `attack` or a longer `release` in its `params` helps, and so does
writing a note that stays the same as one long note in a list of its own.

<!-- fields: follow -->

| Field      | Takes                                  | Left out                                                     | Out of range | What it is                                                                                                                                                 |
| ---------- | -------------------------------------- | ------------------------------------------------------------ | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `follow`   | `chords`, `strum`, `arp` or `bass`     | needed                                                       | refused      | The style                                                                                                                                                  |
| `range`    | two notes: `["C3", "A4"]`, `"C3-A4"`   | as in the table above, or what of it the sound has           | refused      | The lowest and the highest note. Where a sound has less than an octave of the usual ones, the part plays in the two octaves of it that lie nearest to them |
| `voices`   | a whole number, 1 to 8                 | `4`                                                          | brought in   | How many notes a chord has. Not for `bass`                                                                                                                 |
| `rhythm`   | text, up to 4,000 characters           | none                                                         | refused      | A row of [steps](#steps) to play the chords in, such as `"x..x..x."`. A chord under which no stroke falls is not heard, and nothing says so                |
| `step`     | 1/32 to 4                              | `0.25`                                                       | brought in   | The beats of one sign of `rhythm`                                                                                                                          |
| `every`    | 1/16 to 64                             | 0.5 for `arp`, 1 for a bass that moves, else once each chord | brought in   | The beats from one stroke to the next, counted from where a chord begins. A `rhythm` is taken before it                                                    |
| `hold`     | 0.05 to 1.5                            | `1`                                                          | brought in   | The share of the time to the next stroke that a note lasts. Written, it has every chord struck anew                                                        |
| `order`    | `up`, `down`, `up-down` or `random`    | `"up"`                                                       | refused      | The order of an `arp`                                                                                                                                      |
| `spread`   | 0 to 1                                 | `0.04`                                                       | brought in   | The beats from one string of a `strum` to the next, and half of its time for all of them at most                                                           |
| `line`     | `roots`, `octaves`, `fifths` or `walk` | `"roots"`                                                    | refused      | What a `bass` plays: one note, that note and its octave or its fifth in turn, or a walk that arrives at the next chord                                     |
| `velocity` | 0.01 to 127                            | `0.72`                                                       | brought in   | How hard an `x` is. `X` and `o` are harder and softer than it by as much as they are in the table of steps                                                 |

A field of another style does nothing, with no message: an `order` for a `bass`, or a
`step` with no `rhythm`.

## A motif

<!-- fields: motif -->

| Field       | Takes                                       | Left out | Out of range | What it is                                                                                                                                                                    |
| ----------- | ------------------------------------------- | -------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `motif`     | the name of a motif                         | needed   | refused      | Which one                                                                                                                                                                     |
| `at`        | a beat of the section, or a list, up to 256 | `0`      | refused      | Where it begins, each time. In a section with a pickup it can lie under 0. Notes that would begin past the end are left out, which is told. One that began before it rings on |
| `up`        | a whole number, -28 to 28                   | `0`      | refused      | Steps of the key to move it by, so that it stays in the key. In a piece with none they are semitones                                                                          |
| `semitones` | a whole number, -48 to 48                   | `0`      | refused      | Semitones to move it by                                                                                                                                                       |
| `flip`      | `true` or `false`                           | `false`  | refused      | Upside down around its first note, in steps of the key. In a piece with none they are semitones                                                                               |
| `back`      | `true` or `false`                           | `false`  | refused      | From its end to its start                                                                                                                                                     |
| `stretch`   | 1/16 to 16                                  | `1`      | refused      | How many times as long it is: 2 is half as fast                                                                                                                               |
| `hold`      | 0.05 to 1.5                                 | `1`      | brought in   | The share of its time that each note lasts                                                                                                                                    |

They are applied in this order: `flip`, `back`, `stretch`, `up`, `semitones`. A motif
plays once at each place and does not repeat to fill the section. Where no `at` is given
and it is all the part plays, you are told which bars it leaves empty and which places
would fill them. Its strength is in its own notes.

## Held

<!-- fields: hold -->

| Field  | Takes                               | Left out | Out of range | What it is                                           |
| ------ | ----------------------------------- | -------- | ------------ | ---------------------------------------------------- |
| `hold` | a note, a list, up to 12, or `true` | needed   | refused      | What sounds from the start of the section to its end |

- A note held in one section and the next goes on through both without being struck again.
- `true` is for a recording, which then plays as recorded. For an instrument it holds the
  key's first note, and with no key it is refused.
- A note shifts a held recording as it does [a struck one](#what-a-part-can-play). A loop
  follows the key, not a note, so a note beside one is left out.
- A number under 12 is not a note. It is the share of its time a note lasts, beside
  `notes`, `steps`, `follow` or `motif`.

A sound that dies away dies away when held too. Hold sounds that sustain: a pad, a drone,
a choir, a bed.

## A cut

A recording can be cut into pieces and played in any order. This piece takes the two
bars from the top of the page, holds them for four bars and then cuts them up. Make
`two-dusty-bars` first, since its `break` is that:

<!-- example: examples/pieces/dusty-bars-cut-up.json -->

```json
{
  "title": "Dusty bars, cut up",
  "tempo": 94,
  "key": "F minor",
  "parts": {
    "break": "two-dusty-bars@1",
    "keys": { "sound": "tine-piano", "preset": "Bell tines", "pan": -0.3, "send": { "room": -12 } },
    "bass": { "sound": "ladder-bass", "preset": "Felt bass" }
  },
  "spaces": { "room": { "device": "hall-reverb", "preset": "Tight chamber" } },
  "sections": {
    "runs": {
      "bars": 4,
      "chords": "Fm9 | Dbmaj7 | Bbm9 | C7#9",
      "play": {
        "break": { "hold": true },
        "keys": { "follow": "chords", "range": ["C3", "G4"] },
        "bass": "F1:.75 r:1.25 Ab1:.5 C2 Eb2 F2 | Db2:1.5 r:.5 C2 Ab1:1.5 | Bb1:.75 r:1.25 Db2:.5 F2 Ab2 F2 | C2:1 r Bb1:.5 G1 E1:1"
      }
    },
    "cut": {
      "like": "runs",
      "play": {
        "break": "0-4 | 4-6 2-4 | (0-.5)*2 1-4 | 4-6 4-3 (3-3.25)*4",
        "keys": {
          "follow": "chords",
          "range": ["C3", "G4"],
          "rhythm": "x..x..x...x..... | x..x..x...x..... | x..x..x...x..... | x..x..x...x.x.x."
        }
      }
    }
  },
  "form": "runs cut"
}
```

```sh
kkfonie-studio make-music piece=dusty-bars-cut-up.json
```

Each piece of a cut is written from where it starts to where it ends. Bars, groups,
rests and levels work as in notes. There are no chords or ties.

<!-- try: cuts -->

| What is cut | Written                | What is played                                                                                                              |
| ----------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| loop        | `0-4`                  | From beat 0 of the loop up to beat 4                                                                                        |
| loop        | `4-0`                  | The same backwards                                                                                                          |
| loop        | `0-.5 1/2-1.25 r:2.75` | Places can be fractions                                                                                                     |
| loop        | `2:3 r:1`              | From beat 2, for three beats. A place alone lasts one beat                                                                  |
| loop        | `0-4:2 2-4`            | Two beats of the first, which is let go there                                                                               |
| loop        | `0-2:4`                | Two beats, and silence for two                                                                                              |
| loop        | `(0-.5)*4 2-4@110`     | A group, and a level for one piece                                                                                          |
| loop        | `0-4 \| 6-10`          | Past the end of the loop it goes round. That is told                                                                        |
| recording   | `0s-1.5s`              | From its start to 1.5 seconds. A recording with no beat is cut in seconds, and `s` is needed. A loop can be cut in them too |
| recording   | `3s-1s`                | Backwards                                                                                                                   |

A piece of a loop takes as many beats as it holds. A piece of any other recording lasts
as long as it is and takes the whole beats it needs. A length after it overrides both. A
text too short for the section repeats, as notes do. Pieces that follow on, as
`0-4 4-8`, play as one.

<!-- fields: cut -->

| Field       | Takes                                       | Left out                                 | Out of range | What it is                                                                                                                         |
| ----------- | ------------------------------------------- | ---------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `cut`       | text                                        | needed                                   | refused      | The pieces. A text alone in place of the object is this field                                                                      |
| `speed`     | 0.25 to 4                                   | `1`                                      | refused      | How fast the recording runs, as a tape would: at 0.5 it is an octave lower                                                         |
| `semitones` | -7 to 7                                     | `0`                                      | refused      | How far it is moved in pitch beside that. A loop is brought to the key of the piece as well, and with that it is 7 at most         |
| `at`        | a beat of the section, or a list, up to 256 | `0`, and again until the section is full | refused      | Where the whole row begins, each time. With it the row does not repeat, and its last piece may ring on past the end of the section |
| `velocity`  | 0.01 to 127                                 | `0.72`                                   | brought in   | How hard the pieces are played that say nothing of it                                                                              |
| `tight`     | 0 to 100                                    | `0`                                      | refused      | How near each stroke goes to the beat: at 1 all the way, at 0.5 half of it, and over 1 it may stay that many ms away               |

The beats of a cut are beats of the piece, as the loop sounds in it. A loop of eight
beats at the piece's tempo holds eight. At `"speed": 0.5` it holds sixteen, and `0-4` is
half as much of it. A loop counted at half or double its tempo to fit the piece is counted
that way here too.

A loop is cut at its hits: a cut within 25 ms of one moves to it. A hit rings up to 30 ms
past a cut, 150 ms in a recording with no beat, so nothing clicks. So a piece shorter than
its place leaves silence.

The answer tells you where a row of cuts leaves gaps of silence, and where a stroke is heard
twice because a piece starts 25 to 60 ms before a stroke the piece before already played.
Written rests, as in `2.1s-3s:1.5 r:.5`, are not reported.

`"tight": 1` puts a take with its own beat on the piece's beat. Each stroke moves to the
nearest sixteenth, or triplet where the take plays in those, swung where the part's `feel`
has `swing`. At 0.5 a stroke moves half way. Over 1 the number is how many ms a stroke may
stay off: `"tight": 15` moves only what is further off. A recording other than a loop needs
a beat that [`describe_sounds`](./sound-library.md#what-is-worked-out-about-a-sound) can
find and at least eight strokes, or it is refused. A piece played backwards is not moved.

A loop is always brought to the piece's tempo and key. To play it as recorded, use
`label_sound` with `"loop": false`, and cut it in seconds. To go further than seven
`semitones`, use `speed`: 2 is an octave higher and twice as fast. Where `label_sound` knows
which `note` the recording plays, notes in place of a cut go up to 24 semitones each way,
each starting the whole recording.

Notes over a loop, or over a recording of three strokes or more, restart it each time. The
answer says so once per part, with the alternatives: `"hold": true`, a cut,
`make_instrument` to make an instrument of its strokes, or `label_sound` with
`"loop": false` to mark it as one note.

## Chords

Bars separated by bar lines: `"Dm9 | Bbmaj7 G7:1 | % | N.C."`. A list with the text of
each bar is the same.

- Two chords in a bar share it evenly. A length in beats overrides that: `G7:1`.
- `%` alone in a bar continues the chord before. An empty bar does too, and is told.
- `N.C.`, `NC`, `-` and `r` mean no chord: parts that follow the chords rest.
- With no bar lines at all, each chord gets its own bar.
- Fewer bars than the section repeat until it is full, and you are told. More are refused.

A chord is a capital root, its kind, and after a slash the bass note: `F#m7b5`, `A/C#`.
These are the kinds, on C:

<!-- table: chord kinds -->

| Written after the root | Its notes on C |
| ---------------------- | -------------- |
| nothing, maj, M, ma    | C E G          |
| m, min, mi, -          | C Eb G         |
| 5                      | C G            |
| dim, o, °              | C Eb Gb        |
| aug, +                 | C E Ab         |
| sus4, sus              | C F G          |
| sus2                   | C D G          |
| 6                      | C E G A        |
| m6                     | C Eb G A       |
| 6/9, 69                | C E G A D      |
| m6/9, m69              | C Eb G A D     |
| 7, dom7, dom           | C E G Bb       |
| maj7, M7, ma7, Δ, Δ7   | C E G B        |
| m7, min7, mi7, -7      | C Eb G Bb      |
| mMaj7, mM7, m(maj7)    | C Eb G B       |
| dim7, o7, °7           | C Eb Gb A      |
| m7b5, ø, ø7            | C Eb Gb Bb     |
| 7sus4, 7sus            | C F G Bb       |
| 9                      | C E G Bb D     |
| maj9, M9, Δ9           | C E G B D      |
| m9                     | C Eb G Bb D    |
| 9sus4, 9sus            | C F G Bb D     |
| 11                     | C G Bb D F     |
| maj11                  | C G B D F      |
| m11                    | C Eb G Bb D F  |
| 13                     | C E G Bb D A   |
| maj13                  | C E G B D A    |
| m13                    | C Eb G Bb D A  |
| 13sus4, 13sus          | C F G Bb D A   |
| alt, 7alt              | C E Ab Bb Eb   |

An eleventh leaves out a major third, and a thirteenth its eleventh, as they are played.

Changes and additions can follow any kind, in any order, also in brackets or with commas:
`C7(b9,#11)`.

<!-- table: chord changes -->

| Written                              | What it does                                             | For example | Its notes on C |
| ------------------------------------ | -------------------------------------------------------- | ----------- | -------------- |
| b5, #5, b9, #9, #11, b13             | Moves that note. `-5` and `+5` are the same as b5 and #5 | 7b9         | C E G Bb Db    |
| add2, add4, add6, add9, add11, add13 | Adds that note, also with b or # before the number       | add9        | C E G D        |
| sus2, sus4                           | Puts that note in the place of the third                 | maj7sus2    | C D G B        |
| no3, no5, omit3, omit5               | Leaves that note out                                     | 7no3        | C G Bb         |

## Keys

A key is a root and a scale: `D minor`, `Dm`, `Bb`, `F# dorian`. A root alone is major.

<!-- table: scales -->

| Scale            | Its notes on C     | Also written                   |
| ---------------- | ------------------ | ------------------------------ |
| major            | C D E F G A B      | maj, ionian                    |
| minor            | C D Eb F G Ab Bb   | min, m, aeolian, natural minor |
| dorian           | C D Eb F G A Bb    |                                |
| phrygian         | C Db Eb F G Ab Bb  |                                |
| lydian           | C D E Gb G A B     |                                |
| mixolydian       | C D E F G A Bb     |                                |
| locrian          | C Db Eb F Gb Ab Bb |                                |
| harmonic minor   | C D Eb F G Ab B    |                                |
| melodic minor    | C D Eb F G A B     |                                |
| major pentatonic | C D E G A          |                                |
| minor pentatonic | C Eb F G Bb        |                                |
| blues            | C Eb F Gb G Bb     |                                |

## Tunings

`"tuning": "Just"` plays a piece in a tuning other than the twelve even steps of a piano.
On a part it tunes that part alone: a bell in `"Slendro"` over an untuned band, or a piano
that stays `"Equal"` in a tuned piece. Use a name or id from the
[list of tunings](./tuning.md#the-tunings).

- A tuning stands on the root of the `key`, or of a section's own key. The root sounds as
  usual. With no key it stands on C, and you are told.
- `"By ear"` tunes each note pure over the root of the chord sounding when it starts, so it
  needs `chords`. A note held over the next chord keeps its pitch.
- Notes are written as usual and stay whole keys in the MIDI file and the harmony check. The
  report names the tuning, and each part's own.
- Drums and loops keep their pitch. A recording played by notes is tuned like an instrument.
  One in a drum role is tuned only where its part says so.
- `felt-piano` and `thesis` only have whole keys and go to the nearest, also inside another
  instrument such as `tines-over-felt`, and you are told.

## Moves

A move takes something from one value to another during a section, or [over the whole
piece](#over-the-whole-piece). In a section it is named by owner and control:
`"tune.level"`, `"mix.tape.drive"`. The names in this table are from
[the kettle](#a-whole-one).

<!-- fields: moves -->

| Name             | Takes                       | Left out         | Out of range | What moves                                                                                                                   |
| ---------------- | --------------------------- | ---------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `tune.level`     | -80 to 12                   | as it stands     | brought in   | How loud a part, a group, a space or `mix` is, in dB from where it is with no move. -80 is as good as silent                 |
| `tune.pan`       | -1 to 1                     | where it stands  | brought in   | Where a part stands. Percent is not read here                                                                                |
| `tune.dynamics`  | 1 to 127, or `ppp` to `fff` | as it is written | brought in   | How hard a part plays, over what its notes say. A held note swells with it. Where no number is over 1 all are shares of full |
| `tune.breath`    | 0 to 1                      | as it is set     | brought in   | A control of the instrument, by its key, in its own unit and range                                                           |
| `mix.tape.drive` | 0 to 1                      | as it is set     | brought in   | A control of an effect of a part, a group, a space or `mix`                                                                  |

With `dynamics`, twice as hard makes a struck recording 6 dB louder, and a held or cut one
9 dB, 13 in the highs.

A second effect of one kind has a number after its id: `"keys.auto-filter 2.cutoffHz"`. You
can leave the effect out, as in `mix.drive`. It then means the first device, which for a part
is its instrument, or else the only effect with that control. Name the effect wherever more
than one has the control, since otherwise the first is taken without a message. Where a
section moves one control under both names, the first written wins, and you are told.

A send does not move. Move the space's `level` instead, which counts from the space's own
`level` (0 unless written). Where a part's control has a space's name, as Room of
`felt-piano` does beside a space called `room`, `"keys.room"` is the control, and you are
told. A value under 0 there is meant for the send, and is refused.

What it goes through is one of these:

<!-- try: moves -->

| Written                                            | What it does                                                                                                 |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `-6`                                               | Stays there for the whole section                                                                            |
| `[-20, 0]`                                         | Goes evenly from the first to the last, from the start of the section to its end. There can be more than two |
| `[[0, -20], [8, 0], [12, -3]]`                     | A beat of the section with each value. It waits at the first until its beat, and stays at the last           |
| `[[0, 0], [8, 0], [8, -12]]`                       | The same beat twice is a jump, which takes 5 ms                                                              |
| `{"values": [-20, 0], "curve": "ease-in"}`         | By a [curve](#curves). `values` can be any of those above                                                    |
| `[[0, -20, "ease-in"], [8, 0], [12, -3]]`          | A curve behind a value is for the way from it to the next                                                    |
| `{"lfo": "sine", "every": 2, "from": -9, "to": 0}` | [To and fro](#to-and-fro), once in two beats                                                                 |

A setting with named choices changes halfway between two values, and the check says on
which beat. To change it on a beat, write that beat twice, `[[8, "Play"], [8, "Stop"]]`,
or let each name stand until the next:
`{"values": [[0, "Play"], [8, "Stop"]], "curve": "steps"}`. Waves and bent curves do not
work between names. The plain `filter` keeps one type for the whole render, the last one
it reaches. The type of `auto-filter` changes on its beat.

A drum struck exactly on such a jump can still sound as before. Write a kit change, as in
`drums.club-kit.tune`, a tenth of a beat early: `[[0, 0], [7.9, 0], [7.9, 5]]`.

A move in a section lasts for that section. In the next one the value is back where it was,
or where [its move over the whole piece](#over-the-whole-piece) has got to, unless that
section moves it too. Where a part plays over the bar line and its level jumps back by
more than 6 dB, the check names the bar and the values.

### Curves

<!-- table: curves -->

| Curve      | How it gets from one value to the next                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------- |
| `straight` | Evenly, as it does with no curve                                                                               |
| `ease-in`  | Slowly at first, then fast: after half of the time it is a quarter of the way there                            |
| `ease-out` | Fast at first, then slowly                                                                                     |
| `ease`     | Slowly at both ends                                                                                            |
| `steps`    | It does not: each value stands until the next one. Spread evenly, four of them have a quarter of the time each |

A curve bends in what you hear: octaves for a frequency and dB for a level. So halfway
from 300 to 5000 Hz is 1225 Hz, and with `ease-in` it is at 606 Hz by then.

### To and fro

`{"lfo": "sine", "every": 8, "from": 400, "to": 1600}` goes from one value to the other and
back every 8 beats. On a `level` that is a tremolo, on `pan` it moves side to side, and on
an instrument's fine tuning it is a vibrato.

<!-- fields: lfo -->

| Field   | Takes                             | Left out   | Out of range | What it is                                                                                                                                   |
| ------- | --------------------------------- | ---------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `lfo`   | a [wave](#waves)                  | `sine`     | refused      | How it goes there and back                                                                                                                   |
| `every` | beats                             | needed     | brought in   | How long one round takes. An eighth is 0.5, and a bar of 4/4 is 4. It can be 4,096 beats at most, and so few that 30 rounds go into a second |
| `hz`    | 0.001 to 30                       | needed     | brought in   | How many rounds go into a second, whatever the tempo is. It stands in place of `every`                                                       |
| `from`  | what the control takes, or a list | needed     | brought in   | The end at which a round begins                                                                                                              |
| `to`    | what the control takes, or a list | needed     | brought in   | The other end                                                                                                                                |
| `phase` | 0 to 1                            | `0`        | refused      | Where in a round it begins: 0 is at `from`, and a half at `to`                                                                               |
| `fade`  | 0 to 4,096                        | `0`        | refused      | The beats in which it grows from standing in the middle to its full width                                                                    |
| `curve` | a [curve](#curves)                | `straight` | refused      | How `from` and `to` get from each of their values to the next, where they have several                                                       |

Where `from` or `to` is a list, that end moves too. This filter opens while it wobbles:
`{"lfo": "triangle", "every": 0.5, "from": [200, 900], "to": [700, 7000]}`.

Names from other programs are read, and you are told: `"rate": "1/8"` is `"every": 0.5`,
`"sawtooth"` is `up`, and `min` and `max` are the two ends. A `depth` is not read: give
the two ends.

### Waves

<!-- table: waves -->

| Wave       | How it goes                                                              |
| ---------- | ------------------------------------------------------------------------ |
| `sine`     | Softly, there and back                                                   |
| `triangle` | Evenly, there and back                                                   |
| `up`       | Evenly from `from` to `to`, and at once back                             |
| `down`     | At `to` first, evenly to `from`, and at once back                        |
| `square`   | Half of the time at `from`, and half of it at `to`                       |
| `random`   | Somewhere else between the two in each round, and it stands there        |
| `drift`    | Somewhere else in each round as well, and it glides from one to the next |

Chance comes from the piece's `seed` and is the same every time. Every jump takes 5 ms and
lands on its beat.

### Over the whole piece

`moves` can also go on a part, a group, a space and `mix`. It then runs from the first beat
of the piece to the last, and is named by the control alone:
`"keys": {"sound": "felt-piano", "moves": {"pan": {"lfo": "sine", "every": 16, "from": -0.4, "to": 0.4}}}`.

A section that moves the same control overrides it. After that section the long move
continues where it would have been, not where it left off, and an LFO keeps its phase. A
control with named settings changes from name to name as in a section.

In a piece that loops, an LFO restarts at the seam where its cycle does not divide the
piece's length. A `drift` returns to its start by itself. An effect with its own cycle, such
as `tremolo`, restarts there too: in a piece of four seconds a `rate` of 2.5 with a `drift`
of 0 comes out even, and 2.6 jumps. A game loops every piece, so
[the same holds there for everything that moves](./game-audio.md#bake-and-rehearse).

## The mix

<!-- fields: mix -->

| Field      | Takes                                                                                                   | Left out              | Out of range | What it is                                                                                                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------- | --------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `preset`   | the name of a [ready chain](#a-chain-by-name), as in `"House and garage"`                               | none                  | refused      | The loudness, the peak, the effects and `into` at once, chosen for a kind of music                                                                                                                                   |
| `desk`     | the name of a [desk](#on-one-desk), as in `"iron-desk"`, or a map with its device and what is set in it | none                  | refused      | All of it mixed on one desk: a strip of it on every part and every group, and its sum before the effects of the mix                                                                                                  |
| `loudness` | -40 to -6                                                                                               | `-14`                 | brought in   | How loud the whole is, in LUFS                                                                                                                                                                                       |
| `peak`     | -12 to 0                                                                                                | `-1`                  | brought in   | What no peak goes over, in dBTP                                                                                                                                                                                      |
| `effects`  | a list, up to 16                                                                                        | none                  | refused      | What everything goes through together. It does not go beside a `preset`                                                                                                                                              |
| `into`     | -40 to -6                                                                                               | as the levels have it | brought in   | How loud all of it comes to those effects, in LUFS, with its spaces and with what moves its levels. Left out, the parts together are at -20 as their levels are written, and spaces and moves make that more or less |
| `fadeIn`   | 0 to 128                                                                                                | `0`                   | brought in   | The beats it takes to come in, counted from the first thing that is heard, a pickup among it                                                                                                                         |
| `fadeOut`  | 0 to 128                                                                                                | `0`                   | brought in   | The beats it takes to go out, up to the end of the last bar. What still rings there is cut off                                                                                                                       |
| `moves`    | what changes over the whole piece, [as of a part](#over-the-whole-piece)                                | none                  | refused      | Everything through a filter that opens, or one setting of an effect made another                                                                                                                                     |

Once mixed, the whole is turned to its `loudness`. Where peaks would then pass the ceiling,
a limiter holds them down by up to 12 dB, for about a tenth of a second at each, and clips
what is still over. A big section still stands over a soft one. Music with sharp peaks can
come out softer than asked: the report says what was asked and what it came to, and
[what a big section lost](./report.md#what-being-loud-takes-from-a-big-section) where that
is 1.5 dB or more.

With no fade, a piece ends where it has died away to 60 dB under its loudest, so rest bars
at the end are not in the file. A piece that loops keeps all its bars.

### On one desk

`"mix": {"desk": "iron-desk"}` mixes the whole piece on one desk. Every part ends in a channel,
every group in a group strip, and everything meets in the desk's sum before any other effect of
the mix. There are seven desks:

| Desk             | What it is                                                                   |
| ---------------- | ---------------------------------------------------------------------------- |
| `iron-desk`      | Transformers on every strip: a low end that thickens as it is driven         |
| `valve-desk`     | Tubes on every strip: warm, soft in its peaks, slow to give up               |
| `punch-desk`     | Fast discrete stages: hits stay in front, with a hard edge when it is driven |
| `glue-desk`      | A compressor over the sum that holds the parts together                      |
| `broadcast-desk` | Class A preamps and a broad equalizer                                        |
| `cassette-desk`  | A small desk with a cassette in it: narrow, compressed, a little unsteady    |
| `club-mixer`     | A mixer for dancing: kills, a filter and a loud, clipped sum                 |

`params` are set on all strips alike, as in
`"desk": {"device": "iron-desk", "params": {"amount": 0.7}}`. Every desk has `amount`, how much
of the desk you hear. `place` and `strip` are refused: the kind of strip follows from where it
stands, and each strip gets its own number, in part order, so a part keeps its channel as long
as none is added before it. A sound reaches its strip at -20 LUFS, like any part effect, and its
level is set after that.

A desk works with a chain and with your own effects, which come after its sum. A strip moves
like an effect of its part, under the desk's name: `"pad.iron-desk.gain": [0, 6]`. The document
keeps the one word, and the answer's `mix:` line names it. Changing to another desk, or `null`
for none, drops the old settings and their moves, and you are told.

In code, `deskOperations` does the same for a score
([the score](./score.md#a-whole-mix-on-one-desk)).

### A chain by name

`preset` puts a ready chain on the mix. It sets everything in a mix but the fades and
moves: the loudness, the peak, the effects, and `into`, how loud everything reaches them:
`"mix": {"preset": "Breaks with strings", "fadeOut": 8}`.

<!-- table: chains -->

| Chain                 | What it is for                                                                                                                                               | `peak` | `low` | `body` | `presence` | `air` | `ratio` | `drive` | `driveDb` |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ----- | ------ | ---------- | ----- | ------- | ------- | --------- |
| `Quiet acoustic`      | For a piano, a guitar or a few players with no drums: hardly compressed and with no clip, so where more than 3 dB are held down it takes a lower `loudness`. | -1     | 1.5   | -3     | -2         | 4     | 1.2     | 0.2     | none      |
| `Slow and wide`       | For slow scenes of pads, strings and long rooms: open, with peaks up to 13 dB over the loudness.                                                             | -1     | 2     | -3.5   | -4         | 2.5   | 2       | 0.35    | 10        |
| `Breaks with strings` | For broken beats under strings and other long sounds, and for a small band with drums: lively, with peaks up to 13 dB over the loudness.                     | -1     | 2     | -2.5   | -3         | 1.5   | 2       | 0.3     | 9         |
| `House and garage`    | For house, garage and other music to dance to: dense, with peaks up to 10 dB over the loudness.                                                              | -4     | 2     | -2.5   | -1         | 1     | 2       | 0.25    | 12        |
| `Bright and short`    | For a spot, a jingle or a sound logo: bright, with peaks up to 11 dB over the loudness.                                                                      | -3     | 1.5   | -2.5   | -1.5       | 2.5   | 2       | 0.2     | 11        |

All five aim at -14 LUFS and are built alike:

- `ambient-eq` cuts below 28 or 30 Hz (not in `Quiet acoustic`) and sets four broad tone
  controls in dB: `low`, `body`, `presence` and `air`.
- `compressor` holds the whole together by its `ratio`.
- `tape` colours it by its `drive`, with no hiss.
- `stereo-widener` lowers the sides of the bass by 3 dB and leaves the sides over 1 kHz alone.
- Last, except in `Quiet acoustic`, a `saturator` on its hard curve is driven up by `driveDb`
  and back down by as much, clipping what goes over full scale so the limiter has less to do.

`make-music` prints a chain with every number when a piece names one, and `describe-sounds`
when you ask for one by name. In code all five are in `MIX_PRESETS`.

A chain's `into` brings the piece to it at -20 LUFS, however its parts come and go and
however loud its spaces are. A `loudness`, `peak` or `into` next to the name overrides the
chain's. `into` with no effects does nothing, and you are told. For each dB you lower `peak`,
raise `driveDb` by one.

The saved document has the chain written out as its effects, so a piece keeps its numbers
under a later engine version. Answers still name the chain, with what you changed:
`mix: the chain "House and garage", with ambient-eq.air at 3 (1 in the chain)`.

[A change](#changing-a-piece) can do four things with a chain:

- **Turn one setting** with a one-value move over the whole piece:
  `{"mix": {"moves": {"ambient-eq.air": 3}}}`. That is the same, sample for sample, as
  writing the number in `effects`, and `null` there restores the chain's value.
- **Add or remove an effect** by writing `effects` whole, with every effect that stays. Put
  your own before the `saturator`, or it raises peaks that were cut. Without the `saturator`,
  the low `peak` of the last two chains is left to the limiter alone. It stays, and you are
  told. `null` resets it to -1.
- **Name another chain.** The old chain's loudness, peak, `into` and effects go, with their
  one-value moves, and so does every other `mix` move, in sections too, whose effect or
  control is not in the new chain. Fades and `level` moves stay.
- **Remove it**: `{"mix": {"loudness": null, "peak": null, "effects": null}}`. Its `into` goes
  with the effects.

You are told each time what else goes.

## Changing a piece

`make_music` takes a change to a piece you made, in place of a whole one. This is the
kettle an hour before midnight: slower, no drums, the tune on another instrument, the bass
at half its pace and one section less. Make `kettle-on-the-stove` first.

<!-- example: examples/pieces/kettle-late-at-night.json -->

```json
{
  "from": "kettle-on-the-stove@1",
  "change": {
    "tempo": 66,
    "feel": { "loose": 0.5 },
    "parts": {
      "tune": { "sound": "tine-piano", "preset": "Bell tines" },
      "drums": null
    },
    "sections": {
      "A2": { "play": { "drums": null } },
      "B": { "play": { "bass": { "line": null, "every": 2 } } }
    },
    "form": "A B A2",
    "mix": { "loudness": -20 }
  }
}
```

```sh
kkfonie-studio make-music kettle-late-at-night.json
```

It becomes `kettle-on-the-stove@2`, and the first stays as it was. With another `title`
in the change it becomes the first version of a new piece.

How a change applies. Each time something else goes because of it, you are told.

- An object is merged by name, and what the change does not name stays, also where the piece
  has a text there: `{"hold": 0.5}` on a part that plays `"D4:1 F4:3"` makes
  `{"notes": "D4:1 F4:3", "hold": 0.5}`.
- A text where an object can stand is one field of it: `"tune": "flute"` is
  `"tune": {"sound": "flute"}`, and the part keeps its level, sends and effects. A name alone
  is the `device` of a space or effect, the `by` of a `duck`, the `change` of a `pedal` and the
  `hand` of `performing`. What a part plays works the same while it plays the same way.
- A number and a list are replaced whole. An effect alone in its list is merged instead:
  `{"effects": {"device": "tape", "params": {"drive": 0.4}}}` keeps its preset and other knobs.
  An effect in a list of several loses its preset and every knob you do not name again. Where
  several effects or several things that sound together could be meant, the change is refused.
- `null` removes what is under that name. On a part in a section it removes what that section
  said, and where only the section it is `like` plays the part, the part rests. A removed part
  goes from every section with its pedal and moves. A part that another one follows or ducks
  for cannot be removed.
- Another `sound`, `device` or way to play drops the old `preset`, `params` and the moves of
  its controls, in sections too. Another chain or other `effects` drops the moves of what is
  gone ([a chain by name](#a-chain-by-name)).
- A control that [moves over the whole piece](#over-the-whole-piece) stays where its move puts
  it, whatever the change sets.
- A name that differs only in capitals, accents, spaces or hyphens is the existing one:
  `Tune` is `tune`. This holds for parts, groups, spaces, motifs, sections and the `form`.
  Where more than one could match, none does. Any other sign makes a new name, so `A'` and
  `keys+` are new.
- A new name that lacks what it needs (a part's `sound`, a space's `device`, a section's
  bars or `like`) is refused with the existing names.

In code, `changePiece(document, change)` returns the changed `document`, and in `issues` what
went because of the change.

## What a wrong value is told

A message has the place in the document, the bar where known, what is wrong, and the nearest
right values. These are changes to the kettle, and what you get back:

<!-- told: piece -->

| Written                                                                                                             | Told                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `{"tempo": 400}`                                                                                                    | `tempo: is 400, and a tempo in beats per minute goes from 20 to 300`                                                                                                                          |
| `{"tempo": "fast"}`                                                                                                 | `tempo: is "fast", where a tempo in beats per minute is meant, from 20 to 300`                                                                                                                |
| `{"seed": 1.5}`                                                                                                     | `seed: is 1.5, where a seed for what is left to chance is meant, a whole number`                                                                                                              |
| `{"loop": "yes"}`                                                                                                   | `loop: is "yes", where true or false is meant`                                                                                                                                                |
| `{"parts": {"keys": {"level": 40}}}`                                                                                | `parts.keys.level: a level in dB goes from -40 to 12: 40 was brought to 12`                                                                                                                   |
| `{"parts": {"keys": {"pan": 30}}}`                                                                                  | `parts.keys.pan: a pan goes from -1 to 1: 30 was read as 30 percent`                                                                                                                          |
| `{"parts": {"Tune": {"level": -3}}}`                                                                                | `parts.Tune: was read as tune, as the part is called`                                                                                                                                         |
| `{"parts": {"flute": {"level": -3}}}`                                                                               | `parts.flute: is not in it, and names no sound, which a new part needs. It has tune, keys, bass and drums.`                                                                                   |
| `{"parts": {"keys": {"sound": "felt-pino"}}}`                                                                       | `parts.keys.sound: there is no instrument and no preset "felt-pino". Nearest: felt-piano, Close felt piano, Felt magnet piano.`                                                               |
| `{"parts": {"keys": {"preset": "Loud"}}}`                                                                           | `parts.keys.preset: felt-piano has no preset "Loud". Nearest: Soft thud, Lean, Pedal down.`                                                                                                   |
| `{"parts": {"keys": {"send": {"hall": -12}}}}`                                                                      | `parts.keys.send.hall: there is no space "hall". Nearest: room.`                                                                                                                              |
| `{"mix": {"volume": 0}}`                                                                                            | `mix.volume: there is no "volume" here, where preset, desk, loudness, peak, effects, into, fadeIn, fadeOut and moves can stand`                                                               |
| `{"mix": {"preset": "Techno"}}`                                                                                     | `mix.preset: "Techno" is not a chain for the mix, which is one of Quiet acoustic, Slow and wide, Breaks with strings, House and garage or Bright and short`                                   |
| `{"sections": {"B": {"play": {"tune": {"motif": "cal"}}}}}`                                                         | `sections.B.play.tune.motif: there is no motif "cal". Nearest: call.`                                                                                                                         |
| `{"sections": {"A": {"play": {"tune": "x..x"}}}}`                                                                   | `sections.A.play.tune: "x..x" says when and not what: name the note, as in {"steps": {"C3": "x..x"}}`                                                                                         |
| `{"sections": {"A": {"play": {"drums": {"steps": {"cowbell": "x..."}, "step": 4}}}}}`                               | `sections.A.play.drums.steps.cowbell: "Drum Kit" has no "cowbell". It has kick, sub, snare, brush, rim, closed hat, shaker, open hat, clap, low tom, tick and high tom, and club-kit has one` |
| `{"sections": {"B": {"moves": {"keys.level": [[8, 0], [4, -3]]}}}}`                                                 | `sections.B.moves.keys.level[1]: stands on beat 4, and the value before it on 8: they go on in time`                                                                                          |
| `{"form": "A C B"}`                                                                                                 | `form: there is no section "C"`                                                                                                                                                               |
| `{"form": "A B"}`                                                                                                   | `form: does not name "A2", so that is not heard`                                                                                                                                              |
| `{"sections": {"B": {"play": {"tune": "call"}}}}`                                                                   | `sections.B.play.tune: "call" has 9 beats and is played once, so bar 4 is empty. {"motif": "call", "at": [0, 12]} plays it to the end`                                                        |
| `{"sections": {"B": {"play": {"drums": {"steps": {"rim": "x..."}, "step": 4}}}}}`                                   | `sections.B.play.drums: takes the place of all that "drums" does in A2, so brush, closed hat and kick are silent here`                                                                        |
| `{"parts": {"crash": "club-kit"}, "sections": {"A": {"play": {"crash": {"steps": {"crash": "x..."}, "step": 4}}}}}` | `parts.crash: is as loud as a whole kit, as its name says no role. "role": "hats" puts it 10 dB under the kick`                                                                               |

These are texts for one bar of 4/4:

<!-- told: notes -->

| Notes          | Told                                                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `D4:3 F4:2`    | `holds 5 beats, which is 2 bars where the section has 1`                                                               |
| `D4:1 F4:2`    | `holds 3 beats, so a rest of 1 was added to fill 1 bar`                                                                |
| `D4:4 \| F4:4` | `holds 2 bars where the section has 1`                                                                                 |
| `D:4`          | `bar 1: "D" needs its octave, as in D4. Nearest: D4.`                                                                  |
| `D4 :2`        | `bar 1: ":2" stands alone, and belongs right after a note, as in C4:2`                                                 |
| `D4:2~@92 D4`  | `bar 1: "D4:2~@92" was read as D4:2@92~: the ~ of a tie is written last, behind the length and how hard it is`         |
| `D4:1*4`       | `bar 1: "D4:1*4" says how often it is played, and only a group can, as in (C4:1 D4:1)*2. Nearest: (D4:1)*4.`           |
| `D4:4@MF`      | `bar 1: "D4:4@MF" has a level that is no whole number from 1 to 127 and no mark from ppp to fff, as in C4@80 or C4@mf` |
| `D4@0.5 r:3`   | `bar 1: the level in "D4@0.5" was read as a share of full, @64: levels go from 1 to 127`                               |
| `[D4 F4 A4`    | `bar 1: "[D4 F4 A4" is not closed with a ]`                                                                            |

<!-- told: chords -->

| Chords      | Told                                                                                                                                                           |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Hm7`       | `bar 1: "Hm7" is no chord that can be read: one is written as in Dm9, F#m7b5 or A/C#, its length in beats as in Dm9:2, and none as N.C. Nearest: Bm7, Bm, B7.` |
| `Dm9:2`     | `bar 1: the chords take 2 beats where the bar has 4, so "Dm9" lasts 2 longer`                                                                                  |
| `Dm9 \| G7` | `2 bars of chords stand where the section has 1`                                                                                                               |

In a tool's answer the wrong ones come first, and the rest under "filled in or mended". The
same message for several parts or bars is one line, and so are texts repeated to fill their
section, which come last. `checkPiece` returns both as `issues`, and `issueLine` prints one as
above.

The two differ on a `sound` name that does not exist. `checkPiece`, which knows only what
ships, refuses it, as above. `make_music` looks further and takes the nearest name:
`felt-pino` becomes `felt-piano`, and `nope` becomes `ui-error`. It says so under "filled in or
mended", so look there when a part sounds like something else. A dashed name that is no typo,
such as `own-kick-c2` from another machine, is refused too, unless each of its words describes
a sound, as in `warm-pad`, or the match has each of them.

## Limits

What a table above gives no limit for:

<!-- table: limits -->

| What                                                                 | At most |
| -------------------------------------------------------------------- | ------- |
| Minutes of a piece                                                   | 10      |
| Minutes of all its parts added up                                    | 90      |
| Characters in a name                                                 | 48      |
| Characters in the text of a motif                                    | 20,000  |
| Notes, strokes or chords of one text, with its rests and its repeats | 20,000  |
| Times a group is played                                              | 64      |
| Groups in each other                                                 | 8       |
| Things a part plays at once                                          | 8       |
| Values of a move                                                     | 64      |
| Things told of each kind                                             | 60      |
| Things told of one text of notes, steps or chords                    | 20      |

A part counts while it sounds, plus 12 s of ring, and not while it rests longer than that.
Where there is more to tell, a last line says how much more. A tool's answer has room for
fewer ([how many](./headless.md#make_music-and-make_sound)).

- A send belongs to a part, so a single drum of a kit has none. Give the drum a part of its
  own with the same kit and a `role` such as `snare` or `hats`. Its loudness then follows
  that role and the part's `level`, not the kit's balance.
- A section nobody plays in is not silent: what was struck before rings on, and so do the
  spaces. `"moves": {"mix.level": -80}` in that section silences them. Noise a mix effect
  makes by itself, such as tape hiss, stays.
- A recording lasts ten minutes at most ([what is read](./sound-library.md#what-is-read)).
  Cut what you need out of a longer file.
- The report measures and does not listen. No problem found means none of the things it
  looks for was there.

## The notes of a finished piece

Next to every piece's WAV file is a MIDI file of the same name, to open in your music
program. The answer gives its path after `midi:`. It has a track per part: a part that
follows the chords has the notes it made, and a part that plays a recording has the notes
heard in it ([what is in it, and what is not](./headless.md#read_notes)).

`read_notes` gives the same as text, part by part, in the notation of this page:

```sh
kkfonie-studio read-notes of=kettle-on-the-stove@1 section=A part=bass
```

```
This is kettle-on-the-stove@1 ("Kettle on the stove"), a piece that was made here.
midi: /home/you/songs/live-mix/kettle-on-the-stove/kettle-on-the-stove@1.mid

"Kettle on the stove" is 0:44 long: 16 bars at 88 BPM in Bb major.

bass (String Bass): made of the chords, 40 notes, E1 to G2.

Keys of which nothing is said sound their own note alone, struck once.

A, bars 1 to 4
chords as written: Bbmaj9 | G7b9 | Cm9 | F13
bass: Bb1:2 F2:2 | G1:2 D2:2 | C2:2 G2:2 | F1:2 C2:2
```

The file path is shortened here.

Clashing notes between parts are checked twice. `make_music` with `"check": true` checks
before rendering, and the report checks the finished sound. Both name the two notes with
bar and beat, and say what would fix it
([what is told, and what has a reason](./report.md#whether-the-notes-go-together)).
Where a section has no `chords`, the chords are worked out from what the parts play.
Written chords are more reliable.

## Tests

`src/headless/__tests__/docs-examples.test.ts` holds the tables on this page to the code and
renders the first example. The `piece-*` and `music-*` tests in `src/headless/__tests__` hold
what the engine does with a document. Not held by tests: what a
[recording](#what-a-part-can-play) does with `hold` and notes, whether the lists of other
words for roles and drums are complete, and the figures between the tables.

The role depths, the feel and the chord voicing were measured, not checked by ear.
