# Performing a written part

`performing` plays the parts of a [piece](./pieces.md) the way a person would.
Written notes are exact: every chord struck at one instant, every note as loud as
the next, one tempo from start to end. With `performing` on, the line is struck
harder as it climbs, chords are spread, notes are held over or let go early, and
the tempo leans into a phrase and slows at the end.

It never adds a note, drops one or changes a pitch. Nothing in it is random. Each
figure comes from recorded pianists, from a published model, or is chosen, and the
tables below say which.

The code is in `src/headless/music/performing/`. After it,
`src/headless/piece/depth.ts` listens to how each key of the instrument answers a
harder strike, so that what the hand does is heard.

## How to ask for it

Set it on the piece, and every part is played by the hand its sound calls for: a
piano by two hands, a flute by one breath, a kit by nobody.

```json
{ "performing": true }
```

Set it on a part to give that part its own. A hand name alone works, and so does an
object with the shares you want to change:

```json
{ "parts": { "keys": { "sound": "tines-over-felt", "performing": { "bend": 0.5 } } } }
```

`"performing": "piano"` is the hand `piano` with every share at 1.
`"performing": false`, or nothing, leaves a part to its [feel](./pieces.md#feel).

## Settings

| Field     | Takes                                                               | What it is                                                                                                                                              |
| --------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hand`    | `piano`, `keys`, `strings`, `winds`, `guitar`, `plucked` or `drums` | Who plays. Left out, the sound decides ([whose hand plays](#whose-hand-plays))                                                                          |
| `solo`    | `true` or `false`                                                   | One player or several, for `winds` and `strings` ([one voice](#one-voice-pieceone-voicets)). With any other hand it does nothing                        |
| `amount`  | 0 to 2                                                              | All the shares below at once                                                                                                                            |
| `contour` | 0 to 2                                                              | How much harder the line is struck as it goes up, and softer as it goes down                                                                            |
| `voice`   | 0 to 2                                                              | How far the line stands over what lies under it                                                                                                         |
| `depth`   | 0 to 2                                                              | How much louder a harder strike is, and how even the keys are. 0 leaves both to the instrument, and over 1 it goes as much deeper as the instrument can |
| `lead`    | 0 to 2                                                              | How far ahead of its chord the line is struck                                                                                                           |
| `spread`  | 0 to 2                                                              | How far apart the notes of one chord lie                                                                                                                |
| `length`  | 0 to 2                                                              | How far a note is held over the next, or let go early                                                                                                   |
| `bend`    | 0 to 2                                                              | How far a phrase bends in time                                                                                                                          |
| `close`   | 0 to 2                                                              | How far the piece slows at its end                                                                                                                      |

Each share is 1 by default, which is the figure on this page. 0 turns it off and 2 is
twice as far. A share outside 0 to 2 is brought to the nearer end, and you are told.

- How far a phrase grows by itself is `shape` in the part's [feel](./pieces.md#feel).
- A part with a [`range`](./pieces.md#range) sets how much louder harder is, and its
  `depth` is not used.
- To make notes shorter than written, set a `hold` under 1 where they are played:
  `{"notes": "C4 E4", "hold": 0.5}`.
- A bent beat makes a piece longer than written. For an exact length, or beside a
  recorded take, set `"bend": 0` and `"close": 0`.
- Leave the hand out of the notes: a `roll` or a strength on each note is added on top
  of what the hand does.
- Both hands of one player go in one part, as two texts of its list. Only then is it
  known which note is the tune. A left hand in a part of its own is another player.
- A part that nobody performs keeps the beat even for everybody, unless its role is
  `drone`, `effect` or `texture`. For a part that plays like a machine, also set
  `loose`, `touch` and `shape` to 0 in its `feel`.

## Whose hand plays

The `hand` a part names comes first, then the one the piece names. A hand the piece
names plays everything but the drums. Where no hand is named, the sound decides:

1. **An instrument of the package**, by what it is, whatever its preset is called. The
   list is `PLAYED_BY` in `src/headless/piece/whose-hand.ts`. An instrument that is not
   in it is played as a kit.
2. **A sound of your own**, by the family it was heard to be or was corrected to: a
   piano, an organ, strings, winds, brass, a voice, a guitar, plucked, a mallet, a bell.
   Strings named or tagged `pizzicato` or `harp` are plucked. A kit of recordings is a kit.
3. **Whole words in its name and tags**, where that leaves it open: `grand`, `bowed`,
   `cello`, `ukulele`, `vibraphone`.
4. What rings on by itself once struck, by its role, is `plucked`. Everything else is
   `keys`, which does least.

A part whose role is a drum is a kit unless its sound has a hand of its own. A handpan
as `percussion` is still plucked.

Each share you ask for is multiplied by what the hand does. So `{"bend": 0.5}` is half
of what that hand bends, and `winds` spreads no chord however much you ask:

<!-- table: hands -->

| Hand      | `contour` | `voice` | `depth` | `lead` | `spread` | `length` | `bend` | `close` |
| --------- | --------- | ------- | ------- | ------ | -------- | -------- | ------ | ------- |
| `piano`   | 1         | 1       | 1       | 1      | 1        | 1        | 1      | 1       |
| `keys`    | 0.6       | 0.7     | 0.6     | 0.6    | 0.5      | 0.5      | 0.5    | 0.7     |
| `strings` | 0.5       | 1       | 0.6     | 1.2    | 1.6      | 1.4      | 1.2    | 1.2     |
| `winds`   | 0.8       | 0       | 0.6     | 0      | 0        | 1.2      | 1.3    | 1.2     |
| `guitar`  | 0.6       | 0.8     | 0.8     | 0.5    | 2        | 0.8      | 0.6    | 0.8     |
| `plucked` | 0.7       | 0.9     | 0.8     | 0.8    | 1.2      | 0.3      | 0.5    | 0.8     |
| `drums`   | 0         | 0       | 0       | 0      | 0        | 0        | 0      | 0       |

Only pianists were measured. The figures for every other hand are chosen from how
its instrument is played.

## What it does

### Which note carries

The highest note of a stroke carries the line, and in a bass the lowest, for as long
as it is written to be held. What is struck under it meanwhile is accompaniment.

Chords of what is bowed, blown or sung
[go over into each other](./pieces.md#following-the-chords), so there the highest
note of each chord carries it, and a voice that keeps its note through two chords
carries both.

### Touch (`touch.ts`)

Strength is counted in units, 127 to a full strike, as a document writes it.

| What                                    | Figure                                                                                      | Source |
| --------------------------------------- | ------------------------------------------------------------------------------------------- | ------ |
| The line is struck harder as it climbs  | 1.7 units a semitone, over two octaves at most                                              | Vienna |
| The same for a bass                     | 0.28 units a semitone                                                                       | Vienna |
| A quick leap                            | counts for 0.6 of itself, and four semitones at most, against the line a quarter bar around | Vienna |
| What lies under the line                | 14 units softer, and 0.28 more for each semitone further down                               | Vienna |
| It goes with the line                   | over a quarter of a bar to each side                                                        | Chosen |
| A phrase grows to its fullest and falls | 8 units each way at a `shape` of 0.5, and 16 at 1                                           | Chosen |
| The first beat of a bar                 | nothing extra                                                                               | Vienna |
| The line strays less than the rest      | 0.6 of what `touch` in the `feel` asks for                                                  | Vienna |
| A phrase written from soft to loud      | less of all this the further it goes, from 3 units on                                       | Chosen |

The strength a document writes is where the hand starts. What is added to the line
evens out over a section, so the line is as loud as written. What lies under it is
struck softer. An accent that comes back every bar stays as it is. Near full and near
nothing less is added.

A crescendo or diminuendo you write is played as written only where it goes further
than the hand would. Set `contour` to 0 to have more of your own. A move of
`dynamics` is laid over what the hand does.

### Depth (`piece/depth.ts`)

Most instruments get only a little louder when struck harder, and one key can be
louder than the next. So a part that is performed is heard first, without its
effects: every note it plays, once soft and once hard, held as long as its notes
usually sound and 0.8 s at most. From that it follows how hard each note has to be
struck to be as loud as the player means.

| What                                                                | Figure                                                                                                           | Source |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------ |
| A unit, where the whole line goes there                             | 0.5 dB                                                                                                           | Chosen |
| A unit from note to note, and between the line and what is under it | 0.3 dB                                                                                                           | Chosen |
| Where the line is                                                   | what its notes come to over half a bar to each side                                                              | Chosen |
| A note that stands off the line                                     | counts in it for 12 units at most                                                                                | Vienna |
| Where a line is fullest                                             | the middle of its notes, each counted for less the further under the fullest it lies, a third as much at 8 units | Chosen |
| A section that stays where another of its part goes up and down     | counted from as far over its middle as that one, 1.35 times its middle at most                                   | Vienna |
| The softest strike                                                  | 12, or a third of what the note means where that is less                                                         | Chosen |
| A bass                                                              | half of the way                                                                                                  | Chosen |
| An instrument with little between soft and full                     | uses all it has where a phrase goes down by 30 units                                                             | Chosen |
| An instrument with less than 6 dB, such as an organ                 | is left as it answers                                                                                            | Chosen |
| Notes that get softer by the same                                   | to within 2 dB, from 127 to 38                                                                                   | Chosen |

Each section is counted from where its line is fullest. There it is about as loud as
a usual note of that instrument struck as hard, and the other notes are softer by as
much as they are meant to be. An accent costs the rest of its section half a dB. A
pickup counts with the section it leads into. Over 1, `depth` goes further than the
instrument does by itself, as far as it can.

### Over the end of a section (`onward.ts`)

A line can go on from one section into the next. Where it does, what it is counted
from steps over the bar line by no more than the line itself steps there, so a
crescendo through two sections does not fall back at the join. Nothing carries over a
section in which the part does nothing. Where a piece goes round, its last section
meets its first. A pickup is played with the section it leads into. All of this is
chosen.

### Timing (`timing.ts`)

| What                       | Figure                                                                                                                                                                                                                       | Source                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| The line comes first       | 1.12 ms per unit it stands over the rest, +1.3 ms, up to 36 units                                                                                                                                                            | Vienna: `lead_ms = 1.12 × units + 1.3`          |
| A chord is spread          | 16, 29, 35, 39 ms for 2, 3, 4, 5+ notes, the line among them                                                                                                                                                                 | Vienna                                          |
| No note is moved further   | than four tenths of the way to the next stroke of its part                                                                                                                                                                   | Chosen                                          |
| A chord is struck          | within six tenths of what its instrument takes for one, where that has an end: 60 ms on `bent-blade`, `fingertip`, `ribbon`, `step-line`, `string-section` and the four single bows, 50 on `pedal-steel`, 30 on `chord-harp` | The instrument's own time. Six tenths is chosen |
| Held into the next note    | 50 ms, and nothing where its `hold` is under 1, its instrument joins held keys, or there is [one voice](#one-voice-pieceone-voicets)                                                                                         | Vienna                                          |
| Let go early               | to 0.55 of what was written where a foot holds the note, to 0.82 where none does                                                                                                                                             | Vienna for 0.55. 0.82 is chosen                 |
| And no sooner              | than half a second before the written end                                                                                                                                                                                    | Vienna                                          |
| A foot holds a note        | where the pedal is nine tenths of the way down or more, from when the key goes up until 30 ms before the written end                                                                                                         | Chosen                                          |
| The last stroke of a piece | as long as it is written                                                                                                                                                                                                     | Vienna                                          |

How early a note is let go scales with the hand's `length`, and so does the half
second. `"length": 0` holds every note to its written end. A quarter of a note always
stays.

Some instruments do more with their keys than strike them. `src/headless/piece/voices.ts`
lists them.

- On `pedal-steel`, `bent-blade`, `chord-harp`, `fingertip`, `ribbon`, `step-line`,
  `string-section`, `solo-violin`, `solo-viola`, `solo-cello` and `double-bass`, a key
  that comes too late for a chord is no part of it.
- Some slide from a held key to the next one: `acid-bass`, `fm-bass`, `ladder-bass`,
  `step-line`, `sub-bass` and `three-waves` always, and others in some settings, such
  as `ember` with its `voiceMode` at Legato. On these the hand ends each note as the
  next begins, so each is struck by itself.
- A key written twice in one stroke, for the tune and the chord, goes down once.

### One voice (`piece/one-voice.ts`)

A reed, a horn, a singer and one bow sound one note at a time. A recording of them
rings on until its instrument lets go. So where the hand is `winds` or `strings`, one
player plays, and the sound is a recording, each note ends where the next one is struck.
It then takes this long to fall 60 dB:

- **0.15 s** where the next recording comes up fast.
- **0.7 s** where the next one comes up slowly: it needs more than 0.24 s from where it
  is heard to its full level.
- **0.15 s and five times the gap** for a note let go before the next is struck.
- **As long as its instrument has it** before a rest and at the end.

A `release` in the part's `params` or `moves` sets the time for all of them instead.

Who is one player:

- **`winds`** is, a voice included, but not a choir or a recording whose name or tags
  say several play: `section`, `ensemble`, `quartet`, or a plural such as `Horns`,
  `Woodwinds`, `Orchestra`.
- **`strings`** is only where the name or tags say `solo`. A cello and a section of
  cellos can have the same name, so the default is several.
- **`"solo": true` or `"solo": false`** in the part's `performing` overrules both.

Left as written: notes struck on one beat, a strum, a note written to last more than
one and a half times the gap to the next, a part that plays two lines at once, a part
under a pedal, a part that plays the chords of its section, and the instruments of the
package, which each handle keys their own way.

A take that was made when several played such a part is made again once.

### The clock (`bend.ts`)

The tempo bends through points on the piece's timeline, so notes, moves, recordings
and the bars of the picture all follow one clock. There is one clock for the whole
piece.

**Who leads.** The `voice` or `lead`. Where it rests for more than a bar, the parts
that go with it, then a pad, then a bass. A drone, an effect and a texture never lead.
A part whose `bend` is 0 leads nobody.

**Who keeps time.** A kit, and a part that nobody performs, from one stroke to the
next wherever these lie no more than a bar apart. In the role `drone`, `effect` or
`texture` neither does. A loop keeps time in its whole section. Where someone keeps
time, nothing is bent.

| What                                  | Figure                                                                                                                  | Source                                                                                         |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| A phrase pulls forward to its fullest | ±6%, from nothing in a phrase of one bar to all of it in one of four                                                    | Vienna: ±12%, halved because listeners prefer about 40% of the measured amount                 |
| The beat a phrase ends on             | down to 1/1.326 of the tempo at its very end, from nothing in a phrase of one bar to all of it in one of two and a half | Vienna, at rests (n=68)                                                                        |
| The next phrase                       | in tempo at once                                                                                                        | Vienna                                                                                         |
| The end of a piece                    | to 0.43 of the tempo over six beats, and three eighths of the piece at most                                             | Friberg & Sundberg's final ritardando, `v(x) = [1 + (vEnd^q − 1)x]^(1/q)`, q = 2.8–3 (r² 0.98) |
| Where it stops                        | half a beat after the last note is struck. What is held after that is held in tempo                                     | Chosen                                                                                         |
| The rails                             | never under 0.4, never over 1.45 of the written tempo                                                                   | Chosen                                                                                         |

The last beat of a phrase of four bars takes about 1.22 times as long as written.

A piece does not slow at its end where someone keeps time there, where it goes round,
or where its own `tempo` falls there. Game music goes round, so it never slows at its
end. A [sting](./game-audio.md#stings) is played once and slows as its piece does.

## Limits

- It leaves the strokes of a kit alone. What a drummer's hands do is in `feel`.
- It writes no pedal, filter or automation. It does read where the foot is.
- It plays the same notes the same way each time they come, apart from what `feel`
  lets them stray.
- It knows nothing of harmony.
- It does not know which part has the tune. Broken chords in their own part are struck
  harder as they climb, like a tune. Set `contour` to 0 on such a part.
- Where both hands are in one part, the highest note is taken for the tune. A tune in
  the left hand needs to be written much harder, or have a part of its own.
- In 6/8, pianists make every third eighth longer. It does not.
- Depth does nothing for a kit, a recording played as it is, a sound that grows while
  held (a pad, a bow), or a part that strikes every note exactly alike.
- A section marked `p` comes out softer than an unmarked one by about two thirds of
  what the instrument does by itself.
- A felt piano whose low keys are much louder than its high ones barely fades with
  both hands playing.
- Whole pieces, the clock and instruments without keys have not been checked by ear.

## Sources

The two sources of the figures are the Vienna 4x22 Piano Corpus (22 pianists,
four pieces, 88 performances, CC BY 4.0), which was measured here over 12,301
strokes, and published models.

- 25 units are a doubling of the speed of a piano's hammer
  ([Goebl and Bresin, 2003](https://iwk.mdw.ac.at/goebl/papers/Goebl-Bresin_JASA2003_reproAccuracy.pdf)).
- The end of a piece follows Friberg & Sundberg's final ritardando,
  `v(x) = [1 + (vEnd^q − 1)x]^(1/q)`, q = 2.8–3 (r² 0.98).

The corpus and the scripts that measured it are not in this repository.

Tests: `music-performing.test.ts` (it compares the hands table on this page with the
code), `music-performing-timing.test.ts`, `music-performing-touch.test.ts`,
`music-performing-onward.test.ts`, `music-performing-bend.test.ts`,
`piece-depth.test.ts`, `piece-whose-hand.test.ts`, `piece-performing*.test.ts` and
`piece-one-voice*.test.ts`, all in `src/headless/__tests__`.
