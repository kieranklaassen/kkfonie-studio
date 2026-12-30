# Baking and rehearsing a game's sound: the details

This page has the rules behind the answers of `bake_game_audio` and
`rehearse_game_audio`. [The sound of a game](./game-audio.md#bake-and-rehearse) shows
how to use them.

## What a bake does to a piece

- A piece becomes a phrase per section, 256 at most, with a file per layer. The
  game adds the layers up, so a compressor, drive, tape or limiter shared by parts of
  several layers is left out and named. Of a [ready chain](./pieces.md#a-chain-by-name)
  the EQ and width stay then, and music in one layer keeps all of it. The piece's
  final limiter is in no file, so what it held down stands out again in the game: the
  louder you ask the piece to be, the louder it is in the game. More than 2 dB of that
  is reported. A section that repeats unchanged is one file. It gets another file
  when its surroundings change it: a note held into the next section, an open hat a
  closed one cuts there, or hits a part has a `duck` for. In a piece with
  `"performing"` most repeats are separate takes, each with a file.
- **A phrase starts with its instruments at rest**, since the game can play it after
  any other. Most instruments sound almost the same. Some do not: `turned-time` was
  up to 17 dB louder or softer, `climbing-gong` up to 12 dB, and `magnet-piano` and
  `ladder-bass` about 5 dB. The first tenth of a second can be a little louder too,
  up to 2.4 dB for `sub-bass` and 5.0 dB for `ladder-bass`. A string or wind
  recording that starts up to a quarter second early, to land on the beat, loses that
  lead-in at the start of a phrase.
- **[Moves over the whole piece](./pieces.md#over-the-whole-piece)** carry on from
  phrase to phrase, so a repeated section is a new file in each layer it moves, unless
  an LFO is at the same point by then. The next round of the piece replays the same
  files, so anything that does not end where it began jumps at that seam, and the
  answer names it. End where you begin, and give an LFO a cycle that fits the piece's
  beats.
- **[Moves in a section](./pieces.md#to-and-fro)** end with it. A level taken down to
  -9 dB is back at 0 at the next section, and a note still sounding there jumps up by
  those 9 dB. The answer names each jump of more than 6 dB.
- **Ring-out** is in each phrase's file, once per layer, so many short sections use
  more memory than a few long ones: 16 bars in three layers with a hall were 66.1 MB
  decoded as eight sections, and 54.2 MB as two.
- **Under a [pedal](./pieces.md#the-sustain-pedal)** a phrase rings over the next one
  until the pedal lifts there, and that ring is in its file. So a repeated section
  gets another file when the pedal lifts at another time after it. Long pedals cost
  memory: two 8 s piano phrases were 6.1 MB decoded with `"chords"`, and 15.8 MB with
  `"down"`. A piece without `"loop"` loops in a game too. Its pedal lifts where the
  next round begins, and a hand that [performs](./performing.md) it does not slow at
  the end.

## What the answer asks you to fix

- **Worth a look** lists a held sound or bed that does not loop, a sound far louder
  than the others, a section over 1 dB louder or softer against the rest than in its
  piece, a part whose instrument plays over 1 dB differently from rest at a phrase
  start, a break a dial leaves in the music, a silent layer, a missing line, and every
  recording that did not come with the package, with the credit it asks for.
- **To be put right** comes before that, numbered, each with the change to the bank
  that fixes it, also when the bank names its piece. Where more has to be written,
  it says how many sections and where. The list, in order:
  - a hole in the music: a dial can stand so that almost nothing is left of a section
    ([`gap_in_music`](./game-audio.md#rehearse)). It names the parts that need notes there. When the ranges
    of two layers do not meet, the change keeps the first in until the next comes.
  - [notes that do not go together](#notes-that-do-not-go-together)
  - a danger, by its name, less than 3 dB louder than the calm music. All pieces come
    out equally loud, so the change gives the calm one a `level` 6 dB lower.
  - music in which nothing new comes after less than half a minute, or whose sections
    last less than 20 s counted once each, or, beside other music, has a section over
    8 s. The change rewrites the bars in shorter sections, and plays what has 20 s or
    more three times, the second time with one part resting. For the rest it gives
    empty sections to fill in. Music under 15 s beside longer music may be a tune
    heard once: its line says how to write it under `stings`.
  - a `mix` that makes room for a voice in a bank with no lines. The change brings the
    music up to the rest, or the rest back to 0 dB.
  - music with the notes of an example from the guide, which only shows how a piece is
    written.

  Four of them are told in full. None stops the bake. Music written to end (`"loop": false` or
  an empty last section) and music named as a menu, intro, alarm or win is not judged
  on how soon it repeats. Music named as a race, party or escape is never taken for
  the calm one.

- **For the person** the answer has a sentence for each of these that still stands,
  and how long the music plays before nothing new comes. Where a layer follows a dial
  it says how long the music takes at most to follow the dial turned from 0 to 1 or
  back: until the dial has glided past the mark, a second more, and the longest
  section. With sections of 4 s and a mark at 0.5 that is 5.8 s. Of more than two
  layers that come at once the others come a section later, and a layer whose swell is
  longer than a section counts once it is in. Layers with a `chance` are left out of
  the figure.

## Holes in the music

A section counts as a hole when it is 7 dB further under the loudest section with the
same layers than it is on its own. What each dial would leave of the music, turned
alone to every point where layers come or go, comes first in what is to be put right:
all of it in a bake's answer, and in a rehearsal's what its script did not reach. So
does a dial between the ranges of two layers that do not meet, when nothing else
plays. What only two dials together leave shows only in a rehearsal that turns both.

Two cases are only listed as worth a look: a break of less than 15 dB in which each
layer that is in still has a part playing, and a section that would be as soft with
every layer in. A section where only the tune rests is not reported.

When a rehearsal ends before requested music has started, or before a layer a dial
let go has left, an `as_made` remark says how many `seconds` it takes to hear it.
Past 600, the most there can be, it says to do that earlier in the script.

## Notes that do not go together

`make_music` checks a piece's notes against each other before anything is rendered.
A piece in a bank is checked by the same rules and told in the same words: two parts
a half step apart for several beats, a long note in neither the chord nor the key, a
drum that sounds a second note beside its own. Each line starts with the music's
place, as in `music.harbour: "voice" rubs with "keys"`, and has the change with its
place in the bank. At most three are told per piece, the worst first, and the last
says how many more there are. They come after the holes. With `"check": true` a bake
and a rehearsal tell them before anything is made. A hole only shows once the music
is made.

All music in the bank is checked, live or not, and every sting that is a piece. When
the bank names a piece, what a person called fine stays fine, and the report of the
finished piece counts too, if this build of kkfonie-studio made it. That report has
heard each part whole, so a second note a sound has on a few keys shows only there.
Nothing of a report is used for a piece written into the bank or changed there. So
once you apply such a line's change in the bank, the line goes away, whether or not
the fault did. The line tells you what to do: send the change to `make_music` first,
and put the name of what it makes in the bank. A report of an older build is ignored
without a word: `make_music` with `{ "from": "harbour-at-six@1", "change": {} }`
remakes the piece. A bake keeps what it found in `bake.json`, so it does not play an
instrument again for music already there.

Only what sounds together is checked against each other. With [layers](./game-audio.md#layers) that
is each set of layers some dial position has in at once, with the parts no layer
names. A layer with a `chance` counts as in unless it is 0. So a calm and a danger can
each have a harmony of their own when their ranges lie apart. Ranges that touch, such
as `[0, 0.5]` and `[0.5, 1]`, are not apart, and nor are `[0, 0.45]` and `[0.5, 1]`: a
layer stays until the dial is 0.05 past its mark, so a dial that comes up to 0.5 has
both in. When notes rub only for that reason, the change ends the first range a hair
before that, `[0, 0.4499]`. While the music plays that leaves no hole, since what is
in stays until the other comes. Music that starts with the dial between the two has
neither until the dial reaches one.

Not checked: a layer fading out as another comes in, two pieces crossing as one
replaces the other, a sting over the music, and a sound or bed with a pitch of its
own over it.

## Reading a rehearsal's report

- **Loudness** of the music is measured from 2 s after anything in it changed, not
  under a line or a sting.
- **A line is covered** when everything else together is less than 10 dB under it.
  That is a problem, and the answer gives the mix change that turns music and ambience
  down enough. When effects or stings are less than 13 dB under a line, it says which
  to keep quiet during speech or give a lower `level`.
- **Peaks** never go over the `ceiling` of the [mix](./game-audio.md#the-mix), -1 dBTP unless given:
  the final limiter holds them down, with everything else playing then. The answer
  says how far it held the three strongest peaks down, when, and what was loud then,
  and for how long such peaks lasted in all. Up to 6 dB that is a line under the group
  loudness. Over 6 dB it is a problem: give what it names a lower `level`, or turn all
  four groups down alike.
- **The three loudest moments** are told with the groups near the top just then and
  what played in each, newest first, and the loudest beds of an ambience. A moment is
  400 ms, a meter's momentary. The `loudest moment` of the whole is told over 400 ms
  and before that over 50 ms, about as long as a tick, which reads some dB higher. To
  hear any other second, make a `stretch` of the script around it, such as `[26, 27]`.
- **Loops** (a bed or a held sound) are told with how long one round lasts and when
  the first whole round began, and which variation looped. A bed starts at the start
  of its file, a held sound somewhere inside it. So you can find a crack in the
  recipe: in a bed with 12 s rounds starting at 0.1 s, what you hear at 30.6 s is
  6.5 s in.
- Of an ambience's `now_and_then` sounds the report says when each was heard, since
  no script asks for them.

## Stretches

`"stretch": [31, 36]` plays just those five seconds as they are in the whole: music,
ambience, held sounds, dials and room are where they would be by then. The file
starts at 31 s, and the report uses the script's seconds. `measure_audio` counts
from the start of the file, and says so. Anything played once that ended more than
36 s before the stretch is skipped, except recordings and recipes that last longer.
When a room rings for more than 6 s, those 36 s grow by as much. Music replaced by
other music by then is skipped too. So a stretch comes back sooner when there is a
lot of that. Every line asked for before is read, since one may have waited for
another. Music heard in a stretch is made whole. Later changes are heard in the same
stretch until `"stretch": [0]` plays the whole script again. Differences from the
version before are told when both cover the same seconds, and otherwise the answer
says they do not.

## Changing a rehearsed bank

A `change` names what differs in the bank by its names, and `null` removes a thing.
A piece or sound written in the bank changes the way
[`make_music`](./pieces.md#changing-a-piece) and `make_sound` change theirs: one knob
of an effect leaves the others alone. When the bank names a piece, what you send
for `piece` is a change to that one, as in
`{ "music": { "evening": { "piece": { "form": "A B A" } } } }`. It is read as a new
piece in place of the name when each part has a sound, each section a length, and it
names nothing only the other has. The answer says which it was read as. A change
that names a piece under `from` again starts over from that piece, and the answer
says the earlier changes are gone.
