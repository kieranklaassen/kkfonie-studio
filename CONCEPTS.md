# Concepts

The words this project uses with a meaning of its own, one or two sentences
each. This is a glossary, not a spec. Add to it when you write a page under
`docs/solutions/`.

## Voices and notes

### Note id

The number a host gives a key with a note on, and the only thing the note off
carries. It is not a pitch: the same id can come again at another pitch with
no note off between, and one note off then ends everything that id plays.

### Voice pool

The shared bookkeeping of an instrument with many voices: which voice plays
which Note id, and which voice a new note takes. It takes an idle voice
first, then the quietest released one, then the quietest Held voice, the
oldest on a tie.

### Held voice

A voice that is sounding and has not been released. A note off ends the
newest Held voice of its Note id, so an instrument keeps at most one per id;
a voice carrying a Waiting note counts as held.

### Waiting note

A note parked in a voice taken from another note, until the old note has
faded out. A Restrike of the same Note id replaces it without taking a
second voice.
_Avoid:_ pending note, parked note

### Restrike

A note on for a Note id that still has a sounding voice; the devices call it
a key "struck again". The instrument either plays on in the voice at that
pitch or starts another, and the id is left with one Held voice.

## The lessons site

### Lab

One lesson's C++ file under `site/labs/`: the engine's own code with a Tap on
every stage, built to WebAssembly and run in the lesson's page and its
tests. It renders again on every move of a control.

### Tap

A named signal a Lab writes at one stage on every render: sound, a value over
time, a curve, a spectrum or a picture. A tap whose id begins `built` belongs
to the build path and changes with the step.

### Claim

A number a lesson states as measured, written `<Claim id="…">` and held by a
test whose title names that id. The test measures it on a render of the Lab,
or in a browser where only a browser can.

### Still

A picture of one or more Taps, rendered from the Lab when the site is built.
It shows with scripts off and does not follow the controls.

### Set

A named, complete group of settings in a lesson's settings file: values for
the Lab's controls and, where named, the source to play and the Tap to hear.
A control the set does not name goes to its starting value.
_Avoid:_ preset

### Family

One of the eight groups of four lessons on the map,
`site/src/content/families.json`. The device pages also group devices in
families; those are device categories and unrelated.

## Stem separation

### Stem

One of the named sounds a finished track is split into. A separator that
names none gives four: vocals, drums, bass and other. `renderStems` also
calls a track of a mix bounced alone a stem; those are exact.

### Remainder

The track minus every Stem, sample by sample. Stems plus remainder always add
up to the track, so whatever a model missed is in the remainder.

### Separator

Anything that takes a two-channel track at one sample rate and returns the
Stems it names. It can be a model in the browser, a call to a service, or
several separators joined.

### Split

One part of a separation split further by a second Separator, such as drums
into kick, snare, toms and cymbals. The new stems and what they leave of the
part replace it, and the Remainder is untouched.

## Music and sound written by a model

### Piece

A document that says what music to make: its Parts, its Sections with their
chords, their order, and the mix. It has bars, chords and notes; rendering it
makes a score, which has clips in seconds.

### Section

A named stretch of a Piece: how many bars, their chords, and what each Part
plays. A section that is `like` another says only what differs.

### Part

One named voice of a Piece: its sound, its place in the mix, and what it
plays in each Section. Its level counts in decibels from where its Role puts
it, so 0 is where it belongs.

### Play

What one Part does in one Section: notes, rows of steps, the chords followed
in some way, a Motif, one held sound, or a Cut. A part a section says nothing
of rests.

### Motif

A short named tune that Sections play by name. A Play can move, invert,
reverse or stretch it; the motif stays as written.

### Role

What a Part is in the mix, in one word: a lead, a bass, a pad. It sets how
far under the whole mix the part sits; the depths are this package's choice.

### Ready chain

A named set of loudness, peak and effects for the whole mix of a Piece,
chosen for a kind of music, named as the mix's `preset`. A chain among a
Part's `effects` is something else: a row of devices with no loudness of its
own.

### Space

A room or echo that several Parts of a Piece share, each as much as its
`send` says. The `space` of a Recipe or of a room in a Bank names a Place
instead.

### Place

One of the named rooms that ship with the package, from a box to a
cathedral. A Recipe can be made in one, and a game's player can stand in one.

### Recording

What a Part plays that is not an instrument: a file, a library sound, a
shipped Recipe, or something made before. A loop that is held or cut follows
the piece's tempo and key.

