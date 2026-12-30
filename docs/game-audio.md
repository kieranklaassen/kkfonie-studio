# The sound of a game

`@kieranklaassen/kkfonie-studio/game` plays the sound of a game in a web page. The
game calls sounds by name, and one JSON document, the bank, says what each name
sounds like, how many may play at once, when the music changes and how loud it all
is.

A foot comes down: `audio.play('step')`. The player walks out into a storm:
`audio.ambience('outside')`. You change the bank without touching the game.

The engine plays files that were made ahead. `make_sound` and `make_music` make
them one at a time ([the tools](./headless.md#three-ways-in-one-list-of-tools)),
and a bake makes a whole bank at once ([bake and rehearse](#bake-and-rehearse)).
On its own the engine is 395 KB minified and 128 KB gzipped.

## One sound in a page

Install the package in the folder of your game, beside its `package.json`
([more on installing](./headless.md#install-it)). Then make a door sound into the
folder your page is served from:

```sh
npm install --allow-git=root github:kieranklaassen/kkfonie-studio
export PATH="$PWD/node_modules/.bin:$PATH"
kkfonie-studio make-sound from=door-creak --out public
```

That writes `public/door-creaks/door-creaks@1.wav`. A page with one button plays it:

<!-- example: examples/headless/one-sound.ts -->

```ts
// The least a page needs to play a sound by its name: a file, a bank that names
// it, and a press, before which a browser lets nothing sound.

import { createGameAudio } from '@kieranklaassen/kkfonie-studio/game'

const door = { url: 'door-creaks/door-creaks@1.wav', start: 0, frames: 480_000, sampleRate: 48_000 }
const bank = { sounds: { door: { files: [door] } } }
const audio = createGameAudio({ bank, base: '/' })

addEventListener('pointerdown', () => audio.wake())
document.querySelector('button')?.addEventListener('click', () => audio.play('door'))
await audio.prepare()
```

A browser lets no page make sound before a press, and drops what is asked for
until then. The first press wakes the audio, which takes a moment, so the click of
that same press is often dropped. From the second press on you hear the door.
`frames` says how much of the file is the sound.

The mix loads three small files of the package: two worklets and a WebAssembly
module. A bundler that follows `new URL(…, import.meta.url)` takes them along
([Vite setup](./getting-started.md#2-vite)). One that does not, such as plain
`esbuild`, leaves them behind: copy the folders `wasm` and `worklets` out of the
package's `dist` next to the script it makes. Without them plainer nodes do the
work and `state()` says so ([a page without worklets](#a-page-without-worklets)).

When something is not heard, `audio.state()` says why ([what it tells](#what-it-tells)).

## A whole game

A game about a hut in the mountains:

<!-- example: examples/headless/in-a-game.ts -->

```ts
// The sound of a game in its page. The bank is a file the game ships, and the
// game says what happens in it by the names in there.

import { createGameAudio } from '@kieranklaassen/kkfonie-studio/game'

const folder = '/game_audio/mountain-hut/'
const bank: unknown = await (await fetch(`${folder}bank.json`)).json()
export const audio = createGameAudio({ bank, base: folder })

// While the game loads: what the first minute needs. It settles within five seconds and never fails.
await audio.prepare()

// A browser lets sound begin from a click or a key, so each of them says so.
for (const press of ['pointerdown', 'keydown']) addEventListener(press, () => audio.wake())

/** The player comes out of the hut, into the storm. */
export function goOutside(): void {
  audio.room('open')
  audio.ambience('outside')
  audio.music('evening')
}

/** Called with every picture that is drawn. */
export function everyFrame(storm: number, wolves: number, fire: { x: number; metres: number }) {
  audio.dial('storm', storm)
  audio.dial('danger', wolves > 0 ? 1 : 0)
  audio.hold('fire', 'hut-fire', { x: fire.x, distance: fire.metres })
}

/** A foot comes down. `x` goes from -1 at the left edge of the picture to 1 at the right. */
export const step = (who: string, x: number, metres: number, weight: number): void =>
  audio.play('step', { id: who, x, distance: metres, strength: weight })
```

This is its bank as a person or a model writes it. Save it as `mountain-hut.json`.
Every sound and instrument in it comes with the package.

<!-- example: examples/banks/mountain-hut.json -->

```json
{
  "format": 1,
  "title": "Mountain hut",
  "dials": { "storm": 0.3, "danger": 0 },
  "sounds": {
    "step": {
      "sound": "footstep-snow",
      "variations": 5,
      "gap": 0.22,
      "voices": 3,
      "priority": 3,
      "placed": true
    },
    "plank": {
      "sound": "footstep-wood",
      "variations": 5,
      "gap": 0.22,
      "voices": 3,
      "priority": 3,
      "placed": true
    },
    "door": { "sound": "door-creak", "variations": 2, "level": -6, "placed": true },
    "bell": { "sound": "bell-small", "level": -8, "priority": 8 },
    "fire": { "sound": "fire-crackle", "level": -8, "placed": true, "held": true },
    "owl": { "sound": "owl", "variations": 3, "level": -10, "placed": true }
  },
  "music": {
    "evening": {
      "piece": {
        "title": "Evening at the hut",
        "tempo": 66,
        "key": "A minor",
        "loop": true,
        "parts": {
          "keys": { "sound": "felt-piano", "role": "lead", "send": { "room": -14 } },
          "bass": { "sound": "string-bass" },
          "bells": { "sound": "ember-tine-keys", "role": "bell", "send": { "room": -8 } },
          "drums": { "sound": "drum-kit", "preset": "Brushed" }
        },
        "spaces": { "room": { "device": "hall-reverb" } },
        "sections": {
          "A": {
            "bars": 4,
            "chords": "Am9 | Fmaj7 | Cadd9 | Em7",
            "play": {
              "keys": "r:.5 E4:.5 C5:1 B4:2 | r:.5 C4:.5 A4:1 E4:2 | r:.5 D4:.5 G4:1 E5:2 | B4:1.5 G4:.5 D4:2",
              "bass": { "follow": "bass" },
              "bells": "r:4 | r:2 E5:2 | r:4 | r:1 B5:3",
              "drums": {
                "step": 0.5,
                "steps": {
                  "kick": "x...x... | x...x... | x...x... | x...x.x.",
                  "brush": "..x...x. | ..x...x. | ..x...x. | ..x...xo",
                  "hat": ".x.x.x.x | .x.x.x.x | .x.x.x.x | .x.x.x.x"
                }
              }
            }
          },
          "B": {
            "like": "A",
            "chords": "Dm9 | Am7 | Fmaj7 | E7sus4",
            "play": {
              "keys": "r:.5 F4:.5 A4:1 E5:2 | C5:1.5 A4:.5 G4:2 | r:.5 A4:.5 C5:1 E5:2 | D5:1 B4:1 A4:2"
            }
          },
          "C": {
            "like": "A",
            "play": {
              "keys": "r:.5 A4:.5 E5:1 C5:2 | r:.5 F4:.5 C5:1 A4:2 | r:.5 G4:.5 D5:1 C5:2 | E4:1.5 G4:.5 B4:2"
            }
          },
          "D": {
            "like": "B",
            "play": {
              "keys": "r:.5 A4:.5 D5:1 C5:2 | G4:1.5 C5:.5 E5:2 | r:.5 F4:.5 A4:1 C5:2 | B4:1 A4:1 E4:2"
            }
          }
        },
        "form": "A B C B D",
        "mix": { "loudness": -16 }
      },
      "layers": {
        "drums": { "parts": ["drums"], "when": { "danger": 0.5 } },
        "bells": { "parts": ["bells"], "chance": 0.5 }
      },
      "level": -3
    }
  },
  "stings": { "found": { "sound": "level-up", "level": -4, "under": 12 } },
  "ambience": {
    "outside": {
      "beds": {
        "wind": { "sound": "wind-soft", "level": -9 },
        "storm": { "sound": "snowstorm", "dial": "storm" }
      },
      "now_and_then": { "owl": { "every": [25, 70], "when": { "storm": [0, 0.5] } } }
    }
  },
  "rooms": {
    "open": { "space": "outdoors", "wet": -6 },
    "hut": { "space": "small room", "muffle": 0.6 },
    "cellar": { "space": "stone cellar", "wet": -8, "muffle": 1 }
  },
  "mix": { "ambience": -3 }
}
```

The `bank.json` the page fetches is what a [bake](#bake-and-rehearse) makes of this
one. While you are still writing a bank, a page can make all but the music itself
([before there are files](#before-there-are-files)), and one file of `make_music`
can be the music ([phrases](#phrases)).

What this bank does:

- A step is one of five, and never one of the last two that were heard. The same
  walker is heard again after 0.22 s at the earliest, and three steps sound at once
  at most.
- The fire goes round for as long as the game says where it is, and moves with it.
- The drums come in where a phrase of the music begins with `danger` at 0.5 or more.
  The bells come and go by chance.
- `storm` turns the snowstorm up, and over 0.5 the owl keeps still.
- In the hut the ambience is 7.6 dB softer, with a low-pass at 720 Hz, and in the
  cellar 21 dB softer. A door that creaks down there has a stone cellar around it.

## The bank

A bank is written in one form and shipped in another. As written, each thing says
what to make it from: `sound`, `piece` or `file`. A bake makes it and writes the
same bank with `files` in place of that. The game ships the baked bank. The engine
plays what has files, and what has none only when the page
[makes it itself](#before-there-are-files).

<!-- fields: GameBank -->

| Field      | What it holds                                                                                              | At most |
| ---------- | ---------------------------------------------------------------------------------------------------------- | ------- |
| `format`   | `1`. It can be left out                                                                                    |         |
| `title`    | What the game is called. A bake names its folder by it                                                     |         |
| `sounds`   | What the game asks for when something happens ([sounds](#sounds))                                          | 500     |
| `music`    | Pieces that play for as long as they are wished for ([music](#music))                                      | 64      |
| `stings`   | Short pieces laid over the music ([stings](#stings))                                                       | 64      |
| `ambience` | What a place sounds like when nothing happens in it ([ambience](#ambience))                                | 64      |
| `rooms`    | What is heard around what stands in the world ([rooms](#rooms))                                            | 64      |
| `lines`    | Recordings of somebody who speaks ([speech](#speech))                                                      | 2,000   |
| `dials`    | What the game turns while it runs, by name, each with the value from 0 to 1 it begins at ([dials](#dials)) | 64      |
| `mix`      | How loud each of the four groups is, and how high all of it may come ([the mix](#the-mix))                 |         |

Everything but `format`, `title` and `mix` is a map from names to things. The names
are yours, and the game calls them. A name starts with a letter or a digit, ends
with one of those or with `_`, `'` or `+`, holds letters, digits, spaces and
`- _ . ' & +`, and is 48 characters at most.

A level is in dB, from -60 to 24, and 0 unless given. Only a [line](#speech) differs:
a bake measures it.

### What a thing is made from

Sounds, stings and the beds of an ambience have these three:

<!-- fields: SoundSource -->

| Field        | What it is                                                                                                                                                 | Unless given                                |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `sound`      | The id of a recipe (`"door-creak"`), the name of something that was made (`"old-door@2"`), a sound of the library, or a whole [recipe](./sound-recipes.md) | -                                           |
| `variations` | How many different ones to make of it, 1 to 32                                                                                                             | 1, and in a bake as many as its recipe says |
| `files`      | What a bake made of it: one file for each variation, 32 at most                                                                                            | -                                           |

You need `sound` or `files`. The engine never looks inside `sound`: whoever makes
the files does.

To make a thing softer or louder, set its `level` in the bank. The `level` of a
layer inside a recipe only changes that layer against the others, since a recipe is
brought to one peak as a whole ([how](./sound-recipes.md#how-a-sound-is-made)).

### A file

<!-- fields: BankFile -->

| Field        | What it is                                                                           |
| ------------ | ------------------------------------------------------------------------------------ |
| `url`        | Needed. Its path from the folder the bank is in, such as `sounds/door.wav`           |
| `start`      | Needed. The first frame of the sound. An encoder puts silence before it              |
| `frames`     | Needed. How many frames it has, its tail among them                                  |
| `sampleRate` | Needed. The rate `start` and `frames` are counted at, 3,000 to 768,000               |
| `made`       | A hash of what it was made from. A bake leaves the file alone while that is the same |

A path stays inside the bank's folder. One that starts with a slash, goes up with
`..`, or holds a backslash, `:`, `?` or `#` is refused, so a bank from a stranger
fetches nothing from elsewhere.

### How a bank is read

`createGameAudio` reads the bank with `readBank`, which you can call yourself:

<!-- example: examples/headless/read-a-bank.ts -->

```ts
// What is wrong with a bank, all of it at once, and what a game can play of it
// all the same.

import { readBank } from '@kieranklaassen/kkfonie-studio/game'
import { issueLine } from '@kieranklaassen/kkfonie-studio/headless'

const { value, issues } = readBank({
  sounds: { step: { sond: 'footstep-snow' }, door: { sound: 'door-creak', level: 40 } },
})
for (const issue of issues) console.log(issueLine(issue))
console.log(`left to play: ${Object.keys(value?.sounds ?? {}).join(', ')}`)
```

Every mistake is told at once. An issue has `path`, `message`, `kind` and, where a
name is close, `near`. `issueLine` makes a sentence of it:

```
sounds.step.sond: there is no "sond" here. Nearest: sound.
sounds.step: has nothing to play: it needs a "sound", or "files" once it is baked
sounds.door.level: a level in dB goes from -60 to 24: 40 was brought to 24
left to play: door
```

`value` holds what could be read anyway, so one typo does not silence the game. A
thing that could not be read is left out. So is one that asks for a dial, layer or
sound that is not there, since without its condition it would play all the time.

A number out of range for how loud or how many is brought to the nearest end, with
the kind `mended`: a level, `wet`, `room`, `under`, `voices`, `priority`,
`variations`, `pan` and the measures of a place. Any other number out of range is
`wrong` and dropped. A `gap`, `muffle` or `chance` then counts as not given, and a
dial starts at 0. A layer or moment with a bad mark in `when` is left out, as is a
moment with a bad `every`, and a phrase, file, note or turn with any bad number.

`value` is `null` when there is no bank at all, when it has more than 1,000,000
values, is nested deeper than 32, has a key over 100 characters or a text over
50,000, or has a key `__proto__`, `constructor` or `prototype`.

## Sounds

`sounds` are played once with `play`, or kept going with `hold`.

<!-- fields: BankSound -->

| Field                          | Range         | Unless given | What it says                                                                                               |
| ------------------------------ | ------------- | ------------ | ---------------------------------------------------------------------------------------------------------- |
| `sound`, `variations`, `files` |               |              | [What it is made from](#what-a-thing-is-made-from)                                                         |
| `level`                        | -60 to 24 dB  | 0            | How much louder it is than it was made                                                                     |
| `gap`                          | 0 to 3,600 s  | 0.05         | The least time from one to the next. Each `id` that the game names waits by itself                         |
| `voices`                       | 1 to 32       | 4            | How many of it may sound at once                                                                           |
| `priority`                     | 0 to 10       | 5            | Who stays when too much sounds at once                                                                     |
| `placed`                       | true or false | false        | It stands somewhere in the world: it has a side, a distance and a room around it                           |
| `held`                         | true or false | false        | It is meant for `hold`, so it has to go round. A bake looks at it. The engine plays it the same either way |

### What is played, and what is dropped

Ten cues can come in one frame. Each goes through three rules, in this order:

1. The gap: if the same sound with the same `id` played less than `gap` ago, it is
   dropped.
2. Its own voices: if as many of it play as may, it replaces the quietest, or is
   dropped when it would be the quietest itself.
3. All voices: at most 32 sounds play at once. One more replaces the quietest of
   those with the lowest `priority`, or is dropped when that is itself.

Loudness counts where it is heard, with distance and strength. What makes way fades
out in 0.05 s. A dropped sound is never played later.

### Variations

The last two variations heard are left out of each draw. With three the one that
waited longest comes, and with two they take turns. Give what is heard often, such
as a step, five or more. The draws come from the `seed` of `createGameAudio`: the
same seed and the same calls play the same.

### Where a sound is

A sound with `"placed": true` is heard from where the game says it is:

| The game says | What it means                                                                                                                 | Unless given                                           |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `x`           | From -1 at the left edge of the picture to 1 at the right. Beyond them it is out of sight                                     | A side worked out from `id`, or the middle without one |
| `distance`    | Metres from whoever listens                                                                                                   | 1                                                      |
| `behind`      | `true`: there is a wall between                                                                                               | false                                                  |
| `strength`    | From 0 to 1, how hard it happens. It counts for sounds that are not placed as well                                            | 1                                                      |
| `level`       | How much louder or softer it is than the bank has it, in dB, from -60 to 24. It counts for sounds that are not placed as well | 0                                                      |

| Distance        | Level    | Low-pass  | Into the room |
| --------------- | -------- | --------- | ------------- |
| 1 m and nearer  | 0 dB     | 16,000 Hz | 1             |
| 2 m             | -3.5 dB  | 12,700 Hz | 1.7 times     |
| 4 m             | -7 dB    | 10,000 Hz | 2.2 times     |
| 8 m             | -10.5 dB | 8,000 Hz  | 2.2 times     |
| 16 m            | -14 dB   | 6,300 Hz  | 2.2 times     |
| 32 m and beyond | -17.5 dB | 5,000 Hz  | 2.2 times     |

A wall takes 3 dB more and puts the low-pass at 3,400 Hz. Distance and wall together
take 18 dB at most. The last column is how much more of the sound goes into the
room than its level alone gives, so what is far away sounds like room.

A sound at the edge of the picture is panned to 0.6, and one out of sight to 0.7.

A strength of 0.5 takes 3.7 dB and 0.1 takes 8.6 dB. No strength takes more than
10.5 dB, and at 0 nothing plays. To fade a sound in from nothing or out to nothing,
use `level`, which goes down to -60 dB.

### Sounds that go on

`hold('fire', 'hut-fire', { distance: 3 })` starts a sound for one thing, named by
the second argument, or moves it. Say it again at least once a second. Every frame
is fine.

- It fades in with a time constant of 0.35 s. It gets louder with 0.35 s, softer
  with 0.45 s, and moves with 0.4 s.
- It ends 0.3 s after `letGo('fire', 'hut-fire')`, when you hold it with a
  `strength` of 0.004 or less, or when nothing was said of it for 1.6 s.
- Each call replaces everything said of that thing before. To shape its level over
  time, send a new `level` each call. In a [script](#bake-and-rehearse) a `level` of
  two numbers is a line from one to the other.
- It starts somewhere inside its loop, and two things of one sound start at
  different places, so they are not in step. For a sound with a start of its own,
  such as a motor starting, `play` the start and `hold` the loop after it.
- To replace another sound of the same `priority` it has to be 3 dB louder. A sound
  of lower `priority` always makes way for it.
- The file loops as it is. A recipe with `"loop": true` and `seconds` loops without
  a seam.

## Music

A piece plays for as long as it is wished for: `audio.music('evening')`, and
`audio.music(null)` for silence. You may call it every frame.

<!-- fields: BankMusic -->

| Field     | What it is                                                                                                 | At most |
| --------- | ---------------------------------------------------------------------------------------------------------- | ------- |
| `piece`   | What to bake: a whole [piece](./pieces.md), the name of one that was made, or that with a change to it     |         |
| `live`    | `true`: baked to notes, which instruments play while the game runs, and not to files. `false` unless given |         |
| `layers`  | Parts that come and go, by name                                                                            | 16      |
| `level`   | -60 to 24 dB, 0 unless given                                                                               |         |
| `phrases` | What a bake made: the piece in stretches, which are played in this order, round and round                  | 256     |
| `parts`   | For live music: who plays the notes                                                                        | 32      |
| `player`  | The name of a player that the game brings                                                                  |         |

You need one of `piece`, `phrases` and `player`.

A piece that was made can have a change beside its name, written the way
[`make_music` takes one](./pieces.md#changing-a-piece):
`{ "from": "harbour-at-six@2", "change": { "form": "A B A" } }`. A rehearsal keeps
the whole piece in the bank, so the next change there names only what differs,
with no `from`. A bank baked by itself stays as written. Anything written beside
`from` and `change`, such as a `form`, is applied to the piece last.

### Where music changes

A wish counts once it has held for 0.8 s, so music does not flip with every step
over a threshold. The music that plays then finishes its phrase and fades with a
time constant of 0.45 s, and the next begins 1.2 s later. In the last 2.5 s of a
phrase the change is fixed. If the phrase is longer than 22 s, the change comes in
its middle.

After silence, the first music starts with the next turn of the engine, which runs
ten times a second. Music that cannot be had is silence, and is tried again after
30 s.

So write a piece for a game in sections of two to eight bars. With sections of a
minute, a change comes late or in the middle.

### At once, or in a time of its own

For a moment like a door falling shut or a light going out, give the change a time
in seconds, from 0 up:

```ts
audio.room('hut', { over: 0 })
audio.ambience(null, { over: 0 })
audio.music('dark', { over: 1.5 })
```

- `0` means as soon as possible without a click, which is 10 ms.
- Music with `over` waits for nothing: not for the end of its phrase, and not for
  the 0.8 s. What plays fades to nothing in a straight line over that time, layers
  and all, and the new music starts there, 0.05 s from now at the soonest, at full
  level. Load it [ahead](#loading-and-memory): music that is not loaded yet starts
  when it is, and the old music plays on until then.
- A wish already waiting for the end of a phrase stops waiting when it is said again
  with `over`. For ambience and room the same name again changes nothing.
- Anything already fading out from an earlier change goes in this time too, when
  that is sooner. Music that has faded by itself for more than 1.35 s is left alone,
  since it is 26 dB down by then.
- Music asked for without `over` does not undo a change with `over` that is still
  going on. It starts, and changes where its phrase ends.
- A room you leave still rings out with what it was given, also with `0`.

Without `over`, a change takes its usual time.

### Layers

Layers are parts of a piece that come and go with the dials:

```json
{
  "dials": { "danger": 0, "night": 0 },
  "music": {
    "town": {
      "piece": "market-square",
      "layers": {
        "drums": { "parts": ["kit", "bass"], "when": { "danger": 0.5 } },
        "bells": { "parts": ["bells"], "when": { "night": [0.4, 1] }, "chance": 0.3 }
      }
    }
  }
}
```

<!-- fields: BankLayer -->

| Field    | What it is                                                                                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `parts`  | The parts of the piece that are in it, 32 at most. A part that no layer names is always there                                                                |
| `when`   | A mark for each dial it goes by: the least it has to read, or the least and the most, `[0.2, 0.6]`. All of them have to agree. Left out, it is wanted always |
| `chance` | From 0 to 1, how likely it is to come in at a phrase that wants it. 1 unless given                                                                           |
| `swell`  | How long it takes to come in, in seconds, from 0 to 10. 1.5 unless given                                                                                     |

Layers are chosen once a phrase, about a second before it begins, and take 1.5 s to
leave. At most two come in at one phrase: first those with no chance in them, then
whichever has been away longest.

A layer plays from the first beat of the phrase, and its first 1.5 s are under its
swell. Only in the first phrase of its music is it there at once. A note struck on
the first beat has faded before the swell is over: its loudest 50 ms were 10 to
14 dB softer on a piano, and 36 dB softer for a clock tick. So give a layer that
starts with a hit `"swell": 0`, or start it with a rest or an upbeat. Music
[played from notes](#music-from-notes) has no swell: each layer starts with its
first note.

A layer with a `chance` under 1 is a visitor. It stays for two to four phrases,
leaves by itself, and stays away for at least two.

Adding a layer over parts that are as loud makes the music only a little louder. For
another mood something has to go: a calm layer with `"when": { "danger": [0, 0.5] }`
and a layer with `"when": { "danger": 0.5 }` that replaces it. The
[skill](#bake-and-rehearse) has such a piece. Its danger is 7 dB louder than its
calm, where laying two parts over two others gave 3 dB. A layer has no level of its
own: its parts have theirs in the [piece](./pieces.md).

`main` is the name for everything outside the layers, so no layer can be called
that.

### Phrases

A phrase is a stretch of music played whole. A bake writes one for each section of
the piece, and you can write them too. This is one file of `make_music`, of a piece
titled "Evening", as the whole of the music. A piece with `"loop": true` is exactly
as long as its bars, with its ringing end laid over its start, so it loops as one
phrase:

```json
{
  "music": {
    "evening": {
      "phrases": [
        {
          "section": "all",
          "seconds": 29.0909,
          "files": {
            "main": {
              "url": "evening/evening@1.wav",
              "start": 0,
              "frames": 1396364,
              "sampleRate": 48000
            }
          }
        }
      ]
    }
  }
}
```

<!-- fields: BankPhrase -->

| Field     | What it is                                                                                                                   |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `section` | Needed. What the stretch is called. `state()` tells it while it plays                                                        |
| `seconds` | Needed, 0.1 to 3,600. From its beginning to the next one's. What still sounds then rings on over it, so a file may be longer |
| `files`   | `main` is always there, and each layer is under its own name. All of them begin together, on one frame                       |
| `notes`   | For live music, under the name of each part: a list of its [notes](#music-from-notes), 10,000 at most                        |

You need `files` or `notes`. A phrase whose files have not loaded is skipped.

After the last phrase comes the first, also for a piece with no `"loop"` or with
`"loop": false`, and the answers of a bake and a rehearsal say so then. For a piece
that is to end on a ringing chord, end it with an empty section as long as the
chord rings, and have the game ask for no music there. As a [sting](#stings) a
piece plays once. Where the closed hat of a kit cuts the open one
([its drums](./pieces.md#the-drums-of-a-kit)), one at the start of a piece cuts the
open one at its end.

### Music from notes

With `"live": true` nothing is fetched but instruments, and a dial can turn an
instrument's control in the middle of a phrase. Each part says what plays it:

<!-- example: examples/headless/live-music.ts -->

```ts
// Music that a game plays from notes while it runs, and not from files, so that
// a dial can turn a control of an instrument in the middle of a phrase.

import { NODE_DEVICES } from '@kieranklaassen/kkfonie-studio'
import { describeStockWasmDevice } from '@kieranklaassen/kkfonie-studio/dsp'
import { createGameAudio } from '@kieranklaassen/kkfonie-studio/game'

/** The notes of a phrase of four seconds: a low A twice a second, and three keys over it. */
const notes = {
  pulse: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((at) => {
    return { at, seconds: 0.4, note: 33, velocity: at % 1 === 0 ? 0.9 : 0.6 }
  }),
  keys: [
    { at: 0, seconds: 1.8, note: 60, velocity: 0.5 },
    { at: 1, seconds: 1.8, note: 64, velocity: 0.4 },
    { at: 2, seconds: 1.9, note: 67, velocity: 0.5 },
  ],
}

const bank = {
  dials: { danger: 0 },
  rooms: { cave: { space: 'cave' } },
  music: {
    watch: {
      live: true,
      layers: { calm: { parts: ['keys'], when: { danger: [0, 0.5] } } },
      parts: {
        pulse: {
          patch: { instrument: { deviceId: 'ladder-bass' }, effects: [{ deviceId: 'tape' }] },
          level: -6,
          turns: [{ dial: 'danger', param: 'cutoff', from: 200, to: 3000 }],
        },
        keys: { patch: { instrument: { deviceId: 'felt-piano' } }, pan: 0.2, room: -6 },
      },
      phrases: [{ section: 'A', seconds: 4, notes }],
    },
  },
}

const audio = createGameAudio({
  bank,
  device: (id) => describeStockWasmDevice(id) ?? NODE_DEVICES.find((each) => each.id === id),
})
audio.room('cave')
audio.music('watch')

addEventListener('pointerdown', () => audio.wake())
addEventListener('pointermove', ({ clientX }) => audio.dial('danger', clientX / innerWidth))
await audio.prepare()
```

<!-- fields: BankPart -->

| Field of a part | What it is                                                                                                                                                                                                           | Unless given          |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `patch`         | Needed, but beside a `piece`: there a bake takes it from the piece. A [patch](./factory.md#a-patch): its `instrument`, and `effects` after it, 32 at most. `id`, `name`, `category` and `description` are for people | -                     |
| `level`         | -60 to 24 dB                                                                                                                                                                                                         | 0                     |
| `pan`           | -1 to 1                                                                                                                                                                                                              | 0                     |
| `room`          | How much of it goes into the room, -60 to 24 dB                                                                                                                                                                      | None does             |
| `layer`         | The layer it is in. It counts before the `parts` of a layer                                                                                                                                                          | The one that names it |
| `turns`         | What the dials turn on it, 32 at most                                                                                                                                                                                | None                  |

A device in a patch has `deviceId`, and `preset`, `params` and `bypass` where
wanted. A note maker (`maker`) in the patch is read and ignored: the notes go
straight to the instrument. A patch with a `tuning` plays in it, on C
([the tunings](./tuning.md)). A bake writes the notes of a tuned piece at their
pitches already, such as 63.86, and its patches have no tuning.

<!-- fields: BankTurn -->

| Field of a turn | What it is                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `dial`          | Needed. The dial that turns it                                                                                           |
| `param`         | Needed. The control, by its name on the device                                                                           |
| `device`        | Which of the part's devices: 0 its instrument, 1 its first effect. 0 unless given                                        |
| `from`, `to`    | Needed. What the control reads with the dial at 0 and at 1. It moves as the control does, so a frequency goes by octaves |

<!-- fields: BankNote -->

| Field of a note | What it is                                                          |
| --------------- | ------------------------------------------------------------------- |
| `at`            | Needed. When it begins, in seconds from where the phrase begins     |
| `seconds`       | Needed. How long it is held                                         |
| `note`          | Needed. A MIDI note, 0 to 127: 60 is middle C. It need not be whole |
| `velocity`      | Needed. How hard it is played, 0 to 1                               |

A control moves every 20 ms, and a note is sent within 5 ms of its time. A note more
than 0.15 s late, because the page stalled, is skipped. A layer that leaves is not
faded: its notes stop, and the last ones ring out.

The engine has no instruments of its own. The game hands in what finds them, as the
example does. That brings a page to 1,390 KB minified, 398 KB gzipped, whether it
takes one device out of `/dsp` or all of them. Each device fetches its WebAssembly
when it first plays.

A part whose device cannot be had is left out and reported. When none is left, the
music is silence.

A bake takes the notes from the `piece`. Under a [pedal](./pieces.md#the-sustain-pedal)
each note is as long as it rings there, one round of the piece at most. What the
game cannot do live is left out, and the answer names it: group and mix effects,
spaces, `duck`, `range`, and `moves` in a section or over the piece. Velocities stay,
so `dynamics` are heard, but a held note does not swell or fade. Each part is as loud
as its role and `level` make it in the piece.

### A player of your own

`"player": "radio"` has the music played by something the game hands in under that
name: `createGameAudio({ bank, players: { radio } })`. It is a function that gets
`engine` (`engine.context` is the audio context), `out` (where its sound goes),
`room` (what goes there is heard in the room), `name`, `music` and `seed`, and
returns a player or a promise of one:

<!-- fields: MusicPlayer -->

| Method                               | What it does                                                                                                                               |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `begin(at)`                          | Begins at `at`, in the time of the context. Called once                                                                                    |
| `schedule(until, { dials, layers })` | Puts all that sounds before `until` on the timeline. Called often, about a second ahead, and after `end` too, for what is left before that |
| `phraseEnd(time)`                    | Where the phrase that sounds at `time` ends, or `null`. Then it can change after 22 s only                                                 |
| `end(at)`                            | Nothing begins at `at` or later. What sounds then rings out                                                                                |
| `dispose()`                          | It is over                                                                                                                                 |

A player that throws is taken out, and the rest goes on. A
[rehearsal](#bake-and-rehearse) does not have the game's code, so this music is
missing there, and the report says why.

## Stings

A sting is a short piece over the music, such as a find or a win:
`audio.sting('found')`. The music steps back under it and goes on where it would
have been.

<!-- fields: BankSting -->

| Field                          | What it is                                               |
| ------------------------------ | -------------------------------------------------------- |
| `sound`, `variations`, `files` | As for a sound                                           |
| `piece`                        | A piece in place of a sound, as in [music](#music)       |
| `level`                        | -60 to 24 dB, 0 unless given                             |
| `under`                        | How far the music steps back, 0 to 60 dB, 9 unless given |

It starts 0.05 s after the next engine turn, which comes ten times a second. It does
not wait for a beat, so a sting with a pulse of its own will not sit on the music's.
Short stings with no pulse work best. As a sting a piece plays once, so a hand that
[performs](./performing.md) it slows down for its end. In the music it does not.

With a `sound` in place of a piece, the music still steps back by `under` dB, which
it does for none of the `sounds`.

The music comes back with a time constant of 0.6 s. Two stings at once are both
heard, and the music stays back for the longer one, until it is 60 dB under its
peak. Under a [pedal](./pieces.md#the-sustain-pedal) that can be long: a piano chord
in a three-second bar lasted 3.1 s, and 8.8 s with `"pedal": "chords"`. The answer of
a bake tells you then.

## Ambience

One ambience is on at a time: `audio.ambience('outside')`, or `null` for none. The
change takes four seconds, or [a time you give](#at-once-or-in-a-time-of-its-own).

<!-- fields: BankAmbience -->

| Field          | What it is                                                         | At most |
| -------------- | ------------------------------------------------------------------ | ------- |
| `beds`         | Sounds that go round under everything, by name                     | 16      |
| `now_and_then` | Sounds that come by themselves, by the names they have in `sounds` | 64      |

<!-- fields: BankBed -->

| Field of a bed                 | What it is                                                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `sound`, `variations`, `files` | As for a sound. Only the first variation is heard. It goes round, so its recipe has to have `"loop": true`      |
| `level`                        | -60 to 24 dB, 0 unless given                                                                                    |
| `dial`                         | The dial that turns it up: nothing at 0, all of it at 1. Its square is what is heard, so half way is 12 dB down |

<!-- fields: BankMoment -->

| Field of a moment | What it is                                                                           |
| ----------------- | ------------------------------------------------------------------------------------ |
| `every`           | Needed. The least and the most time from one to the next, 0.1 to 3,600 s: `[25, 70]` |
| `when`            | When it comes at all, by dials, written as for a layer                               |
| `level`           | dB on top of what the sound has, 0 unless given                                      |

Each moment draws its own waits, and its clock runs only while it is wanted: an owl
that waits for night has not used up its wait during the day, and a moment of a
place you left picks up its wait when the place is on again. The first wait is
anywhere from nothing to the most, so a place does not start with silence. A moment
that is `placed` comes from a new side each time, one metre away, so its `level`
sets how far it sounds.

## Rooms

`audio.room('cellar')` puts the listener in a room, and `null` in none.

<!-- fields: BankRoom -->

| Field    | What it is                                                               |
| -------- | ------------------------------------------------------------------------ |
| `space`  | A place by its name, or its measures. Without it the room is dry         |
| `wet`    | How much of it is heard, -60 to 24 dB, 0 unless given                    |
| `muffle` | From 0 to 1, how much its walls keep out of the ambience. 0 unless given |

The room is heard on sounds that are `placed`, placed moments of the ambience, a
line said from a place, and live-music parts with a `room`. Music from files,
stings and beds are not in the room.

A change of room takes four seconds, or [a time you give](#at-once-or-in-a-time-of-its-own),
and the old room rings out. Turning back in the door is instant. Coming from no
room, the new one rings at once and its walls close in over four seconds. Only a
room named before the first press, or within 0.2 s of it, has its walls from the
start.

A `muffle` of 0.5 takes 6 dB off the ambience with a low-pass at 900 Hz, and 1
takes 21 dB with the low-pass at 300 Hz.

The places, each with the seconds it takes to fall by 60 dB: `box` 0.12, `car` 0.15,
`closet` 0.2, `small room` 0.35, `living room` 0.5, `workshop` 0.8, `tiled room`
1.1, `wooden barn` 1.1, `forest` 1.2, `corridor` 1.3, `outdoors` 1.4, `garage` 1.5,
`street` 1.6, `stone cellar` 1.8, `hall` 2.2, `sewer` 2.6, `tunnel` 3.2, `canyon` 4,
`church` 4.5, `cave` 4.5 and `cathedral` 7.5. Sound effects use the same ones
([places](./sound-recipes.md#places)), and `SPACES` has all their measures. A sound
with a place in its own recipe is heard in both.

A place of your own is written with these:

<!-- fields: SpaceOptions -->

| Measure                 | Range              | Unless given | What it is                                                                                           |
| ----------------------- | ------------------ | ------------ | ---------------------------------------------------------------------------------------------------- |
| `decaySec`              | 0.1 to 30          | 5            | How long it takes to fall by 60 dB                                                                   |
| `predelaySec`           | 0 to 0.5           | 0.02         | The silence before it                                                                                |
| `attackSec`             | 0 to 0.5           | 0.04         | How long it takes to swell                                                                           |
| `brightHz`              | 200 to 20,000      | 7,000        | Where its top end starts                                                                             |
| `darkHz`                | 100 to 20,000      | 900          | Where its top end has fallen to at the end. Over `brightHz` it is taken as that, and nothing says so |
| `lowCutHz`              | 0 to 1,000         | 160          | Below this it is thinned out                                                                         |
| `levelDb`               | -24 to 12          | 0            | How loud it comes back                                                                               |
| `grain`                 | 0 to 1             | 0            | From smooth to separate echoes                                                                       |
| `driveDb`               | 0 to 36            | 0            | How hard what goes in is pushed into saturation                                                      |
| `driftCents`, `driftHz` | 0 to 50, 0.05 to 8 | 0, 0.5       | How far its tail wanders in pitch, and how fast                                                      |
| `seed`                  | 0 to 4294967295    | 24301        | Another seed is another room of the same measures                                                    |

## Dials

A dial is a number from 0 to 1 that stands for something in the game: danger,
night, how hard it rains. `audio.dial('storm', 0.8)` turns it. Layers, beds, moments
and live-music controls follow it.

Set it in steps and it glides there, two thirds of the way in a second. What is in
leaves only once its dial is 0.05 past the mark, so a dial that trembles on a mark
changes nothing. Before the first press it jumps.

A value outside 0 to 1 is clamped. `state().dials` tells where each dial is on its
way.

## Speech

`audio.say('welcome')` queues a line. One line is heard at a time.

<!-- fields: BankLine -->

| Field   | What it is                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------- |
| `file`  | A recording, by its path from the bank's folder. It needs no `start` and no `frames`                    |
| `files` | What a bake made of it. With several, one of them is said, as with variations                           |
| `who`   | Who says it. Two lines of one speaker follow closer on each other                                       |
| `text`  | What is said, 2,000 characters at most. Only people read it                                             |
| `level` | -60 to 40 dB. A bake measures it. Left out, the engine measures the recording and brings it to -19 LUFS |

You need `file` or `files`.

- Between two lines there is a pause: 0.35 s for one speaker, 0.6 s between two.
  At most six wait. A line waits 30 s for its turn and 2.5 s for its file, then is
  dropped. A line that is playing or waiting is not queued twice.
- `urgent: true` goes ahead of everything waiting except other urgent lines. It
  lets a line finish that ends within 2.5 s or is urgent itself, and cuts any other.
- Silence at both ends of a recording is skipped: it starts 60 ms before the first
  word and ends 150 ms after the last.
- The music steps back by 9 dB and the ambience by 6 dB for the whole line, pauses
  included, and they start coming back about 0.8 s after it. Effects do not step
  back.
- With `x`, `distance` or `behind` the line is heard from there, never more than
  6 dB softer. Without them it is a narrator's.
- `audio.hush()` ends the line in 0.4 s and clears the queue.

## The mix

There are four groups: `music` (stings included), `ambience`, `effects` and `voice`.

`mix` in the bank sets their levels. `audio.volume('music', 0.5)` is for the
player's settings, for a group or for `'all'`, from 0 to 1. It is heard as its
square: 0.5 is 12 dB down. A volume set before the first press holds from the start.

Music turned down in the mix makes room for a voice. In a bank with no lines, a bake
and a rehearsal report it as [something to fix](#bake-and-rehearse) when the music is
6 dB or more under the rest.

<!-- fields: BankMix -->

| Field                                   | What it is                                                                   |
| --------------------------------------- | ---------------------------------------------------------------------------- |
| `music`, `ambience`, `effects`, `voice` | The level of that group, -60 to 24 dB, 0 unless given                        |
| `ceiling`                               | The true peak over which nothing comes out, -6 to -0.5 dBTP, -1 unless given |

A limiter at the end keeps the whole under the `ceiling`, and a limiter of its own
keeps the voice under -4 dBTP, so a shout does not duck the music. Under a `ceiling`
lower than that it does. Whatever goes over the ceiling is held down with everything
else playing then, so with a lower ceiling turn the groups down too.

## `createGameAudio`

<!-- fields: GameAudioOptions -->

| Option        | What it is                                                                                                                                                                                                                                                                                         | Unless given            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `bank`        | Needed. The bank, as it came out of JSON                                                                                                                                                                                                                                                           | -                       |
| `base`        | The address of the folder its files are in, with a slash at the end                                                                                                                                                                                                                                | The page's own          |
| `load`        | Fetches a file: gets an address, answers with a promise of an `ArrayBuffer`                                                                                                                                                                                                                        | `fetch`                 |
| `render`      | Makes a sound that has no files: gets the thing out of the bank and the number of the variation, and answers with a promise of `{ channels, sampleRate }`                                                                                                                                          | Such a sound is missing |
| `device`      | Finds an instrument or an effect by its id, for [music from notes](#music-from-notes)                                                                                                                                                                                                              | There are none          |
| `players`     | Players of the game's own, by name                                                                                                                                                                                                                                                                 | None                    |
| `seed`        | What all chance is drawn from                                                                                                                                                                                                                                                                      | 1                       |
| `budgetBytes` | How much decoded sound is kept. What plays is kept beside it, however much that is ([more](#loading-and-memory))                                                                                                                                                                                   | 96 MB                   |
| `onEvent`     | Is told of each thing as it happens                                                                                                                                                                                                                                                                | -                       |
| `meters`      | Makes what measures the mix: gets the audio context, and answers with a node for any of `music`, `ambience`, `effects`, `voice`, `rooms` and `mix`, which hears that group as it is heard. `rooms` is what the rooms give back of all four, and `mix` is all of it as it comes to the last ceiling | Nothing measures        |
| `context`     | Makes the audio context. It is called again when one will not start, and closed at the end                                                                                                                                                                                                         | `new AudioContext()`    |
| `clock`       | `now()` in seconds and `every(seconds, run)`, which answers with what stops it. Where nothing plays aloud a program hands in one that it moves itself ([an example](#without-a-page))                                                                                                              | The context's own time  |

Nothing is loaded or made before `prepare` or `wake`.

### What a game calls

No call throws, whatever goes wrong, and no call has to wait for another.

<!-- fields: GameAudio -->

| Call                                                                        | What it does                                                                                                                                                                   |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `prepare(names?)`                                                           | Loads what the first minute needs, or what is named. Settles within five seconds ([more](#loading-and-memory))                                                                 |
| `wake()`                                                                    | Lets the sound run. Call it from every press                                                                                                                                   |
| `play(name, { x, distance, behind, id, strength, level })`                  | Plays a sound once, if it may                                                                                                                                                  |
| `hold(name, id, { x, distance, behind, strength, level })`                  | Keeps a sound going for one thing. Without a place it stays where it was                                                                                                       |
| `letGo(name, id)`                                                           | Ends that                                                                                                                                                                      |
| `music(name, { over })`, `ambience(name, { over })`, `room(name, { over })` | What is wished for from now on, or `null` for none, and in how many seconds where that is said ([more](#at-once-or-in-a-time-of-its-own)). The same wish again changes nothing |
| `sting(name)`                                                               | Lays a short piece over the music                                                                                                                                              |
| `dial(name, value)`                                                         | Turns a dial                                                                                                                                                                   |
| `say(line, { urgent, x, distance, behind })`, `hush()`                      | Has a line said, and ends all speech                                                                                                                                           |
| `volume(group, value)`                                                      | Sets a volume from 0 to 1                                                                                                                                                      |
| `mute(on)`                                                                  | Shuts the sound, which goes on unheard, or lets it out                                                                                                                         |
| `pause()`, `resume()`                                                       | Everything stands still where it is, and goes on from there                                                                                                                    |
| `reset()`                                                                   | Lets go what is held and forgets gaps, waits and lines: for a game that begins again. Music, ambience and room stay                                                            |
| `state()`                                                                   | How it all stands                                                                                                                                                              |
| `dispose()`                                                                 | Fades what sounds and gives everything back. Every call after it does nothing                                                                                                  |

### Before the first press, and out of sight

`wake()` from the first press lets the sound out within 0.35 s. The music, ambience
and room the game wished for before that start then. A `play`, `sting` or `say`
before that is dropped, and one in the waking press itself is usually too early as
well.

After `pause()` nothing is heard, no time passes, and one-off sounds are dropped. A
page that is hidden pauses by itself and resumes when it is seen. After
`mute(true)` time goes on, and one-off sounds are dropped as well.

A browser can stop a page's audio and never restart it. A context that does not run
within 1.5 s of being asked tries again on the next press, and is then made anew,
with the music, ambience, room, dials and volumes as they were.

### What it tells

`state()` answers with:

<!-- fields: GameAudioState -->

| Field               | What it is                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `running`           | `waiting` (for a press), `running`, `paused`, `unavailable` (there is no audio here) or `over`                                                         |
| `music`             | `playing`, `wished`, `section`, `layers` and `sting`                                                                                                   |
| `ambience`, `room`  | What is wished for                                                                                                                                     |
| `dials`             | Where each of them is on its way                                                                                                                       |
| `saying`, `waiting` | The line that is heard, and those that wait                                                                                                            |
| `played`            | How many of each sound, sting and line were heard                                                                                                      |
| `dropped`           | How many were not, by name and reason: `gap`, `voices`, `priority`, `silent` (nothing is heard just now), `missing` or `late` (a line waited too long) |
| `missing`           | What could not be had, each as a sentence. What was wrong in the bank comes first                                                                      |
| `bytes`             | Decoded sound that is held                                                                                                                             |

A name the bank does not have is silence, and stands in `missing`:
`The bank has no sound called "stpe".`

`onEvent` gets `{ at, what, name, why }` for each thing: `played`, `dropped`
(with `why`), `held`, `let go`, `music`, `music over`, `layer in`, `layer out`,
`sting`, `ambience`, `room`, `line` and `line over`. `music over` is when a piece
starts to fade. Its layers go with it and are not reported. It is told once, and not
again when the piece is let go sooner than that. `at` is when it is heard, which can
be a second from now. The handler may call the engine straight away.

### Loading and memory

A minute of decoded stereo is 23 MB, so a game cannot keep everything decoded. Up to
`budgetBytes` is kept, and what was used longest ago goes first. It is fetched again
the next time it is asked for.

What is playing, the beds that are on, and the music that plays or is wished for
are never dropped. With long music that alone can be more than `budgetBytes`, and a
quarter is still kept for the rest. Lines take a quarter at most, apart from those
waiting or playing.

A sound that is not loaded when it is asked for is dropped as `missing`, and loaded
for next time. So load ahead:

- `prepare()` loads the music and ambience that are wished for, or else the first of
  each in the bank, makes the rooms, and loads sounds and stings in bank order up to
  a quarter of `budgetBytes`.
- `prepare({ sounds, stings, music, lines, ambience, rooms })` loads what these
  lists name, and makes the rooms. Call it again before each level.

Even a room made ahead stalls the page for a moment when you step into it, since the
browser does its own part then. For `cathedral`, the longest, that was about a third
of the stall without preparing, in Chromium 158.

A piece starts as soon as its first phrase is loaded, and the rest loads four files
at a time. A line waits 2.5 s for its file.

A file that cannot be had is reported once, and tried again after 30 s at the
earliest.

### Before there are files

While you write a bank you can hear it without a bake. `render` makes each sound in
the page from its recipe:

<!-- example: examples/headless/unbaked-bank.ts -->

```ts
// A bank heard in a page before anything of it was baked: the page makes each
// sound out of its recipe. This is for whoever is still writing the bank. A game
// that ships has files, which are there sooner and leave the page alone.

import { createGameAudio, type SoundSource } from '@kieranklaassen/kkfonie-studio/game'
import { issueLine, readRecipe, renderSound } from '@kieranklaassen/kkfonie-studio/headless'

const bank = {
  sounds: {
    step: { sound: 'footstep-gravel', variations: 4, gap: 0.2 },
    knock: { sound: { from: 'door-knock', space: 'stone cellar' } },
  },
  ambience: { night: { beds: { crickets: { sound: 'crickets', level: -12 } } } },
}

const audio = createGameAudio({
  bank,
  async render({ sound }: SoundSource, variation) {
    const { value, issues } = readRecipe(typeof sound === 'string' ? { from: sound } : sound)
    if (!value) throw new Error(issues.map(issueLine).join(', '))
    return renderSound(value, { variation })
  },
})

addEventListener('pointerdown', () => audio.wake())
addEventListener('keydown', ({ key }) => audio.play(key === 'k' ? 'knock' : 'step'))
audio.ambience('night')
await audio.prepare()
```

It serves sounds, stings with a `sound`, and beds. Music that was not baked is
silence:
`The music "evening" cannot be played: it has no phrases to play, so it was not baked yet.`

It adds 3.2 MB of code to the page.

### Without a page

A test can ask in Node what a game plays and drops. Hand in what a page has by
itself: a context, a clock, and what makes the sounds.

<!-- example: examples/headless/game-in-a-test.ts -->

```ts
// What a game plays and what it drops, asked with no page, as a test asks it.
// Nothing sounds: the context is a stand-in, and the time is moved by hand.

import { createGameAudio } from '@kieranklaassen/kkfonie-studio/game'
import { asAudioContext, createMockOfflineContext } from '@kieranklaassen/kkfonie-studio/testing'

const bank = { sounds: { step: { sound: 'footstep-snow', gap: 0.2 } } }
const context = asAudioContext(createMockOfflineContext({ sampleRate: 48_000, length: 480_000 }))
const second = { channels: [new Float32Array(48_000)], sampleRate: 48_000 }

let now = 0
const turns = new Set<() => void>()

const audio = createGameAudio({
  bank,
  context: () => context,
  render: () => Promise.resolve(second),
  clock: {
    now: () => now,
    every(_, turn) {
      turns.add(turn)
      return () => turns.delete(turn)
    },
  },
})
await audio.prepare()
audio.wake()

for (const at of [0, 0.1, 0.2]) {
  now = at
  for (const turn of turns) turn()
  audio.play('step')
}
// A name that the bank does not have.
audio.play('stpe')

const { played, dropped, missing } = audio.state()
console.log({ played, dropped, missing })
```

`node game-in-a-test.ts` prints this ([what it runs in](./headless.md#the-same-from-code)):

```
{
  played: { step: 2 },
  dropped: { step: { gap: 1 }, stpe: { missing: 1 } },
  missing: [
    'The mix does without audio worklets: AudioWorkletNode is not defined. Plainer nodes turn the music down under a voice and hold the loud moments, less exactly, and no change to the bank brings them back.',
    'The bank has no sound called "stpe".'
  ]
}
```

Use the stand-in for an offline context. The one for a live context,
`createMockContext`, lacks what the game listens for: `prepare` gives up on it, so
every sound is `missing` the first time it is asked for, and in the loop above all
three times.

To hear it as well, import `@kieranklaassen/kkfonie-studio/node`, use a
`HeadlessContext` of `@kieranklaassen/kkfonie-studio/headless` as the context, move
the clock in a `suspend` of it every tenth of a second, and render real sounds.
`startRendering` then gives what the game would play.

### A page without worklets

Browsers allow audio worklets only on pages served over https or from the same
machine. Elsewhere, plain nodes duck the music under a voice and limit the peaks,
less exactly, and `missing` says so. Live-music instruments that run in a worklet
are not available there.

## Bake and rehearse

Two tools work on a bank: `bake_game_audio` makes it into the files a game ships,
and `rehearse_game_audio` plays it with a script before there is a game. The skill
[make-game-audio](https://github.com/kieranklaassen/kkfonie-studio/tree/main/skills/make-game-audio)
says how an agent uses them and what makes game music work.

### Bake

`bake_game_audio` makes everything in a bank into one folder:

```sh
kkfonie-studio bake-game-audio bank=mountain-hut.json --out public
```

````
mountain-hut is baked: 10 things were made.
folder: /home/you/my-game/public/game_audio/mountain-hut
bank: /home/you/my-game/public/game_audio/mountain-hut/bank.json
made: sounds.step, sounds.plank, sounds.door, sounds.bell, sounds.fire, sounds.owl, music.evening, stings.found, ambience.outside.beds.wind and ambience.outside.beds.storm

A player fetches 8.5 MB in 33 files: 4.3 MB of music, 3.7 MB of sounds, 429 KB of beds and 48 KB of stings. The largest: music.evening (4.3 MB), sounds.owl (1.3 MB) and sounds.step (740 KB).
Once it is decoded that is 95.1 MB. The largest: music.evening (74.4 MB), sounds.fire (4.4 MB) and ambience.outside.beds.wind (4.4 MB).

dials: "storm" turns ambience.outside.beds.storm and ambience.outside.now_and_then.owl. "danger" turns music.evening.layers.drums.

The game plays it with createGameAudio({ bank, base }) of @kieranklaassen/kkfonie-studio/game, as in the code below, which lies there as how-to-play.md too. What else it can say, what is loaded when, and a page to try the folder are in music_guide under "game-code".

For the person, with the folder: pass this on as it stands. The names in it are those of this bank.
How long the music plays before nothing new comes: "evening" 72.7 s.
How long until the music follows a dial that is turned from one end to the other: "evening" up to 16.4 s, since a layer comes and goes where a section ends.
```sh
npm install --allow-git=root github:kieranklaassen/kkfonie-studio
```
```js
import { createGameAudio } from '@kieranklaassen/kkfonie-studio/game'

const base = '/game_audio/mountain-hut/'
const bank = await (await fetch(`${base}bank.json`)).json()
const audio = createGameAudio({ bank, base })
// A browser lets nothing sound before a press.
for (const press of ['pointerdown', 'keydown']) addEventListener(press, () => audio.wake())

// How things are. Say it as often as you like, with null for none, and a dial from 0 to 1.
audio.music('evening')
audio.ambience('outside')
audio.room('open') // or 'hut', 'cellar'
audio.dial('storm', 0.3) // or 'danger'
await audio.prepare()

// What goes on. Say it with every picture: 1.6 seconds after the last word of it, it ends.
audio.hold('fire', 'fire')

// What happens once.
audio.play('step') // or 'plank', 'door', 'bell', 'owl'
audio.sting('found')
```
````

| Input of `bake_game_audio` | What it is                                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `bank`                     | A whole bank. Its `title` names the folder                                                                                     |
| `from`                     | In place of it, the name of a rehearsal (`mountain-hut@2`), or of a bake that goes on                                          |
| `format`                   | `opus` unless given, `mp3` or `wav`: of music, stings, lines, beds and effects over five seconds. Short effects are always WAV |
| `folder`                   | The folder that the files of the lines are in                                                                                  |
| `check`                    | `true` says what is wrong, what a bake would make and what stands there already. Nothing is made and nothing is written        |
| `tidy`                     | `true` takes away the files of earlier bakes that this bank does not name, once it is baked                                    |
| `stop`                     | `true` ends the bake in `from`                                                                                                 |

- **The folder** holds `bank.json`, which the game reads, `bake.json`, which the
  next bake reads, `how-to-play.md`, the code from the answer, and the folders
  `sounds`, `ambience`, `stings`, `lines` and `music`. `how-to-play.md` is
  rewritten when the bank's names change, unless you wrote or changed it yourself.
  Each title always bakes into the same folder, and only that title. A remade file
  keeps its name, so a browser that cached the old one plays it with the new bank:
  give each version of a game its own address in `base`. The folder holds no names
  or paths of your own recordings, so all of it can ship.
- **A second bake makes only what changed.** A level, a dial or a room costs
  nothing. After an update of kkfonie-studio it remakes everything once. A bake
  overwrites only files it made, which it knows by name: a file of a bake's name
  that you edited is overwritten when its sound is remade. A file with a name of
  your own stays.
- **Files that are no longer used** stay, and are listed. With `"tidy": true` they
  are deleted once the bank is baked, and the answer says how many and how big. Only
  files `bake.json` lists as baked go, only from this title's folder. `bank.json`,
  `bake.json` and `how-to-play.md` never go, and a link stays and is listed. A bake
  that did not finish deletes nothing.
- **By the name of a rehearsal** with no version, the newest is baked, and the
  answer says which. While a newer one is being made, wait for it, or name the
  version before it.
- **A piece** becomes a phrase per section, 256 at most, with a file per layer.
  Some things in a piece cannot be split into phrases and layers exactly: shared
  compressors and limiters, the final limiter, instruments that start each phrase at
  rest, moves over the piece, ring-out and pedals. The answer names the places where
  that changes the sound most.
  [What a bake does to a piece](./game-audio-bake.md#what-a-bake-does-to-a-piece)
  has the details.
- **ffmpeg** writes Opus (in WebM) and MP3. Without it everything is WAV, about nine
  times bigger.
- What is worth a look and what is to be put right follow in the answer. To be put right
  comes first, numbered, each with the change to the bank that fixes it: holes in the
  music, notes that clash, a danger too close in level to the calm music, music that
  repeats too soon, a mix that makes room for a voice nobody uses, and notes copied
  from the guide. For the person who gets the folder the answer also says how long the
  music plays before it repeats and how long it takes to follow a dial.
  [What the answer asks you to fix](./game-audio-bake.md#what-the-answer-asks-you-to-fix)
  has each rule.
- **With mistakes** in the bank nothing is written, and all of them are told at once.
- `variations` left out come from the recipe, and a live-music part beside a `piece`
  needs no `patch`: the bake takes it from the piece.

### Rehearse

`rehearse_game_audio` plays a bank with a script of what the game does, and answers
with a WAV file, a picture and a report. The report says when the music changed and
why, which layers came and went, how soon the music repeats, how loud each group
was, how many of each sound played or were dropped and why, how far the rest was
under each line, which peaks the final limiter held down, the three loudest moments
and who made them, how long each loop lasts, and what is missing. Things to put right
in the music are numbered after the sound problems, as in a bake.
[Reading a rehearsal's report](./game-audio-bake.md#reading-a-rehearsals-report) says
how each figure is taken.

A rehearsal loads everything its script asks for before it starts. In a page, a sound
or sting that `prepare()` did not load is dropped as `missing` the first time, so name
what a level needs in [`prepare({ ... })`](#loading-and-memory).

Its report has the [codes](./headless.md#the-report) any sound can have, except
those about how it ends, since a rehearsal stops when its time is up. Seven more
belong to a rehearsal. The last is a remark, and the others are problems:

| Code           | What it says                                                                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| `missing`      | Something that the script asks for could not be had, such as a line whose file is not there                |
| `never_heard`  | Something that it asks for was dropped every time, since too much else was heard or it had waited too long |
| `covered_line` | What plays under a spoken line is too near to it                                                           |
| `held_down`    | So much is loud at once that the end holds the peaks down by more than 6 dB, and all else with them        |
| `cut_music`    | Music was left in the middle of a phrase, since none of its phrases ended in time                          |
| `gap_in_music` | Music all but stops: the layers that a dial has in have no notes in some of its sections, or none is in    |
| `as_made`      | Something came out otherwise than the bank or the script has it, such as a bed that does not go round      |

A section counts as a hole when it is 7 dB further under the loudest section with the
same layers than it is on its own ([more on holes](./game-audio-bake.md#holes-in-the-music)).
When a rehearsal ends before requested music has started, or before a layer a dial let
go has left, an `as_made` remark says how many `seconds` it takes to hear it.

The smallest rehearsal:

<!-- example: examples/scripts/steps.json -->

```json
{
  "bank": {
    "title": "Mountain hut",
    "sounds": { "step": { "sound": "footstep-snow", "placed": true } }
  },
  "script": [{ "at": 0, "play": "step", "every": 0.4, "until": 6, "x": [-1, 1], "distance": 3 }]
}
```

With that in `steps.json`:

```sh
kkfonie-studio rehearse-game-audio steps.json
```

```
mountain-hut@1 is made.
1 thing was made for it.
file: /home/you/my-game/live-mix/mountain-hut/mountain-hut@1.wav
picture: /home/you/my-game/live-mix/mountain-hut/mountain-hut@1.png
script: 1 cue. To change it, send all of it in "script" beside "from".

filled in or mended:
- seconds: is missing, so it is 11, a little after the last cue

Mountain hut: no problem found. 11.0 s, 2 channels, 48 kHz
```

The sound figures come after that, and then what happened:

```
sound | played | dropped
step | 15 | -
```

This script uses everything in the hut's bank: the player walks through the snow,
goes in to the fire and down into the cellar. Save it as `evening-walk.json`:

<!-- example: examples/scripts/mountain-hut.json -->

```json
[
  { "at": 0, "room": "open", "ambience": "outside", "music": "evening" },
  { "at": 1, "play": "step", "every": 0.5, "until": 14, "x": [-0.8, 0.4], "distance": [6, 1] },
  { "at": 4, "play": "owl", "x": 0.7, "distance": 20 },
  { "at": 10, "dial": { "danger": 1, "storm": 0.9 } },
  { "at": 15, "play": "door", "x": 0.4, "distance": 1 },
  { "at": 16, "room": "hut", "hold": "fire", "until": 30, "x": -0.4, "distance": 3 },
  { "at": 17, "play": "plank", "every": 0.5, "until": 20, "x": [0.4, 0], "distance": 1 },
  { "at": 21, "sting": "found" },
  { "at": 25, "music": null },
  { "at": 27, "play": "bell" },
  { "at": 31, "room": "cellar" },
  { "at": 32, "play": "plank", "every": 0.6, "until": 35, "distance": 1 },
  { "at": 36, "ambience": null }
]
```

```sh
kkfonie-studio rehearse-game-audio bank=mountain-hut.json script=evening-walk.json
```

Among other things, the report on its 41 s says:

```
each group while it is heard, in LUFS: music -20.5, ambience -33.0, effects -22.4, voice silent, rooms -32.6
loudest, each time over 400 ms: -13.4 LUFS at 18.3 s (music: drums of evening and evening), -13.7 LUFS at 15.2 s (effects: door; music: drums of evening and evening), -14.7 LUFS at 25.6 s (music: drums of evening and evening)
held down at the end, since no peak comes out over -1 dBTP: 2.4 dB at 17 s (effects: plank and fire at 2.9 of its 12 s), 0.7 dB at 19.5 s (effects: plank and fire at 5.4 of its 12 s), 0.2 dB at 13.7 s (effects: step). In all there were such peaks for 0.7 s

music | asked at | the one before ended | began | why then
evening | 0 | - | 0.1 | nothing else played
none | 25 | 29.2 | - | what played went on to the end of its phrase
layers: drums of evening from 14.7 to 29.2 (swells in over 1.5 s)
never came in: music.evening.layers.bells. Who comes in is settled shortly before a phrase begins, by where the dials have got to by then: a dial takes some seconds to glide to where it is turned. No more than 2 come in at one phrase, and one with a "chance" only now and then.

music | a section lasts, in s | nothing new comes after, in s (what plays for ten minutes wants a minute or more) | layers that were in | for, in s | how loud with no line or sting over it, in LUFS (a danger wants 6 dB over the calm)
evening | 14.6 | 72.7 | none | 14.5 | -21.3
evening | 14.6 | 72.7 | drums | 14.5 | -19.8

sound | played | dropped
step | 26 | -
plank | 11 | -
door | 1 | -
bell | 1 | -
fire | 1 | -
owl | 1, at 4 | -
found (sting) | 1 | -

goes round | from | to | a round lasts, in s | the first whole one begins at
wind of outside | 0.1 | 36 | 12 | 0.1
storm of outside | 0.1 | 36 | 12 | 0.1
fire | 16 | 30 | 12 | 26.1
```

`danger` was turned to 1 at 10 s, and the drums came in with the next phrase, at
14.7 s. They made the music 1.5 dB louder ([why so little](#layers)). The bells have
a `chance` of 0.5, and they were not drawn in either phrase.

| Input of `rehearse_game_audio` | What it is                                                                                         |
| ------------------------------ | -------------------------------------------------------------------------------------------------- |
| `bank`                         | A whole bank                                                                                       |
| `script`                       | What the game does, as a list of cues                                                              |
| `seconds`                      | How long it lasts. A little longer than its last cue unless given                                  |
| `stretch`                      | Which of its seconds are heard: `[14, 18]`, or `[14]` for all after that. `[0]` is all of it again |
| `folder`                       | The folder that the files of the lines are in                                                      |
| `from`, `change`               | A rehearsal that was made, and what is different in its bank                                       |
| `check`, `picture`, `stop`     | As for [`make_music`](./headless.md#make_music-and-make_sound)                                     |

A cue says when, in `at`, and one or more things the game does then:

| Field of a cue                     | What it is                                                                                                                          |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `at`                               | Needed. The second at which it comes, 0 to 600                                                                                      |
| `music`, `ambience`, `room`        | The name of one, or `null` for none                                                                                                 |
| `over`                             | With `music`, `ambience` and `room`: in how many seconds the change comes about, 0 to 30 ([more](#at-once-or-in-a-time-of-its-own)) |
| `sting`, `say`                     | The name of a sting, or of a line                                                                                                   |
| `play`                             | The name of a sound that is not `held` in the bank                                                                                  |
| `hold`                             | The name of a sound that is `held` in the bank                                                                                      |
| `dial`, `volume`                   | Names with values from 0 to 1. The groups are `all`, `music`, `ambience`, `effects` and `voice`                                     |
| `mute`                             | `true` or `false`                                                                                                                   |
| `hush`, `pause`, `resume`, `reset` | `true`. After a `pause` nothing is heard until `resume`, and the rehearsal goes on meanwhile. In a page everything stands still     |
| `every`                            | With `play`: it comes again after this many seconds, 0.05 to 600                                                                    |
| `until`                            | With `hold`, and with `play` that has `every`: when it ends. The end of the rehearsal unless given                                  |
| `x`, `distance`, `behind`          | With `play`, `hold` and `say`: where it is. -10 to 10, 0 to 1,000 metres, and `true` behind a wall                                  |
| `strength`                         | With `play` and `hold`: how hard, 0 to 1                                                                                            |
| `level`                            | With `play` and `hold`: how much louder or softer than the bank has it, -60 to 24 dB                                                |
| `id`                               | With `play` and `hold`: which one it is, where there are several                                                                    |
| `urgent`                           | With `say`: `true` has it go first                                                                                                  |

A list of two at `x`, `distance`, `strength` or `level` is a move from the one to
the other, from `at` to `until`. It works with `hold`, and with `play` that has
`every`. Cues that hold one `id`, each starting where the last ends, draw a line with
corners. Here a motor runs up, runs, and dies away:

```json
[
  { "at": 2, "hold": "motor", "id": "lift", "until": 5, "level": [-30, 0] },
  { "at": 5, "hold": "motor", "id": "lift", "until": 9 },
  { "at": 9, "hold": "motor", "id": "lift", "until": 11, "level": [0, -40] }
]
```

For a change at a precise moment use `over`. Here a door slams on the storm, and
later the music stops dead:

```json
[
  { "at": 16, "play": "door", "room": "hut", "ambience": null, "over": 0 },
  { "at": 25, "music": null, "over": 0 }
]
```

A rehearsal lasts at most 600 s with at most 1,000 cues, which make at most 100,000
calls. Held sounds are said again ten times a second, so a `hold` still going at a
`reset` starts again after it. Without `seconds` a rehearsal ends 5 s after the last
time a cue names.

`"stretch": [31, 36]` plays just those five seconds, with music, ambience, held
sounds, dials and room where they would be by then. The file starts at 31 s, and the
report uses the script's seconds. Later changes play in the same stretch until
`"stretch": [0]` plays the whole script again ([more on stretches](./game-audio-bake.md#stretches)).

Each rehearsal is kept as a version of the bank's title, and `bake_game_audio` with
`{"from": "mountain-hut@2"}` bakes what was rehearsed. Both need the same output
folder: a rehearsal in `live-mix` is not found with `--out public`.

A `change` names what differs in the bank by its names, and `null` removes a thing.
A piece or sound written in the bank changes the way
[`make_music`](./pieces.md#changing-a-piece) and `make_sound` change theirs. When the
bank names a piece, what you send for `piece` is a change to that one, as in
`{ "music": { "evening": { "piece": { "form": "A B A" } } } }`
([more on changes](./game-audio-bake.md#changing-a-rehearsed-bank)).

### Notes that do not go together

A piece in a bank is checked by the same rules as in `make_music`, and a clash is
told as in `music.harbour: "voice" rubs with "keys"`, with the change and its place in
the bank. With `"check": true` a bake and a rehearsal tell them before anything is
made. [Which notes are checked](./game-audio-bake.md#notes-that-do-not-go-together)
says what counts as heard together.

### A second round

What was made is held for as long as the program runs. So the next rehearsal makes
only what changed, and a bake of what was just rehearsed only packs and writes. The
answers say how much that was:

```
Of its 10 things 1 was made, and 9 were there from before.
```

Two `kkfonie-studio` calls on the command line are two programs, and nothing is held
between them, so each rehearsal there remakes everything. For quick rounds keep one
program open: [`kkfonie-studio mcp`](./mcp.md), or your own that passes the same
`held` to each call ([its host](./headless.md#the-same-from-code)).

On the hut's bank a first rehearsal took 12.5 s of processor time, one with a cue
moved or a sound changed 3.6 s, and a bake after that 0.3 s. A change of a piece
remakes that piece, and a change of a sound all its variations. A `level`, a dial or
a room costs nothing. What is held takes 1 GB at most, shared with the pieces of
`make_music`, and what was used longest ago goes first. What failed or was stopped
is not held.

## What it cannot do

- It plays in a web page. There is no version for a native engine.
- Music changes where a phrase ends or in the time you give, and a sting starts when
  it is asked for. None of them waits for a beat.
- Effects do not duck under speech, and music from files is not heard in the room.
- A sound has one place and no movement of its own, and no pitch change with speed.
  Move a sound by saying `hold` again.
- Placement is a pan and a low-pass. Nothing is heard from above or behind.
- One line is said at a time, and one ambience and one room are on.
- Not tried: Safari, Firefox, a phone, a game with thousands of lines, and a page
  that runs for hours.
