# The report, and how far it can be believed

When you make or measure a sound you get a report on it: what is wrong, what fixes it,
how loud the piece and each part are, and what the notes show. `make_music`,
`make_sound` and `measure_audio` answer with one, and so does `reportPiece` in code.

```ts
import { readFile } from 'node:fs/promises'

import {
  checkPiece,
  renderPiece,
  reportPiece,
  reportText,
} from '@kieranklaassen/kkfonie-studio/headless'
// In Node, this reads the engine's files from the disk.
import '@kieranklaassen/kkfonie-studio/node'

const { piece: written } = JSON.parse(await readFile('first-light.json', 'utf8'))
const { piece, document } = await checkPiece(written)
if (!piece || !document) throw new Error('The piece has mistakes: print its issues')
const { report } = await reportPiece(await renderPiece(piece), document)
console.log(reportText(report))
```

The whole program is [examples/headless/first-piece.ts](../examples/headless/first-piece.ts),
and the lines of the text are listed in [headless.md](./headless.md#the-report).

The report is measured. The tools at the end of this page let a person say whether it is
right.

## How to read it

A report has two kinds of finding. A problem is wrong in anyone's ears. A remark may be
meant: it is worth a look, and nothing has to change.

Both have a `code`, a sentence in `said`, and can have `at` (when it is heard), `parts`
and `sections`. A problem also has what was `measured` and `wanted`, `bySection` for the
figure of each section, and mostly a `try`: a change you can send to `make_music` as it
is. Where no change can be written, `how` says what to do. What only came near to being a
problem is in `close`. What nothing looked at is in [`unseen`](#what-was-not-looked-at).

```json
{
  "code": "hidden_part",
  "said": "\"pad\" is covered in 2 bars of B: 4% of its loudness is left …",
  "at": [{ "seconds": 20, "lasts": 4, "section": "B", "bar": 11 }]
}
```

Levels are in dB, loudness in LUFS, and `null` is a figure with nothing to measure.
`whole.loudest` is the loudest 50 ms and `whole.momentary` the loudest 400 ms.
`whole.lean` is how many dB the right side is louder than the left: under 0 where the
left is louder, 200 or -200 where one side is empty.

`make_music` with `"check": true` gives what needs no sound before anything is rendered:
[the notes](#whether-the-notes-go-together), [how they are struck](#whether-a-hand-plays-it),
[the figure of the chords](#whether-the-chords-go-round) and
[who joins a groove](#whether-anybody-joins-them).

### Problems

| Code              | What it means                                                                | What to do                                              |
| ----------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------- |
| `silent`          | Nothing is heard at all                                                      | Check that the parts play                               |
| `silent_part`     | A part plays and is more than 35 dB under the whole, rooms included          | Send `try`, or give it another sound                    |
| `hidden_part`     | Others cover a part: under 7% of its loudness is left                        | Send `try`, move it an octave, or let it rest           |
| `far_part`        | Its moves or ducking keep a part 15 dB or more down most of the time         | Send `try`, or let what ducks it take less              |
| `crowded_low_end` | A part is as strong as the bass down where the bass lives                    | Cut it off under the Hz it names, or play it higher     |
| `empty_section`   | A section has a silence of 3 s or more that is over half of it               | Send `try`, or give it something to play                |
| `loudness_missed` | It did not come within 1 LU of the loudness asked                            | Ask for what it came to, or soften what strikes hardest |
| `clipped`         | The sound is flat at full scale                                              | Make it again with a lower level                        |
| `cut_ending`      | The sound stops while it is still loud                                       | Give it a fade out, or time to ring out                 |
| `one_sided`       | One side is 6 dB or more under the other                                     | Send `try` ([more](#what-lies-on-one-side))             |
| `clash`           | Two parts hold notes a half step apart, and nothing in the music asks for it | Write one of the notes that `said` names                |
| `clash_in_part`   | One part holds two low notes a half step apart                               | Write the other note, or fewer notes                    |
| `chord_rings_on`  | A low note of the chord before is louder than the new note it rubs with      | End it sooner, or send less to the room                 |
| `overtone_clash`  | A strong overtone of a low part rubs with a note of another part             | A narrow cut at that overtone, or a shorter note        |
| `out_of_tune`     | A part or a note lies 15 cents or more beside the others                     | Move it by the `semitones` it names                     |
| `tone_outside`    | A held note is in neither the chord nor the scale                            | Write one of the notes that `said` names                |
| `unwritten_notes` | An instrument sounds other notes than its keys, or a second note with each   | Other notes, or another sound                           |
| `gone_in_mono`    | It, or a part, is nearly gone on one speaker                                 | Another sound, or none of what widens it                |

`missing`, `never_heard`, `covered_line`, `held_down`, `cut_music` and `gap_in_music` are
said of the rehearsal of a game alone ([game-audio.md](./game-audio.md)).

### Remarks

| Code              | What it means                                                                                | What to do if it is not meant            |
| ----------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `wrong_notes`     | Written notes lie outside both the chord and the key                                         | Write other notes                        |
| `rubbing_notes`   | Long notes lie a half step over a note of the chord                                          | Other notes, or shorter ones             |
| `low_thirds`      | A part plays notes a third or less apart far down                                            | Spread them, or move them up             |
| `drum_off_key`    | [A drum with notes of its own](#a-drum-that-rings-at-notes-of-its-own) rings outside the key | Tune the kit, or another ride            |
| `muddy_pedal`     | Low notes ring on under a pedal into another harmony                                         | Let the pedal up with the harmony        |
| `close_tones`     | Two notes a half step apart, with [a reason](#what-has-a-reason)                             | Ask whether it is meant                  |
| `struck_at_once`  | Every chord of a part starts in one instant                                                  | Give it a hand with `performing`         |
| `one_touch`       | A part strikes all its notes about as hard                                                   | Write how hard each note is              |
| `no_figure`       | Over drums that go round, the chords never settle on a rhythm                                | Give the chords a rhythm that comes back |
| `bare`            | Over drums that go round, hardly anybody joins the beat, the bass and the chords             | Add what it names                        |
| `hollow`          | Between the strokes of a groove the middle of the mix falls away                             | Turn up or add what it names             |
| `bare_tone`       | A tune from C5 up is nearly plain sines                                                      | The drive or preset it names             |
| `limited`         | Its peaks are held down 6 dB or more to be as loud as asked                                  | Ask for a lower `mix.loudness`           |
| `too_peaky`       | Its peaks are too high to be [as dense as the recordings](#as-loud-and-as-dense)             | Drive on parts, groups or the mix        |
| `lopsided`        | A band lies 6 dB over an even mix, or outside the recordings                                 | An EQ on that band                       |
| `dark`            | Its highs lie 12 dB under an even mix, or under the recordings                               | Brighter sounds, or open a filter        |
| `dry`             | Nothing stands in a room or has an echo                                                      | Send some parts to a space               |
| `wet`             | [Its rooms ring on](#whether-the-rooms-ring-on-into-what-comes-next) into the next note      | The shorter room it names                |
| `clean`           | Nothing drives, holds together or roughens any of its sounds                                 | A drive or a compressor                  |
| `narrow`          | Its sides lie 16 dB under the middle, or under the recordings                                | Pan parts, or send them to a space       |
| `one_loudness`    | All sections lie within 2.5 LU of each other                                                 | Make a section softer or louder          |
| `all_play`        | Every part plays in every section                                                            | Leave a part out somewhere               |
| `same_again`      | A section comes three times or more and is written once                                      | Write a variation                        |
| `one_bar`         | A part plays one bar twelve times or more, and nothing else                                  | Write other bars                         |
| `silence_before`  | It begins with more than a second of silence                                                 | Start sooner                             |
| `silence_inside`  | It is silent for more than 3 s between two sounds                                            | Fill or shorten the gap                  |
| `sudden_end`      | It falls from 20 to 40 dB under the whole in less than half a second                         | Fade it, or let it ring                  |
| `over_full_scale` | Its peaks go over full scale between the samples                                             | Turn it down                             |
| `held_noise`      | [A noise stands still](#a-noise-that-stands-still) under most of it                          | Play it less, or turn it down            |
| `ringing_stroke`  | [A short high tone](#a-tick-at-one-pitch) comes back as a tick                               | The cut it names                         |
| `off_the_beat`    | [A recording strays](#a-take-that-strays-from-the-beat) from the beat or another part        | The `cut` or `late` it names             |
| `low_note_stops`  | [The low note of the last chord](#whether-the-last-chord-keeps-its-low-note) stops first     | Write that note longer                   |
| `as_made`         | Something in the bank or script of a game came out otherwise than written                    | See [game-audio.md](./game-audio.md)     |

## When it is heard

`at` has up to three times: the worst, then the worst of each other section, then the
rest. No two begin in the same bar, or within two seconds where there are no bars. Each
has `seconds` and `lasts`, to a tenth of a second, and in a piece `section`, `bar`
(counted from 1 over the whole piece) and, for one stroke, `beat`. It can name the
`parts` meant there. Notes that do not go together have `notes`, the one to change first,
as in `["Eb4", "D4"]`, and `over` for the chord it is heard over.

The text gives the worst time of each problem, `at 0:20 (bar 11)`, and none of a remark.
Which times each code gives is in [report-places.md](./report-places.md). A finding about
the whole, such as `dark`, or about all a part plays, such as `one_touch`, has no time.

`hidden_part` is said over a whole section, or over two bars in a row that last two
seconds. It passes over a part that comes in or dies away (its level moves one way by 15
dB or more), one that was taken out (60 dB under its highest), and one that is there to
[`duck`](./pieces.md#duck) for at a `level` of -30 or less. Parts that play the same notes,
or in octaves, count as one: `"pad", with "flute" along`.

Its `try` turns the part up in the covered bars by 12 dB at most, to a `level` of 6 at
most beside what leads. Past that, `how` says to move it an octave or let it rest. A part
that is heard only through its room has both figures in its line, `-57.6, -33.9 with its
spaces`, and the second as `withSpaces`.

A report kept before times existed has neither `at` nor `close`.

## Whether a hand plays it

`struck_at_once` is said of a part with eight chords or more where the middle chord takes
less than 10 ms from its first note to its last. No whole performance of 88 by 22 pianists
was that tight. A part that [performing](./performing.md) plays by hand is passed over.

`one_touch` is said from twelve strikes on where, leaving out a tenth at each end, the
hardest is less than 1.5 times the softest. A chord is one strike. Of a part whose
[figure](#whether-the-chords-go-round) goes round with the drums, it asks whether the
strokes inside the figure differ by 1.5 dB:

```
"keys" strikes all 5 strokes of its figure about as hard: "@" behind a note, or X, x and o in a "rhythm", say how hard
```

Neither looks at a kit, a part behind the others by its role, an instrument that grows
into its notes, or pieces of a recording. `one_touch` skips a bass that a hand plays or
that plays with drums. Expect it wherever nobody wrote how hard notes are struck and no
hand plays them.

## A drum that rings at notes of its own

The ride of `club-kit` and its presets rings at D7, A7, E8 and G8, moved only by the kit's
`tune`. `drum_off_key` says so where A7, E8 or D7 lies outside the key of a section, and
names `ride-cymbal`, which has no note. With `"check": true` it goes by how loud the
strokes are written. In a made piece it goes by up to sixteen strokes, where a note stands
14 dB over what lies around it in more than half. It goes by the key, not the chord, and
says nothing in a piece with no `key`. No other drum is looked at.

## Whether the chords go round

Over a drum machine the chords and the bass are mostly a figure of a bar or two. The
rhythms of a part's bars are set side by side, with notes within 70 ms as one stroke, and a
late hand, a rolled chord or swing makes no other rhythm. A rhythm of one to four bars goes
round where it is the same in more than half of the stretches. The part's line says
`16, 7 different, 1-bar figure`, and the report has `figure`.

`no_figure` says that the chords never settle. It is said only where nine tenths of the beat
goes round the same each time, chords lie over it for eight bars, and no rhythm is in four
tenths of what they play. Over exact drums a free part can be meant: leave the remark then.

## Whether anybody joins them

`bare` says that over drums that go round, a bass and a figure in the chords, nobody else
plays. It is counted from the notes, in four-four bars where the chords have a rhythm.
Who joins in: a part with a rhythm of its own, one that moves through most of the bar, one
that still sounds a beat later, and a recording. The beat, hats that do not move,
`texture` and `effect` do not count. A bar is bare where two or fewer join. It is said
where sixteen bars or more are looked at and more than half are bare, and names what is
missing: a held chord, a shaker in sixteenths, a voice that answers.

Once the piece is made the sound decides. Where a room or a long tail fills the gaps,
nothing is said. Where [a hole](#how-much-is-left-between-the-strokes) is there, the same
sentence says how deep.

## How much is left between the strokes

In the finished sound, where chords with a figure lie over drums that go round, it measures
250 to 2,500 Hz in each sixteenth over four rounds of two bars. How far the emptiest two
sixteenths lie under the round is the depth, and from 10 dB on it is a hole. While a cymbal
rings only the other parts count. Each section has its depth as `hole`, and a line under
the balance lists them: `a 8, b 35, c 8`.

`hollow` is said where 16 bars or more have a hole:

```
between the strokes of "keys" what lies from 250 to 2500 Hz falls by 14 dB for two sixteenths or longer, in every two bars from beat 3.25 of the first, and so in 24 bars: unless that is the point, turn up "pad", which holds there and is too soft, to a "level" of 2
```

It names a part that holds in the holes and the level that leaves them 8 dB deep. Where
nobody holds, or it would take a level over 12, it names a left hand that holds the
chords, or a part of its own:

```
fill that with a left hand on a sound that does not die away, which holds the two lowest notes of each chord until the next stroke, 4 dB under the chords and with a "duck" under the kick, or with a part like {"sound":"choir","preset":"Humming","level":3} that plays {"follow":"chords","range":"G3-Eb4","voices":2}
```

Other metres get the figures and no remark.

## Whether a tune has overtones

`bare_tone` says that the notes of a tune are nearly plain sines, as a sound that is full
at middle C can be two octaves up:

```
"lead" plays 46 notes from C5 up that are nearly plain sines, with all their overtones together 38 dB under the note itself: unless that is the point, {"device":"saturator","params":{"curve":"Tube","driveDb":18}} at the end of its "effects" gives them more, and "preset": "Barking stage" has more of its own
```

It looks at `lead` and `voice` parts from C5 up. A note is plain where its overtones lie
more than 28 dB under the first partial, a first guess. It is said of phrases of eight
notes or more, seven tenths plain. Bells, struck bars, cymbals and recordings with no known
note are left out. Where a low-pass filter on the part takes the overtones, it names the
`cutoffHz` that opens it.

## Whether the last chord keeps its low note

`low_note_stops` says that the low note of the last chord is let go while the rest rings:

```
"bass" lets go of C2 under the last chord, the rest of which rings on for 5.9 s, and what lies from 30 to 120 Hz falls by 25 dB more than that rest: write that note 11 beats longer, or end the others with it
```

It looks at notes under C3 held a second or longer, in the last place where three keys or
more sound together. Nothing is said where the note dies away while it is held, where the
whole chord ends at once, in a piece that goes round, or while anybody still strikes
something, such as a bell over the last chord.

## Whether the rooms ring on into what comes next

`wet` says that the rooms still ring when the next note comes:

```
its rooms ring on into the next note: half a second after one they are still 24 dB under what is played by then, and 27.5 dB under leaves it alone. It is most in "B". Most of it is "guitar" in "plate": {"spaces":{"plate":{"params":{"decay":0.54}}}} is short enough
```

Each [space](./pieces.md#spaces) is knocked with a burst of noise to learn when it gives a
part back. What comes back half a second or later is held against what is played then,
and the mean must stay under -27.5 dB. An echo, and a reverb among the effects of a part,
a group or the mix, are not counted. The piece and each section have `rooms`: `all`, the
`late` part, and the `space` and `part` that give most. The fix makes the room shorter,
never under half as long or 0.4 seconds, and then turns it down. A no to it holds until
the rooms are 3 dB louder.

The limit was set on nine pieces a listener judged. It finds a piece that drowns, not rooms
that are only longer than somebody likes.

## The kick over the bass, and what a small speaker leaves

These are figures, not remarks:

```
kick over what plays between its strokes, from 30 to 120 Hz and before the finish: +6.3 dB
on a small speaker: a loses 11 dB more than the others and 99% of "bass" is lost, with nobody who plays its line higher
```

- `kickOver` of the piece: how far the kick stands over what plays between its strokes, 30
  to 120 Hz, before the effects of groups and mix. Left out with eight strokes or fewer.
- `small` of a section: how strong it is over 200 Hz. A section that loses 8 dB more than
  the best one is named.
- `low` of a part: the per cent of its power under 250 Hz, and `higher` whoever doubles it
  higher. A bass with 95% down there and nobody higher is named.

## What a tick is told by

A hat or a rim can be soft by loudness and still stand over the rest at each stroke. Its
line says so, `-33.0, peaks 5.6 dB over the rest in B`, and the part has `peaks` with its
`section` and how far `over`. It is told from 3 dB on, for strokes that are over within
six hundredths of a second.

## What the kick rings on

The kick of a computed kit rings on a note. Where a move of `"kick.kit"` or the kit's
`tune` can change it, the line under the part says the note by section, and the part has
`kick`:

```
  kick rings on: F1 in A and C, G1 in B, F1 and then G1 in D
```

## Whether the notes go together

Each part of a finished piece is also heard alone, as loud as it is in the mix, and what
sounds in it is held against the others. So a note counts for as long as it rings, under a
pedal too, and an instrument that sounds other notes than its keys is found out. A part in
[a tuning](./tuning.md) is heard at the tuning's pitches. This gives the eight note
problems: `clash`, `clash_in_part`, `chord_rings_on`, `overtone_clash`, `out_of_tune`,
`tone_outside`, `unwritten_notes` and, of a part, `gone_in_mono`.

A clash lasts 0.4 of a beat or longer, or comes back in three bars. The two notes lie
within 20 dB of each other, and neither more than 22 dB under all that sounds. A part's
fault is one problem, told by its worst place. A note is for whoever wrote it to choose,
so `said` names two that fit: `Write D4 or F4 for Eb4 in A, bar 2, beat 1`. Of two notes
that rub, the one further outside the chord and scale has to change. Remarks such as
`wrong_notes` leave out notes that a problem names.

`make_music` with `"check": true` holds the notes to the same rules before rendering, from
a few keys of each instrument struck through its effects. What only the sound shows is
left to the report: what rings on after damping, what a room gives back, the overtones of
a recording, and what a drum rings on. The check names parts whose recorded notes nobody
could read: `not made out: the notes in "pads", which is a recording.`

### What has a reason

A half step is no problem where the chord has both notes, or where one of them is a colour
of the chord, is held while the chords change, is passed by a line by step, resolves by a
step within two beats, comes from the chord before or after, moves in a line of half
steps, is a blue note, doubles another part, or only rings on after its key. The plainest
of these are told as `close_tones`, so a person can be asked. A walking bass may pass
notes outside the chord.

Low down no chord is a reason: a half step under D4, a half step and an octave where the
lower note is under D4, and a major seventh under D3 are told from a quarter of a second
on. Where no chord is written one is read from what sounds. A cymbal has no note.

### How far it can be believed

On 164 short pieces made for it, in which every note is known, it told 81 of 83 faults
planted on purpose. It told nothing in 350 bars of pieces with nothing wrong, and 10 wrong
places in 328 other bars of pieces with a fault.
Of 102 four-bar turns that are right but have a half step in them, it told a problem in 2
to 5.

It can go wrong where a low drum rings between two keys, where an instrument sounds an
octave over its keys (taken as playing them), where a note an octave over a louder one in a
recording is taken for its overtone, where no chord is written and a wrong note is read as
part of the chord, and where a figure stays put while the chords change. A note right at a
limit (0.4 beat, 10 dB, 15 cents) can be told in one version and not the next. Whether a
person minds what it finds is not known.

## What lies on one side

`one_sided` (one side 6 dB or more under the other, by `lean`) and `gone_in_mono` (6 dB
lost on one speaker) are told of a piece, a sound effect and a file. In a piece the parts
that make it lean are named, and the change is `"pan": 0`, the same without a moving pan,
or `{"device": "utility", "params": {"width": 0}}` last in the part's effects where its
sound leans. Where the effects of the mix, a group or a space do it, they are named in
words. In a sound effect the `width` of each recorded layer goes to 0. For a file from
elsewhere the report says to turn the softer side up, copy the louder one to both, or flip
one side.

It is not told where parts that are far apart even out, where a sound effect's own recipe
puts it on a side, where a solo leans in a piece that does not, or in the rehearsal of a
game.

## What being loud takes from a big section

The [last limiter](./headless.md#how-it-renders) of a loud piece takes more from a big
section than from a soft one. `liftLost` says how much less the loudest two seconds stand
over the rest since then, in dB. From 1.5 dB on there is a line:

```
lift: holding its peaks down took 1.8 dB from how far its loudest two seconds stand over the rest: ask for a lower "mix.loudness", or hold them down in the parts they come from
```

It does not see what the effects of the mix took before the limiter.

## What is heard at once

Seven remarks are about what strikes a person on the first hearing: `no_figure`, `bare`,
`hollow`, `bare_tone`, and the three below. Each is said once, before the other remarks,
and the first line names it: `no problem found, but look at ringing_stroke first`. They are
said of a piece only, looked for in each part alone, and say what to write:

```
"drums" strikes one short tone of 8500 Hz 16 times, up to 4.1 dB over the whole mix around it, which is heard as a tick: {"device":"parametric-eq","params":{"band4Freq":8500,"band4Gain":-10,"band4Q":8}} at the end of its "effects" takes it out
```

### A tick at one pitch

`ringing_stroke` looks at 4 to 14 kHz for strokes with most of their sound at one pitch,
that die within 60 ms, more than five of them within a semitone. A part that is little but
the tick gets a lower `level` or another sound. Parts with the role `effect` or `texture`
are let be, so give a metronome one of those.

### A noise that stands still

`held_noise` looks at 2.2 to 11 kHz for bands that hardly move and have no tone. It is said
where the noise is noticed (18 dB under the mix) in more than 14% of the piece and there
(27 dB under) in more than 40%. Play a noise that is meant in no more than a third of the
piece, or turn it down. Breath, a ringing ride and stirred brushes are let be. The fix
names the part, `de-noise` for a recording, or the effect setting that makes it, such as a
tape's `hiss`.

### A take that strays from the beat

`off_the_beat` holds the strokes of a recording against a drum that keeps the beat. What a
take does the same each time, such as swing or being late, is taken off first. It is said
where the latest tenth of twelve strokes or more lies 40 ms behind the earliest. Echoes and
tremolos are let be. `"loose": 0.5` or more in the `feel` says it is meant. The remark names
[a cut](./pieces.md#a-cut) with `"tight": 1`, as `{"cut": "0-8", "tight": 1}`, or for a take
that drifts, how much faster or slower it is. `describe_sounds` with a `tempo` says the same
[of a recording](./sound-library.md#what-is-worked-out-about-a-sound).

### Two parts that do not come together

It is also said of two parts where one is a recording: triplets against eighths or
sixteenths (it names a `swing`), drums 20 to 45 ms apart (a `cut` or `late`), and a take
more than 22 ms off the busiest part where no drum keeps the beat.

### Pieces that begin inside a phrase

For `lead` and `voice` parts cut from a recording, the table of parts counts pieces that
begin in the middle of a phrase, `14 pieces, 9 begin inside a phrase`, and the report has
`inside`. It is a count, not a remark. Begin such a piece earlier. In a riff that never
rests the number says nothing.

## What is different since the version before

A piece made anew has a line starting with `since` that says what changed from the version
it came from. `measure_audio` with `"against"` does the same for any two sounds, starting
with `beside`.

| What is told                                             | From how much on |
| -------------------------------------------------------- | ---------------- |
| The loudness of the whole                                | 0.2 dB           |
| A part against the rest, and a section against the whole | 0.5 dB           |
| The highest peak over the loudness                       | 0.5 dB           |
| How far the last limiter holds the peaks of a piece down | 0.5 dB           |
| A band of the balance                                    | 1.5 dB           |
| The range                                                | 1 LU             |
| The sides                                                | 1 dB             |
| The length                                               | 0.05 s           |

It also names other tempos, keys, forms, parts, sounds, notes, pedals and moves, what is
still wrong (`still: clash "keys" in 1 place (before 3)`), each problem and remark that came
or went, and every other field that changed:

```
since first-light@2: "keys" and "bass" (in B) play something else; also changed: "keys" (params, effects), section B (chords) and the mix (fadeIn); 0.1 s shorter; no other figure moved by much
```

Parts of one role share [a place in the mix](./pieces.md#roles), so the line says
`since "answer" shares the place of its role` where that moved a part. It says nothing of
whether anybody hears the difference.

## The seconds in doubt

`make_reel` cuts the seconds that a report is in doubt about into one short file for a
person to hear:

```json
{ "of": "harbour-at-six@2" }
```

| Input     | What it does                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------ |
| `of`      | The piece, `harbour-at-six@2`, or `harbour-at-six` for its newest version. A sound or a file as `measure_audio` takes it |
| `only`    | What to ask about: a code, or a code with a part or a section after it: `["hidden_part pad"]`, `["low_thirds A"]`        |
| `seconds` | About how long the file is, 8 to 60. Default 25                                                                          |
| `blind`   | `true` for a [blind file](#one-place-that-was-spoilt-on-purpose), `false` for none. Default: every fourth file           |

Each place lasts three to five seconds and is about one thing. As many ticks as its number
come before it, with no pitch. What it asks about begins 0.3 to 1.6 seconds in. Problems
come first, then remarks, then what only came near. The answer names what it did not ask
about, with the call for it. A sound that is over in ten seconds gets no reel: let the
person hear it whole.

Send the answers to [`keep_verdict`](#answers-by-number). A no holds for what was asked,
in every later version, until the figure is more than 3 dB further off or what came near
is a problem. A yes waits to be fixed, until the figure is 3 dB nearer or a part it named
changed. Versions share a title, so "Etude 1" and "Etude 2" are two pieces.

### What is asked

Each place has a question for yes, no or cannot tell, such as `Do you find the pad hard to
hear here?` for `hidden_part`. Yes always agrees with the report. Where something only came
near, a yes means the report missed it. The question for each code is in
[report-places.md](./report-places.md#what-a-reel-asks-at-a-place). What is true of the
whole is asked about the whole, with the name an answer goes by in front:

```
gone_in_mono: pad: Do you miss the pad when you play it on one speaker?
```

A yes goes to `wrong` and a no to `fine`, by that name.

### One place that was spoilt on purpose

A person asked whether a part is hard to hear listens for it, and may find it either way.
So every fourth reel is blind: one place was spoilt on purpose, one is where nothing was
found, and the rest are where the report speaks. Each asks "Does anything sound wrong to
you here?" Tell the person that before they listen.

What each place was is told only once every place has an answer, since a model that knew
would lead the person. Tools that measure or read notes refuse a blind file. The spoilt
place gets one of the [planted faults](#how-often-it-stays-silent), drawn anew each time.
It is kept in the records and `keep_verdict` finds it by the file's name and `digest`. This
guards against a slip, not against someone who looks on the disk.

There is no blind reel of a sound or a file, without records, without room for two places,
or where the piece no longer comes out as it was. The answer then says why.

## Beside recordings

The balance of a piece is told beside an even mix, which falls 4.5 dB an octave: a slope,
not a kind of music. `make_profile` measures recordings that a person names, so a piece can
be read beside them:

```json
{ "name": "quiet piano records", "of": ["~/Music/one.wav", "~/Music/two.wav"] }
```

| Input    | What it does                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------ |
| `name`   | What the person calls that music. Capitals, accents and signs make no difference                 |
| `of`     | 1 to 24: files, sounds of the library, what was made here, or a folder for the sound files in it |
| `add`    | `true` adds `of` to that profile                                                                 |
| `forget` | `true` takes `of` out, or without `of` deletes the profile                                       |

`{}` lists the profiles. Three to ten recordings of one kind work best. `make_music` and
`measure_audio` take the name as `profile`, and the report says where the piece lies:

```
Harbour at six: no problem found, but outside "quiet piano records" in air, sub and highs. 11.8 s, 4 bars, 84 BPM, D minor

too_peaky and lopsided beside "quiet piano records", 3 recordings: outside in air +8.0, sub +4.4 and highs +4.3 dB from the nearest; at -13 LUFS its last limiter holds 8.2 dB and makes it 6 dB denser, as dense as they are: leave 4.6 dB of that to the limiter, and 1.4 dB to drive on parts, groups or the mix; an EQ that lowers "low" and "air" brings it nearer; duller sounds, a filter that closes, or a "parametric-eq" on the mix that lowers 6500 Hz take back its highs
balance, in dB beside their middle: sub +5.1, bass -0.1, low mids +0.2, mids -1.3, upper mids +5.7, highs +12.9, air +13.5
```

Distances are from the nearest recording. Beside recordings, `lopsided`, `dark` and
`narrow` mean outside what they span. Nothing is rendered again for this. To find out
whether a recording is in a profile, call `measure_audio` with it as `of` and the profile
as `profile`.

### What brings it nearer

| Outside in            | What is told                                           |
| --------------------- | ------------------------------------------------------ |
| Sub, by 10 dB or less | `low` of an `ambient-eq` on the mix                    |
| Sub, by more          | `lowCut` at 80                                         |
| Low mids              | its `body`                                             |
| Upper mids            | its `presence`                                         |
| Highs                 | a `parametric-eq` on the mix, with `band3Freq` at 6500 |
| Air                   | `air` of an `ambient-eq` on the mix                    |

Where sub is missing it says to play the bass an octave lower or add a soft part under it.
It names a `pan`, a space or a `spread` for width, and nothing for the bass band, the mids
or the range.

### What is kept of a recording

Twelve numbers: its loudness, its range, how strong its sides are beside the
middle, how far its peak lies over its loudness, its seven bands beside an even
mix that is as loud, and how long it is. Its name, its place and its title are
told in the answer to `make_profile` and kept nowhere, and neither is any of its
sound.

A profile is a file in the folder `profiles` beside the library's index: in `~/.live-mix`,
or in the folder that `LIVE_MIX_HOME` names. kkfonie-studio sends none of this anywhere.

### How far they span

A figure is inside between the lowest and highest recording, and near enough within a room
past that. With `n` recordings the room is the one below times `2 / (n + 1)`.

| Figure                                                | Room beside one |
| ----------------------------------------------------- | --------------: |
| Loudness                                              |            3 dB |
| How far the peak lies over it (`peaks over loudness`) |            3 dB |
| Range                                                 |            4 LU |
| Sides beside the middle                               |            6 dB |
| Each of the seven bands beside an even mix            |            6 dB |

One piece in four lies outside its own kind in two figures or more, so outside is a place
to look, not a mistake. Where one recording of three or more lies outside the others in
four figures or more, `make_profile` names it with the call that takes it out.

### What a piece goes by

A piece goes by the profile `make_music` was last given for it, kept in the folder
`beside`, and so does each later version. `"profile": "none"` goes back to an even mix.
`describe_sounds` says which one a piece goes by. `measure_audio` with `profile` reads
beside it once and keeps nothing. A name that no profile has makes nothing, and the piece is
kept as a draft.

### As loud, and as dense

The less the peaks lie over the loudness, the denser a sound. `too_peaky` says that the
last limiter's 6 dB would not make the piece as dense as the recordings, and splits what
is left between the limiter and drive on parts, groups or the mix. It names drive, since a
tape hisses on after the last note unless its `hiss` is 0. Only a piece made here has this.

## Sounds side by side

`try_sounds` plays up to six sounds through one passage, alone and then with a few others,
one after another in one file, for a person to choose by ear:

```json
{
  "sounds": ["felt-piano", "organ: Harmonium", "lib:abcdefghijkl"],
  "as": "chords"
}
```

| Input    | What it does                                                                              |
| -------- | ----------------------------------------------------------------------------------------- |
| `sounds` | One to six, named as a part names its sound, with a preset after it: `"felt-piano: Felt"` |
| `as`     | The role they are heard as. Default: the role of the first sound                          |
| `tempo`  | For loops: beats per minute to fit them to, 20 to 300                                     |
| `key`    | For loops: the key to fit them to, such as `"A minor"`                                    |
| `title`  | What it is kept under. Default: the role, `"Trial of chords"`                             |

Before each sound come as many ticks as its number. The answer has a line for each number
and chooses none: what was done so it could play, what its report found, and bands far
from an even mix. All are equally loud, with the peakiest at -1 dB, and under -24 LUFS the
answer says which one makes it soft. Send what the person says to
[`keep_verdict`](#what-a-person-said): numbers they like in `liked`, and those they
[never want again](#left-out-of-every-search) in `reject`. `trial-of-chords@1.json` keeps
what was found, with each number's times under `heard`.

### One passage for all of them

A passage is four bars at 88 BPM, about eleven seconds, one for each role. The sound plays
alone for two bars, then with two others 6 LU or more under it. A hand plays every part, as
[performing](./performing.md) does, at an even pace.

<!-- table: passages -->

| Heard as                              | What it plays                                                                                                                                                             | What is under it                   |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `chords`                              | The tune with its chords under it, as two hands play them                                                                                                                 | `string-bass`, `drum-kit: Brushed` |
| `pad`                                 | The chords, each held for a bar                                                                                                                                           | `string-bass`, `drum-kit: Brushed` |
| `drone`                               | A low note that lies on, and others that come over it                                                                                                                     | `string-bass`, `drum-kit: Brushed` |
| `lead`, `voice`                       | The tune                                                                                                                                                                  | `felt-piano`, `string-bass`        |
| `pluck`, `bell`                       | The chords broken up, with the tune at their top, and an octave higher for a bell                                                                                         | `organ`, `string-bass`             |
| `bass`                                | A line of a bass                                                                                                                                                          | `felt-piano`, `drum-kit: Brushed`  |
| `drums`                               | A beat of its low drum, its snare and its hats                                                                                                                            | `felt-piano`, `string-bass`        |
| `kick`, `snare`, `hats`, `percussion` | A figure of that one drum                                                                                                                                                 | `felt-piano`, `string-bass`        |
| `effect`, `texture`                   | A recording from its start, alone for as many bars as it takes, up to three, and once more with the others. A longer one goes on under them. An instrument two long notes | `felt-piano`, `string-bass`        |

The notes move by octaves to where each sound has them. A loop with a beat plays as it is
for the bars nearest to eight seconds, or fitted to `tempo` and `key`.

### Who plays along

The answer names who plays under every number, so that a word on the bass is not taken as
a word on the sound:

```
From the middle of each place the bass and the drums play along, the same each time.
```

What was [rejected](#left-out-of-every-search) does not play along. Another one plays the
same notes in its place, and the answer names it:

<!-- table: in their place -->

| Plays along         | In its place                  |
| ------------------- | ----------------------------- |
| `string-bass`       | `fm-bass`                     |
| `felt-piano`        | `prepared-piano: Plain piano` |
| `organ`             | `rose-window: Night organ`    |
| `drum-kit: Brushed` | `club-kit: Warm and soft`     |

### Left out of every search

What a person never wants to hear again goes to `keep_verdict` in `reject`: a number in a
trial, an id, or a whole name. A name that is only close is not taken, and the answer lists
the near ones: `lib:abcdefghijkl ("Piano")`. Case, spaces, `_` and `-` make no difference.
After a number can come its own reason, `"3: sounds like a toy"`.

| What is sent                                                 | What is rejected                                                                                                              |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| A recording, a sound effect, or something that was made here | That one                                                                                                                      |
| An instrument of a person's own library                      | It, and every recording it plays. One that `make_instrument` made goes alone, as its recordings belong to other folders       |
| A preset, or the number of an instrument that has presets    | The preset that was named or heard, and what plays it as it is with effects behind it. The instrument keeps its other presets |
| An instrument of the package, by its id or its name          | It, with all of its presets. One that they heard in `of` goes as they heard it                                                |
| The path of a folder                                         | All that lies in it and in the folders in it                                                                                  |
| With `"whole": "folder"`                                     | The same of the folder that a sound lies in, or of one that is named without its path                                         |
| With `"whole": "series"`                                     | All in that folder whose files have the same name but for their numbers                                                       |
| With `"whole": "instrument"`                                 | The instrument that the preset or the recording belongs to                                                                    |

With `of`, a name is first looked for in what they heard: "the kick" is the part `kick`.
`allow` offers again what it names and no more, so one call can reject a folder but one
sound in it:

```json
{ "of": "trial-of-keys@1", "reject": ["1"], "whole": "folder", "allow": ["3"] }
```

What comes into a rejected folder later is rejected too. A drum of a package kit cannot be
rejected alone. From then on a search leaves it out and says why:

```
12 were left out, because they were rejected: the folder "Old Piano" ("tinny, like a toy"). keep_verdict {"allow":["/home/me/Pianos/Old Piano"]} offers them again.
```

A sound asked for in words gets the next nearest. One named by its id is played anyway, and
the answer says so first:

```
They asked never to hear this again, and it is played all the same:
- parts.keys.sound: felt-piano with the preset "Bare" was rejected ("it clacks")
Take another in its place. Only if they say that it may come back does keep_verdict {"allow":["felt-piano: Bare"]} offer it again.
```

A model can turn a sound down with [`label_sound`](./sound-library.md#putting-it-right). It
is left out as well, and always told as `(a model said "it hums")`, never as the person's
word.

### Where a rejection is kept

Each is a file of its own in the folder `rejections` beside the library's index: in
`~/.live-mix`, or in the folder that `LIVE_MIX_HOME` names. kkfonie-studio sends none of it
anywhere. A host of your own keeps them in memory while it runs, once it is given
[`records`](./headless.md#the-tools-as-functions), and keeps none without that. A file that
cannot be read does not count, and answers say which and what to do
([more](./headless.md#what-is-kept-and-where)).

A rejection follows what it is, not where it lies. A recording is known by its content, a
series by its file names, a folder by its sounds wherever it is moved, and an instrument by
the recordings it plays. What was made here goes by what it was made from, so `door@1` of
another folder is still offered.

## What a person said

`keep_verdict` keeps what a person says of something that was made, beside what the report
said of that version:

```json
{
  "of": "harbour-at-six@1",
  "said": "nice, but the claps come late, and where did the bass go",
  "liked": ["the groove"],
  "wrong": ["timing: late claps", "hidden_part: bass"],
  "fine": ["narrow"]
}
```

| Input    | What it takes                                                                                            |
| -------- | -------------------------------------------------------------------------------------------------------- |
| `of`     | The version they heard: `harbour-at-six@2`, `reel-of-harbour-at-six@1`, `trial-of-chords@1`, or its file |
| `said`   | Their own words, whole                                                                                   |
| `liked`  | Words, or numbers in a trial: `"5: but dark"`                                                            |
| `wrong`  | Report codes, words, or numbers in a trial                                                               |
| `fine`   | Codes they did not hear, or words they take back                                                         |
| `yes`    | Places of a reel                                                                                         |
| `no`     | Places of a reel                                                                                         |
| `unsure` | Places of a reel where they cannot tell                                                                  |
| `reject` | Sounds never to offer again ([more](#left-out-of-every-search))                                          |
| `whole`  | `"series"`, `"folder"` or `"instrument"`: reject all of that too                                         |
| `allow`  | Sounds to offer again                                                                                    |

`{"of": "harbour-at-six@1"}` tells all they said of that. `{}` tells
[what came of all of it](#what-comes-of-it). A name without a number does where there is
one version. Where it could mean several, nothing is kept and the answer names them. A call
with one wrong part keeps nothing, and every mistake is told.

| What is sent                                     | Where the report said it | Where it did not                       |
| ------------------------------------------------ | ------------------------ | -------------------------------------- |
| A code in `wrong`, or a place of a reel in `yes` | heard: it was right      | it missed that                         |
| A code in `fine`, or a place of a reel in `no`   | not heard                | no answer, though it takes back a miss |
| Other words in `wrong`                           | nobody can tell          | a complaint                            |

A code can be written as `hidden_part` or as "hidden part", alone or with a sign after it:
"dry" is a code, "dry vocals" is not. Names after it say whom and where:
`hidden_part: bass and claps in the bridge`, or a band: `lopsided: too much bass`. Words
with no code are answered with the codes that could fit.

### What takes a word back

A later word replaces an earlier one on the same thing, and nothing more: a bass that is
fine in the chorus is still gone in the verse. In `fine`, the very words of an entry take
it off, and a code alone takes off all under it. Where nothing matches, the answer lists
what it could mean, each with its call. The word on the later version counts, and every
call the tools offer for "fine now" names the newest version.

### Which one it is of

A verdict is about the very thing heard. It carries a mark of its folder, twelve signs that
do not say where it is, so a piece of the same title in another folder is another piece. A
copied or moved folder is known by what lies in it. What was said of a sound or a game is
never told to whoever makes a piece.

### Where it is kept

What is said in one call is a file of its own, in the folder `verdicts` beside the library's
index: in `~/.live-mix`, or in the folder that `LIVE_MIX_HOME` names. Nothing that is said
later changes it. The file is not kept beside what was made, since that folder can be one
that others read, and kkfonie-studio sends none of it anywhere. A host without a disk keeps
them in memory while it runs. The file has a copy of what the report said, so it counts
after the piece is thrown away. The same call again within 20 seconds is kept once.

### What is told of it afterwards

A report on something spoken of ends with what they said, in 320 characters at most. A
new version is heard by nobody yet. A finding they said no to is told with
`(the person said of slow-lamp@7 that this is fine)` and no change. One they heard comes
first with `(the person heard this in slow-lamp@7, here at 0:27 (bar 9))`. A version made
from one they spoke of lists what they called wrong, with `2 renders since`, and ends with
`See that what they called wrong before is mended, then ask the person to listen.`

### What comes of it

`{}` tells what came of all that was said, starting like this:

```
They spoke of 6 works.
What the reports said was right 4 of 10 times. Each code counts once for each version:
- narrow: heard 1 time, not heard 4 times, no answer 1 time. It is told after the other remarks now. Beside recordings it stays in the line on them, with this count
- hidden_part: heard 1 time, not heard 1 time
```

Then come what nothing looks for in their words, the lessons they stand by with the call
that takes each off, what they liked, the sounds they rejected, and what has no answer yet.
A remark with answers in four versions or more, heard in a quarter of them at most, moves
after the others with its count, `(heard 1 time in 5)`. Nothing else moves: one person's
answers are too few.

### Answers by number

`yes`, `no` and `unsure` answer places of a reel, on what the report says there. The later
answer counts, and `unsure` takes back the one before. A blind reel is counted apart, and
what each place was is told once all have an answer. Its other answers count only where
they heard the spoilt place. In a trial, `liked` and `wrong` take the numbers of its sounds.
A liking takes no rejection back.

### What was not looked at

`unseen` names what nothing looked at in this piece, and the text says it in one sentence:
`Nobody looked at its timing, its parts in mono or the tuning of its drums and hits.`

| Code             | What was not looked at                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| `timing`         | Whether strokes come in time, but for [a recording](#a-take-that-strays-from-the-beat)                         |
| `one_speaker`    | What each part keeps on one speaker. The whole [is measured](#what-lies-on-one-side)                           |
| `rooms`          | Whether the rooms of its recordings go together                                                                |
| `hit_pitch`      | Whether drums and hits are in tune, but for a tone that rubs or a low one outside the key                      |
| `material`       | Clicks and bad cuts. Only [ticks](#a-tick-at-one-pitch) and [noise](#a-noise-that-stands-still) are looked for |
| `recorded_notes` | The notes of a recording that could not be made out                                                            |

A complaint can be kept under each of these, as `timing: late claps`.

## How often it stays silent

To learn what a silent report means, nineteen faults (`src/headless/faults/`) are planted at
four strengths in ten pieces in which it finds nothing
(`src/headless/__tests__/report-pieces.ts`), one at a time, and the new report is set beside
the old. A miss is a fault of which it says nothing new, or that nothing looks for.

<!-- survey:start -->

Of 1225 faults that were planted the report missed 639, which is 52 in 100.

| What the report says of a fault                                  | Faults | Missed |
| ---------------------------------------------------------------- | -----: | -----: |
| What it is                                                       |    442 |      0 |
| Something else that is new                                       |    144 |      0 |
| Nothing new, and it said the same of the piece without the fault |     70 |     70 |
| Nothing new                                                      |    493 |    493 |
| No code looks for it                                             |     76 |     76 |
| All                                                              |   1225 |    639 |

At how many of the places where it was planted the report says what the fault is, at each strength. `turned_down`, `turned_up`, `silenced`, `emptied`, `tilt` are planted at each place that they fit: each part, each section or each band. The others are planted once in a piece: at its first place in the first piece, at its second in the second and so on, or at the next one that they fit. Another part, note, chord or moment of a piece may be told of from another strength on.

| Fault              | What is done                                                              | Looked for by                                           | Weakest      | Second       | Third        | Strongest    |     Missed |
| ------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------- | ------------ | ------------ | ------------ | ------------ | ---------: |
| `turned_down`      | a part turned down (dB)                                                   | `hidden_part`, `silent_part`                            | 6: 2 of 40   | 12: 8 of 40  | 18: 16 of 40 | 24: 24 of 40 |  82 of 160 |
| `turned_up`        | a part turned up over the others (dB)                                     | `hidden_part`, `crowded_low_end`                        | 3: 0 of 40   | 6: 1 of 40   | 9: 3 of 40   | 12: 6 of 39  | 103 of 159 |
| `wrong_note`       | a written note a half step off its chord and its key (beats)              | `clash`, `clash_in_part`, `tone_outside`, `wrong_notes` | 0.25: 9 of 9 | 0.5: 9 of 9  | 1: 8 of 9    | 2: 9 of 9    |    1 of 36 |
| `second_bass`      | a second part that plays as low as the bass (dB beside the bass)          | `crowded_low_end`                                       | -12: 0 of 9  | -6: 3 of 9   | 0: 9 of 9    | 6: 9 of 9    |    9 of 36 |
| `late`             | a part that comes late (ms)                                               | nothing                                                 | 15: 0 of 9   | 30: 0 of 9   | 45: 0 of 9   | 60: 0 of 9   |   36 of 36 |
| `low_thirds`       | two low notes a third apart where one stood (beats)                       | `low_thirds`                                            | 1: 7 of 9    | 2: 7 of 9    | 4: 6 of 8    | 8: 5 of 7    |    2 of 33 |
| `rest`             | everything silent for a moment in the middle of a section (beats)         | nothing                                                 | 1: 0 of 10   | 2: 0 of 10   | 4: 0 of 10   | 8: 0 of 10   |   40 of 40 |
| `silenced`         | a part turned far down (dB)                                               | `hidden_part`, `silent_part`                            | 28: 31 of 40 | 32: 37 of 40 | 36: 39 of 40 | 40: 36 of 36 |   8 of 156 |
| `one_bar`          | a part that plays one of its bars over and over (bars in a row)           | `one_bar`                                               | 4: 0 of 7    | 8: 0 of 5    | 12: 1 of 2   | 16: 5 of 5   |    5 of 19 |
| `emptied`          | a section that falls silent before it is over (% of its bars)             | `empty_section`                                         | 25: 0 of 14  | 50: 0 of 14  | 75: 13 of 14 | 100: 7 of 8  |   12 of 50 |
| `too_loud`         | the mix asked louder than it was (LUFS)                                   | `limited`, `loudness_missed`                            | -12: 1 of 10 | -10: 6 of 10 | -8: 10 of 10 | -6: 10 of 10 |   13 of 40 |
| `filtered`         | a filter over the whole that takes away its highs (octaves under 8000 Hz) | `dark`                                                  | 1: 5 of 10   | 2: 5 of 10   | 3: 5 of 10   | 4: 5 of 10   |   19 of 40 |
| `tilt`, bass       | one band of the whole lifted over the others (dB)                         | `lopsided`                                              | 3: 0 of 10   | 6: 0 of 10   | 9: 0 of 10   | 12: 0 of 10  |   33 of 40 |
| `tilt`, low mids   | one band of the whole lifted over the others (dB)                         | `lopsided`                                              | 3: 0 of 10   | 6: 1 of 10   | 9: 4 of 10   | 12: 8 of 10  |   24 of 40 |
| `tilt`, mids       | one band of the whole lifted over the others (dB)                         | `lopsided`                                              | 3: 0 of 10   | 6: 0 of 10   | 9: 4 of 10   | 12: 6 of 10  |   29 of 40 |
| `tilt`, upper mids | one band of the whole lifted over the others (dB)                         | `lopsided`                                              | 3: 0 of 10   | 6: 0 of 10   | 9: 0 of 10   | 12: 1 of 10  |   39 of 40 |
| `tilt`, highs      | one band of the whole lifted over the others (dB)                         | `lopsided`                                              | 3: 0 of 10   | 6: 0 of 10   | 9: 0 of 10   | 12: 0 of 10  |   40 of 40 |
| `tilt`, sub        | one band of the whole lifted over the others (dB)                         | `lopsided`                                              | 3: 0 of 10   | 6: 0 of 10   | 9: 0 of 10   | 12: 0 of 10  |   35 of 40 |
| `to_the_middle`    | everything moved to the middle (% of the sides taken away)                | `narrow`                                                | 50: 5 of 10  | 75: 7 of 10  | 90: 7 of 10  | 100: 7 of 10 |   14 of 40 |
| `no_rooms`         | its rooms turned down, and at last taken away (dB)                        | `dry`                                                   | 6: 0 of 8    | 12: 0 of 8   | 24: 0 of 8   | 60: 8 of 8   |   22 of 32 |
| `loud_rooms`       | its rooms turned up (dB)                                                  | `wet`                                                   | 6: 1 of 8    | 12: 1 of 8   | 18: 2 of 8   | 24: 2 of 8   |   20 of 32 |
| `long_rooms`       | its rooms made to ring for longer (times as long)                         | `wet`                                                   | 1.5: 1 of 7  | 2: 1 of 7    | 3: 1 of 7    | 4: 1 of 7    |   24 of 28 |
| `short_fade`       | the end faded out, and faster than it died away (halvings of 32 beats)    | `sudden_end`                                            | 1: 0 of 9    | 2: 1 of 9    | 3: 4 of 9    | 4: 8 of 9    |   23 of 36 |
| `thrown_rhythm`    | chords that are struck somewhere else each time (bars of every 4)         | `no_figure`                                             | 1: 0 of 3    | 2: 0 of 3    | 3: 2 of 3    | 4: 2 of 3    |    6 of 12 |

Where each code begins to speak: the weakest strength at which it is said at any of those places, and the one from which on it is said at half of them and at all of them.

| Code              | Fault              | Counted in                | Speaks first at | At half of them from | At all of them from |
| ----------------- | ------------------ | ------------------------- | --------------: | -------------------: | ------------------: |
| `hidden_part`     | `turned_down`      | dB                        |               6 |                   24 |               never |
| `silent_part`     | `turned_down`      | dB                        |              24 |                never |               never |
| `hidden_part`     | `turned_up`        | dB                        |               6 |                never |               never |
| `crowded_low_end` | `turned_up`        | dB                        |           never |                never |               never |
| `clash`           | `wrong_note`       | beats                     |               1 |                    2 |               never |
| `clash_in_part`   | `wrong_note`       | beats                     |           never |                never |               never |
| `tone_outside`    | `wrong_note`       | beats                     |               1 |                never |               never |
| `wrong_notes`     | `wrong_note`       | beats                     |            0.25 |                never |               never |
| `crowded_low_end` | `second_bass`      | dB beside the bass        |              -6 |                    0 |                   0 |
| `low_thirds`      | `low_thirds`       | beats                     |               1 |                    1 |               never |
| `hidden_part`     | `silenced`         | dB                        |              28 |                never |               never |
| `silent_part`     | `silenced`         | dB                        |              28 |                   32 |                  40 |
| `one_bar`         | `one_bar`          | bars in a row             |              12 |                   12 |                  16 |
| `empty_section`   | `emptied`          | % of its bars             |              75 |                   75 |               never |
| `limited`         | `too_loud`         | LUFS                      |             -12 |                   -8 |               never |
| `loudness_missed` | `too_loud`         | LUFS                      |             -10 |                   -6 |                  -6 |
| `dark`            | `filtered`         | octaves under 8000 Hz     |               1 |                    1 |               never |
| `lopsided`        | `tilt`, bass       | dB                        |           never |                never |               never |
| `lopsided`        | `tilt`, low mids   | dB                        |               6 |                   12 |               never |
| `lopsided`        | `tilt`, mids       | dB                        |               9 |                   12 |               never |
| `lopsided`        | `tilt`, upper mids | dB                        |              12 |                never |               never |
| `lopsided`        | `tilt`, highs      | dB                        |           never |                never |               never |
| `lopsided`        | `tilt`, sub        | dB                        |           never |                never |               never |
| `narrow`          | `to_the_middle`    | % of the sides taken away |              50 |                   50 |               never |
| `dry`             | `no_rooms`         | dB                        |              60 |                   60 |                  60 |
| `wet`             | `loud_rooms`       | dB                        |               6 |                never |               never |
| `wet`             | `long_rooms`       | times as long             |             1.5 |                never |               never |
| `sudden_end`      | `short_fade`       | halvings of 32 beats      |               2 |                    4 |               never |
| `no_figure`       | `thrown_rhythm`    | bars of every 4           |               3 |                    3 |               never |

Each fault in each piece, from its weakest strength to its strongest. Where each part or each section has its turn it has four signs of its own, in the order in which the piece names them. `x`: the report says what the fault is. `o`: it says something else that is new. `=`: it says nothing new, and said what the fault is of the piece without it. `.`: it says nothing new. `-`: the fault fits nowhere.

| Fault              | harbour             | glasshouse          | station                  | waltz               | bedroom                  | arcade                   | alone | chapel              | four                     | loop                |
| ------------------ | ------------------- | ------------------- | ------------------------ | ------------------- | ------------------------ | ------------------------ | ----- | ------------------- | ------------------------ | ------------------- |
| `turned_down`      | ooox ...x .... ...x | .... .... ..xx .xxx | oooo .ooo .xxx .oxx xxxx | ooxx .xxx .xxx .... | ..ox .... oooo oooo ...x | ooxx .xxx ...x xxxx ..xx | ----  | ..oo .xxx .... ..oo | ..xx .... ...x .... .... | .... ...x ..xx ..xx |
| `turned_up`        | ..oo .... .... .ooo | .... .... ..oo .ooo | oooo ..xx oxxx ..xx .... | ...o .ooo ooox .ooo | oooo ..oo .... ...o .... | ...o oooo ...x .... ..oo | ----  | ...x .... ...o .... | .... ...o ...o .... .... | ..oo .... ..oo ...- |
| `wrong_note`       | xxxx                | xxxx                | xxxx                     | xxxx                | xx.x                     | xxxx                     | xxxx  | xxxx                | ----                     | xxxx                |
| `second_bass`      | .xxx                | ooxx                | oxxx                     | oxxx                | ..xx                     | ..xx                     | ----  | ..xx                | ..xx                     | ooxx                |
| `late`             | ....                | ....                | ....                     | ....                | ....                     | ....                     | ----  | ....                | ....                     | ....                |
| `low_thirds`       | xxxx                | oooo                | xx--                     | xxxx                | xxxx                     | ----                     | xxx-  | xxxx                | xxxx                     | .o.o                |
| `rest`             | ....                | ...o                | ....                     | ....                | ....                     | ....                     | ....  | ....                | ....                     | ....                |
| `silenced`         | xxxx xxx- xxxx xxxx | xxxx .xx- xxxx xxxx | xxxx xxxx xxxx xxxx xxxx | xxxx xxxx xxxx .xxx | xxxx ..xx xxxx ooxx xxxx | xxxx xxxx xxxx xxxx xxxx | ----  | xxxx xxxx .xx- ooox | xxxx .xxx xxxx xxxx .xxx | .xx- xxxx xxxx xxxx |
| `one_bar`          | oo-x                | o-x-                | ooox                     | .--x                | =--x                     | o--x                     | -.--  | -.--                | ----                     | .o--                |
| `thrown_rhythm`    | ----                | ----                | .oxx                     | ----                | .oxx                     | ----                     | ----  | ----                | ....                     | ----                |
| `emptied`          | ooxx ..xx           | ooxx ..xx           | ..xx oooo                | oox-                | ..xx ooxx                | oox-                     | oox-  | oox-                | ..x-                     | ..x-                |
| `too_loud`         | =xxx                | .xxx                | xxxx                     | ..xx                | ==xx                     | .xxx                     | ..xx  | ..xx                | =xxx                     | .xxx                |
| `filtered`         | ====                | ====                | xxxx                     | ===o                | xxxx                     | xxxx                     | ....  | ====                | xxxx                     | xxxx                |
| `tilt`, bass       | ....                | ....                | ..oo                     | ..oo                | ...o                     | ...o                     | ....  | ....                | ....                     | ...o                |
| `tilt`, low mids   | ..xx                | ..xx                | .oox                     | ..xx                | ...x                     | .o..                     | .xxx  | ....                | ...x                     | ...x                |
| `tilt`, mids       | ....                | ..xx                | ..ox                     | ..xx                | ....                     | ..xx                     | ....  | ...x                | ....                     | ..xx                |
| `tilt`, upper mids | ....                | ...x                | ....                     | ....                | ....                     | ....                     | ....  | ....                | ....                     | ....                |
| `tilt`, highs      | ....                | ....                | ....                     | ....                | ....                     | ....                     | ....  | ....                | ....                     | ....                |
| `tilt`, sub        | ....                | ....                | ..oo                     | ...o                | ...o                     | ...o                     | ....  | ....                | ....                     | ....                |
| `to_the_middle`    | ====                | .xxx                | xxxx                     | xxxx                | ====                     | xxxx                     | xxxx  | xxxx                | ====                     | .xxx                |
| `no_rooms`         | ..ox                | ...x                | ...x                     | ...x                | ...x                     | ----                     | ..ox  | ...x                | ----                     | ...x                |
| `loud_rooms`       | ==oo                | ====                | xxxx                     | ===o                | ===o                     | ----                     | ====  | ..xx                | ----                     | ..oo                |
| `long_rooms`       | ====                | ====                | xxxx                     | ====                | ====                     | ----                     | ====  | ----                | ----                     | ....                |
| `short_fade`       | ..xx                | ...x                | ..xx                     | ..xx                | ...x                     | .xxx                     | ...x  | ...x                | ..==                     | ----                |

What is new where the report says something else. One fault can bring more than one of them.

| What else is new  | Faults |
| ----------------- | -----: |
| `wet`             |     28 |
| `sudden_end`      |     25 |
| `dark`            |     24 |
| `close_tones`     |     18 |
| `clash`           |     17 |
| `lopsided`        |     16 |
| `narrow`          |     15 |
| `one_touch`       |      8 |
| `limited`         |      7 |
| `hidden_part`     |      3 |
| `bare`            |      3 |
| `rubbing_notes`   |      2 |
| `struck_at_once`  |      2 |
| `loudness_missed` |      2 |
| `chord_rings_on`  |      1 |
| `silent_part`     |      1 |

<!-- survey:end -->

`SURVEY=write npx vitest run src/headless/__tests__/report-survey.test.ts` plants them all
and writes the tables above. Without the variable the test fails where a figure is not what
was kept.

### What it does not see

- A take that is late as a whole beside a drum, and a moment where all of a piece is silent.
- Whether a part is as loud as it should be. Uncovered, it can go 35 dB under the whole.
- A band that is lifted but stays under 6 dB over an even mix. Lifted by 12 dB, neither the
  bass nor the highs nor the sub is told of in any of the ten pieces.
- Two sounds on one key that take from each other, but for a kick and a bass.
- A section that lies on one side.
- Notes held with `hold`, for `wrong_notes`, `rubbing_notes` and `low_thirds`.
- How often `far_part`, `cut_ending`, `rubbing_notes`, `drum_off_key`, `muddy_pedal`,
  `same_again`, `one_sided`, `gone_in_mono`, `hollow`, `bare_tone` and `low_note_stops`
  stay silent: no fault is planted for them.
- Exactly what effects over a group or the mix leave of a part. It is worked out, and was
  0.3 dB off on average behind plain effects, and 15 dB or more behind some that hold or
  feed on a sound.

### What holds it to its claims

For every problem, remark and figure, `src/headless/__tests__/report-claims.ts` has a piece
in which it holds and a change that takes it away, and a test checks that it goes. The game
codes are held by `game-rehearse.test.ts`. A code without such a row does not compile.
Detectors were also broken one line at a time to see that a test notices. Two such changes
are known that none does ([why this matters](solutions/best-practices/mutation-check-a-measuring-harness.md)).

## Limits

- The report has hardly been compared with what people hear.
- It misses about half of the planted faults.
- The limits of the remarks were set on few pieces. Treat them as first guesses.
- Places of 3 to 5 seconds and the questions of a reel were set by thought, not by asking
  people.
- It ran on Linux with Node 22 only.