### Cut

Stretches of one Recording played in an order of their own, each written from
start to end in beats for a loop or seconds otherwise.

### Hit

A place in a Recording where something is struck, as the Sound library heard
it. A struck loop is cut at its hits to change tempo; a held one is stretched
whole.

### Recipe

A document that says how a sound effect is made: Layers of struck, rubbed,
poured, blown or scattered sound, each with a time and a level, and the Place
they are heard in. It counts in seconds, and many ship under ids such as
`door-close`.
_Avoid:_ sound patch, effect preset

### Variation

One of several sounds made from one Recipe that are alike but not the same,
such as the steps of a walk. `deep-snow@1-3` is the third variation of
version 1.
_Avoid:_ take

### Layer

One of the sounds that make up a whole: in a Recipe one event, such as a door
latch; in game music one or more Parts that come and go together; in an
instrument the recordings of one strength.

### Version

One render of a Piece or Recipe, or one rehearsal of a Bank, kept under its
name and a number, as in `harbour-at-six@2`, with the document that made it.
A version is never overwritten; a refused one has no number and is kept as
the draft.

### Mended

Said of a value that could not stand as written and had one sensible
reading, which was taken, such as a level brought into range. It is
reported; what has no such reading stops the render.

### Sound library

A person's own sounds and what is known of each: what it is, its note or
key, tempo, loudness and brightness. It keeps no copies, and knows a sound by
its samples, so a moved file is the same sound.

### Label

One thing the Sound library says of a sound, with how sure it is and who
says so. A person's word stands over a model's, and both outlive later scans.

### Instrument from samples

An instrument or drum kit made from a person's own recordings, with their
keys, Layers, tuning and envelope. One made with a call has Versions, such as
`attic machine@2`.

### Bank

A document that names all the sound of a game: effects, music, ambience,
spoken lines and rooms. A bake renders it to the files a game ships; the
engine's built-in presets, chains and sounds are the factory bank.

### Cue

A game's word that something happened that has a sound. A cue can be
dropped, and a dropped cue is never played later; in a rehearsal, each entry
of the script is a cue.

### Dial

A number from 0 to 1 a game turns to say how much there is of something:
rain, work, danger. Music Layers and ambience Beds come and go by the dials.

### Phrase

A stretch of a game's music, made from one Section, that makes sense to end
on; music changes where a phrase ends. In the feel of a Part a phrase is the
notes from one rest to the next.

### Sting

A short piece over a game's music, such as a find or a win. The music steps
back under it and carries on; a sting does not wait for a beat.

### Bed

A sound with no beat that goes round under everything else for as long as
it is wanted, such as rain or a crowd. A Dial can turn it up and down.

### Moment

Where in a sound something is heard: its second, and in a Piece also the
section, bar and beat. A report gives the worst moment first.

### Sheet

What a Piece or recording plays, note by note: each note's key and time, the
chords and the drum strokes. It is told as text and written as a MIDI file.
_Avoid:_ score, which is the document that the engine plays

### Rub

Two notes sounding together a half step apart, in any octaves, with no
reason in the music. It is reported before and after a Piece is rendered.
_Avoid:_ dissonance, which a chord can have on purpose

### Reel

A short file of the seconds of a sound a report is unsure about, each with
one question answered yes, no or cannot tell. A blind reel has one place
spoilt on purpose and one clean, and gives no times until every place has an
answer.

### Fault

Something done to a finished Piece to make it worse, at one of four
strengths, to learn whether a report or an ear notices. What is wrong with a
piece that nobody spoilt is a problem.
_Avoid:_ bug, error

### Profile

What the recordings a person named measure, in a few numbers: loudness,
width, density and how the sound spreads from low to high. A report can be
read beside a profile in place of an even mix.

### Passage

A few bars written once for a role, through which any sound for that role
can be heard. A trial puts up to six sounds through one passage, at one
loudness, in one numbered file.

### Rejection

A person's word that a sound, an instrument preset, or a whole folder, series
or instrument is not to be offered again. It keeps its reason and holds until
lifted.
_Avoid:_ refusal, which is a tool turning down a call

### Verdict

What a person said of one Version, in their own words, kept beside what the
report said of that render. How often the report was right changes the order
of its remarks, never a threshold.

### Lesson

A thing a person called wrong and has not since called fine, worked out from
their Verdicts each time and held against the next piece. It never moves a
report's threshold.
_Avoid:_ rule, which would hold of all music rather than of what they said it of
