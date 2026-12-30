# Sound recipes

A sound recipe is a JSON document that describes a sound effect by what happens: a
door is struck, water is poured, air is blown. The engine makes the sound from it, with
no recording needed.

This page has every field, every kind of layer and the 236 recipes that ship. How to
install the program, run it and call it from code is on [headless.md](./headless.md).

## The shortest thing that works

Three knocks at a door, heard down a corridor. Save this as `three-knocks.json`:

<!-- example: examples/sounds/three-knocks.json -->

```json
{
  "title": "Three knocks",
  "layers": {
    "knock": {
      "kind": "struck",
      "material": "wood",
      "size": 0.5,
      "hollow": 0.6,
      "repeat": { "times": 3, "every": 0.3 }
    }
  },
  "space": "corridor"
}
```

```sh
kkfonie-studio make-sound sound=three-knocks.json
```

You get a WAV file of 1.7 s, a picture of it and a report
([what is kept](./headless.md#what-is-kept-and-where)).

Most sounds are easiest to start from one that ships ([all of them](#the-recipes-that-ship)).
This makes one as it is:

```sh
kkfonie-studio make-sound from=door-close
```

It is saved under its title, "Door closes", as `door-closes@1`.

## A whole one

An iron gate swings on a dry hinge and falls into its latch, four times over:

<!-- example: examples/sounds/garden-gate.json -->

```json
{
  "title": "Garden gate",
  "about": "An iron gate swings on a dry hinge and falls into its latch.",
  "tags": ["gate", "iron", "hinge", "garden"],
  "layers": {
    "hinge": {
      "kind": "rubbed",
      "material": "metal",
      "size": 0.35,
      "seconds": 1.4,
      "speed": [0.15, 0.4, 0.25],
      "stick": [0.9, 0.7, 0.85],
      "fade": [0.2, 0.1],
      "level": -8
    },
    "bars": {
      "kind": "struck",
      "material": "metal",
      "size": 0.6,
      "ring": 0.45,
      "rattle": 0.4,
      "at": 1.42
    },
    "latch": {
      "kind": "struck",
      "material": "metal",
      "size": 0.22,
      "hardness": 0.9,
      "ring": 0.1,
      "at": 1.5,
      "level": -6,
      "repeat": { "times": 2, "every": 0.09, "fall": 8 }
    }
  },
  "space": "outdoors",
  "variations": 4
}
```

```sh
kkfonie-studio make-sound sound=garden-gate.json
```

- `layers` has the three things that happen. You choose the names. Each layer has a
  [kind](#the-kinds-of-layer), and its other fields say what the thing is made of, how
  large it is and how hard it is hit.
- The hinge is `rubbed` for 1.4 s. A list of numbers is a [move](#moves): its speed goes
  up and down again.
- The bars are `struck` when that ends, and the latch right after, twice.
- `space` puts all of it outdoors.
- `variations` asks for four different files, each with the same loudest moment.

The four recipes on this page are in the repository:
[three-knocks.json](../examples/sounds/three-knocks.json),
[garden-gate.json](../examples/sounds/garden-gate.json),
[pan-on-the-boil.json](../examples/sounds/pan-on-the-boil.json) and
[cellar-door.json](../examples/sounds/cellar-door.json).

## How a document is read

The same way as a piece ([how](./pieces.md#how-a-document-is-read)): all at once, with
what is wrong told apart from what was mended. A number outside its range is either
brought in or refused. The differences:

- A sound counts in seconds. A piece counts in beats.
- `null` or `"off"` for a layer removes it from the recipe this one
  [starts from](#starting-from-another-recipe).
- A value that was brought into range is saved as it was read: 0 where `level` was 3. A
  piece keeps the number you wrote.
- A document of more than 20,000 values or 150,000 characters is refused.

## The document

<!-- fields: recipe -->

| Field        | Takes                                                  | Left out                          | Out of range | What it is                                                                                                                                        |
| ------------ | ------------------------------------------------------ | --------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`      | text, up to 200 characters                             | needed                            | refused      | What it is called. Its files are named after it                                                                                                   |
| `about`      | text, up to 300 characters                             | nothing                           | refused      | One line for whoever looks for it                                                                                                                 |
| `tags`       | a list, up to 40                                       | none                              | refused      | Words it can be found by                                                                                                                          |
| `from`       | the id of a recipe that ships                          | nothing                           | refused      | What it [begins from](#starting-from-another-recipe)                                                                                              |
| `seconds`    | 0.01 to 60                                             | until it has rung out, 60 at most | refused      | How long it is. One that goes round has to say, and can be up to 120 long                                                                         |
| `loop`       | `true` or `false`                                      | `false`                           | refused      | Whether it goes round with no seam ([loops](#loops))                                                                                              |
| `layers`     | names, up to 16                                        | needed                            | refused      | What happens ([layers](#layers))                                                                                                                  |
| `effects`    | a list, up to 6                                        | none                              | refused      | What all of it goes through ([effects](#effects))                                                                                                 |
| `space`      | the name of a place, or `{"name": "hall", "wet": 0.5}` | none                              | refused      | Where it is heard ([places](#places))                                                                                                             |
| `fade`       | two numbers, 0 to 120                                  | none                              | brought in   | The seconds in which all of it comes in and goes out, its effects and its place with it: `[0, 1]`. A sound that goes round has none               |
| `level`      | -60 to 0                                               | `-1`                              | brought in   | The peak of the file, in dBTP. Those of the later [variations](#variations) can lie under it                                                      |
| `variations` | a whole number, 1 to 32                                | `1`                               | brought in   | How many different ones are made ([variations](#variations))                                                                                      |
| `vary`       | 0 to 1                                                 | `0.3`                             | brought in   | How unlike each other those are                                                                                                                   |
| `seed`       | a whole number, 0 to 4,294,967,295                     | `1`                               | refused      | Where chance is drawn from. The same recipe with the same seed gives the same samples every time, and another seed the same sound in another draw |
| `format`     | `1`                                                    | `1`                               | refused      | The version of the format                                                                                                                         |

## Layers

Every layer has these fields, whatever its kind. The handles of its kind go beside them.

<!-- fields: layer -->

| Field     | Takes                                                   | Left out    | Out of range | What it is                                                                        |
| --------- | ------------------------------------------------------- | ----------- | ------------ | --------------------------------------------------------------------------------- |
| `kind`    | one of the [thirteen kinds](#the-kinds-of-layer)        | needed      | refused      | What happens                                                                      |
| `at`      | 0 to 60                                                 | `0`         | refused      | The second in which it begins, before the sound is over. In a loop up to 120      |
| `seconds` | 0.005 to 60                                             | by its kind | refused      | How long it lasts. In a loop up to 120. What rings out by itself is cut off there |
| `level`   | -96 to 24, or a move                                    | `0`         | brought in   | In dB. Layers at 0 are equally loud, whatever their kind                          |
| `pan`     | -1 to 1, or a move                                      | `0`         | brought in   | From left to right. Percent is not read here                                      |
| `width`   | 0 to 1                                                  | by its kind | brought in   | From a point to all around                                                        |
| `fade`    | two numbers, 0 to 120                                   | none        | brought in   | The seconds to come in and the seconds to go out: `[0.2, 0.1]`                    |
| `lowCut`  | 5 to 24,000, or a move                                  | none        | brought in   | Takes away what lies under so many hertz, by 24 dB an octave                      |
| `highCut` | 5 to 24,000, or a move                                  | none        | brought in   | Takes away what lies over so many hertz, as steeply                               |
| `reverse` | `true` or `false`                                       | `false`     | refused      | Played backwards                                                                  |
| `repeat`  | fields of its own ([again and again](#again-and-again)) | once        |              | Again and again                                                                   |
| `effects` | a list, up to 6                                         | none        | refused      | What it goes through ([effects](#effects))                                        |

### Moves

Where a table says "or a move", you can write a list of values in place of one. The
layer goes through them evenly while it lasts: `"speed": [0.15, 0.4, 0.25]`. In a loop
it comes back to the first. A pitch glides evenly in semitones, and a `vowel` moves
through its letters.

It goes in a straight line from each value to the next and holds none of them. To hold a
value, write it twice or more.

### Again and again

<!-- fields: repeat -->

| Field     | Takes                          | Left out             | Out of range | What it is                                                                                                                                                              |
| --------- | ------------------------------ | -------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `every`   | 0.005 to 120, or a list of two | needed               | refused      | The seconds from one to the next. Between two numbers it is drawn anew each time                                                                                        |
| `times`   | a whole number, 1 to 200       | until the sound ends | brought in   | How often in all, unless the sound is over before that, which is told. Left out, the sound has to say how many `seconds` it lasts, and it still comes 200 times at most |
| `quicken` | 0.1 to 4                       | `1`                  | refused      | Each wait is so many times the one before it: 0.7 for a ball that comes to rest                                                                                         |
| `fall`    | -24 to 60                      | `0`                  | brought in   | Each is so many dB under the one before it                                                                                                                              |
| `climb`   | -24 to 24                      | `0`                  | brought in   | Each is so many semitones over the one before it                                                                                                                        |
| `vary`    | 0 to 1                         | `0.3`                | brought in   | How unlike each other they are. At 1 a wait is up to 15 percent off and a level up to 3 dB                                                                              |
| `spread`  | 0 to 1                         | `0`                  | brought in   | How far from side to side they stand                                                                                                                                    |

While a layer repeats, its `pan` moves once over all the repeats. Its `level`, its cuts
and the handles of its kind move once in each repeat. To make the strokes softer one by
one, use `fall`.

With a `quicken` under 1, how many `times` it comes does not change how loud each one is.
The level is measured while the waits are still at least 0.8 of the first, so the crowd
at the end is louder. With a `fall` under 0 the last one is at the layer's `level`.

Layers that must come together, such as a ball and the floor it hits, need the same
`every`, `quicken`, `vary` and `spread`. In a loop either all of them set `times` or none
does. Two layers that have nothing to do with each other need different `every`, or
they come in step and from the same side.

## The kinds of layer

<!-- table: kinds -->

| Kind                      | What happens                                                                       | With no `seconds`     | Width      | Room |
| ------------------------- | ---------------------------------------------------------------------------------- | --------------------- | ---------- | ---- |
| [`struck`](#struck)       | One thing hits another, and rings: a knock, a clang, a click, a drum, a bell.      | until it has rung out | 0.3        | 0.25 |
| [`cymbal`](#cymbal)       | A cymbal is struck: a ping over a wash, a crash that opens up, a roll that swells. | until it has rung out | 0.6        | 0.2  |
| [`rubbed`](#rubbed)       | Two things in contact that move: a scrape, a brush, a creak, a squeak, a saw.      | 1 s                   | 0.3        | 0.2  |
| [`scattered`](#scattered) | Many small things: pebbles, coins, shards, drops, crackles, leaves.                | 1 s                   | 0.6        | 0.2  |
| [`burst`](#burst)         | Air is pushed at once: a pop, a clap, a shot, an explosion, thunder.               | until it has rung out | 0.6        | 0.2  |
| [`blown`](#blown)         | Air that moves: wind, a breath, a hiss, steam, a whoosh.                           | 2 s                   | 0.7        | 0.1  |
| [`poured`](#poured)       | Water: a drip, a stream, a pour, bubbles, rain on a floor, surf.                   | 2 s                   | 0.6        | 0.15 |
| [`humming`](#humming)     | What turns or beats without end: an engine, wings, a fan, a current.               | 2 s                   | 0.4        | 0.15 |
| [`walking`](#walking)     | Steps on a ground: one, or as many as its seconds hold.                            | one step              | 0.2        | 0.25 |
| [`voiced`](#voiced)       | A throat: a call, a growl, a roar, a song, a crowd.                                | 1 s                   | 0.1        | 0.2  |
| [`tone`](#tone)           | An electronic tone: for interfaces, alarms, lasers, magic, risers.                 | 0.3 s                 | 0          | none |
| [`played`](#played)       | Notes on an instrument of the package.                                             | until it has rung out | as it came | none |
| [`recorded`](#recorded)   | A sound of the person's library, or a file.                                        | 60 s at most          | as it came | none |

- **With no `seconds`**: how long the layer lasts. In a sound that sets its own
  `seconds`, a layer that goes on lasts to the end, unless it repeats.
- **Width**: the default `width`, with every other handle left out. A larger thing that
  is struck or bursts is wider, and so are many voices.
- **Room**: how much of the few metres around it is heard, a floor and a wall. It is not
  a [place](#places).

In the tables below a number outside its range is brought in, and a word that is not
listed is refused.

### Struck

One thing hits another, and rings: a knock, a clang, a click, a drum, a bell.

<!-- kind: struck -->

| Handle     | Takes                                                                  | Left out | What it is                                                            |
| ---------- | ---------------------------------------------------------------------- | -------- | --------------------------------------------------------------------- |
| `material` | `wood`, `metal`, `glass`, `stone`, `skin`, `plastic`, `ceramic`, `ice` | `wood`   | What is struck                                                        |
| `size`     | 0 to 1                                                                 | `0.4`    | From a pin to a gate                                                  |
| `pitch`    | a note, or 20 to 12,000 Hz                                             | none     | Its lowest note, in place of the one its size gives                   |
| `hardness` | 0 to 1                                                                 | `0.6`    | Of what hits it, from a hand to a hammer                              |
| `ring`     | 0 to 1                                                                 | `0.5`    | From held still to free to ring                                       |
| `hollow`   | 0 to 1                                                                 | `0.2`    | From solid to a box or a barrel                                       |
| `rattle`   | 0 to 1                                                                 | `0`      | Loose parts after the hit, from none to many                          |
| `bend`     | 0 to 1                                                                 | `0`      | How far its pitch falls after the hit, from not at all to two octaves |

A larger thing rings lower. With a `pitch` it rings on that note whatever its size. With a
`ring` of 0 its loose parts only tick. From a `size` of 0.6 on they are more, and of unlike
sizes.

### Cymbal

A cymbal is struck: a ping over a wash, a crash that opens up, a roll that swells.

<!-- kind: cymbal -->

| Handle     | Takes                 | Left out | What it is                                                             |
| ---------- | --------------------- | -------- | ---------------------------------------------------------------------- |
| `where`    | `bow`, `bell`, `edge` | `bow`    | Where it is struck                                                     |
| `size`     | 0 to 1                | `0.7`    | From a splash to a large ride                                          |
| `strength` | 0 to 1                | `0.7`    | How hard it is struck. A soft stroke is darker                         |
| `hardness` | 0 to 1                | `1`      | Of what strikes it, from a felt mallet to a stick                      |
| `ring`     | 0 to 1                | `0.5`    | From held still to free to ring                                        |
| `wash`     | 0 to 1                | `0.5`    | How much goes on under the click, from little to much                  |
| `roll`     | 0 to 30 seconds       | `0`      | How long two mallets roll on it, from nothing to full. 0 is one stroke |
| `choke`    | 0 to 30 seconds       | `0`      | How long until a hand stops it. 0 is never                             |

It has no `pitch`: it rings in several hundred tones at once and has no note, so it fits
every key. The tones come from the recipe's `seed`, the layer's name and `size`, and stay
the same in every variation. Another `seed` is another cymbal. Two layers or recipes that
share all three strike one cymbal in two places, as `ride-cymbal` and `ride-bell` do.

Struck on its `edge` it is loudest about a tenth of a second after the stroke. A layer is
brought to one loudness whatever its `strength`, so give a soft stroke a lower `level` as
well. In a piece both follow from [how hard a step is](./pieces.md#cymbals).

### Rubbed

Two things in contact that move: a scrape, a brush, a creak, a squeak, a saw.

<!-- kind: rubbed -->

| Handle      | Takes                                                                  | Left out | What it is                                             |
| ----------- | ---------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `material`  | `wood`, `metal`, `glass`, `stone`, `skin`, `plastic`, `ceramic`, `ice` | `wood`   | What it is made of                                     |
| `size`      | 0 to 1                                                                 | `0.5`    | From a pin to a gate                                   |
| `speed`     | 0 to 1, or a move                                                      | `0.4`    | From a creep to a swipe, and at 0 it stands still      |
| `pressure`  | 0 to 1, or a move                                                      | `0.5`    | From a touch to a lean                                 |
| `roughness` | 0 to 1                                                                 | `0.5`    | From smooth to coarse                                  |
| `stick`     | 0 to 1, or a move                                                      | `0.2`    | From sliding to sticking and slipping, as a hinge does |
| `ring`      | 0 to 1                                                                 | `0.4`    | From held still to free to ring                        |

What sticks holds, slips and holds again. It slips more often with more `speed`, less
often with more `pressure`, and less often on a larger thing.

- For a creak, move the `speed` between about 0.02 and 0.2, up and down again.
- For a squeal, use metal, glass or ceramic with a `stick` of 0.85 or more, a `roughness`
  of 0.15 or less and a `speed` of about 0.3 to 0.9.
- Wood does not squeal. From a `size` of 0.5 it creaks slowly, like a floor or a door.

### Scattered

Many small things: pebbles, coins, shards, drops, crackles, leaves.

<!-- kind: scattered -->

| Handle     | Takes                                                                                                                            | Left out  | What it is                                                                     |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------ |
| `material` | `wood`, `metal`, `glass`, `stone`, `skin`, `plastic`, `ceramic`, `ice`, `paper`, `cloth`, `leaves`, `water`, `embers`            | `stone`   | What they are made of                                                          |
| `size`     | 0 to 1                                                                                                                           | `0.3`     | From dust to a fist                                                            |
| `density`  | 0 to 1, or a move                                                                                                                | `0.5`     | From one now and then to too many to count: some 10 a second at 0.3, 45 at 0.5 |
| `on`       | `nothing`, `wood`, `metal`, `glass`, `stone`, `skin`, `plastic`, `ceramic`, `ice`, `paper`, `cloth`, `leaves`, `water`, `embers` | `nothing` | What they land on                                                              |
| `hardness` | 0 to 1                                                                                                                           | `0.6`     | From a soft landing to a hard one                                              |
| `ring`     | 0 to 1                                                                                                                           | `0.4`     | From held still to free to ring                                                |
| `clumps`   | 0 to 1                                                                                                                           | `0.3`     | From evenly spread to all in bunches                                           |

### Burst

Air is pushed at once: a pop, a clap, a shot, an explosion, thunder.

<!-- kind: burst -->

| Handle     | Takes  | Left out | What it is                                          |
| ---------- | ------ | -------- | --------------------------------------------------- |
| `size`     | 0 to 1 | `0.5`    | From a cap to a building                            |
| `hardness` | 0 to 1 | `0.6`    | From a thud to a crack                              |
| `rumble`   | 0 to 1 | `0.3`    | What rolls on after it, from nothing to a long roll |
| `crackle`  | 0 to 1 | `0.2`    | Torn air and flying parts, from none to many        |
| `distance` | 0 to 1 | `0.1`    | From here to far away                               |

### Blown

Air that moves: wind, a breath, a hiss, steam, a whoosh.

<!-- kind: blown -->

| Handle       | Takes                                 | Left out | What it is                           |
| ------------ | ------------------------------------- | -------- | ------------------------------------ |
| `speed`      | 0 to 1, or a move                     | `0.5`    | From a breath of air to a storm      |
| `pitch`      | a note, or 30 to 12,000 Hz, or a move | `300`    | Of what it whistles in or blows past |
| `whistle`    | 0 to 1, or a move                     | `0.2`    | From none to a howl                  |
| `brightness` | 0 to 1, or a move                     | `0.5`    | From dull to bright                  |
| `gust`       | 0 to 1, or a move                     | `0.4`    | From steady to coming and going      |
| `rush`       | 0 to 1, or a move                     | `0.3`    | From a soft stream to a torn one     |

`pitch` is the whistle at the `speed` you set. A gust lifts the whistle and a lull lowers
it, and so does a `speed` that moves.

### Poured

Water: a drip, a stream, a pour, bubbles, rain on a floor, surf.

<!-- kind: poured -->

| Handle   | Takes             | Left out | What it is                                          |
| -------- | ----------------- | -------- | --------------------------------------------------- |
| `amount` | 0 to 1, or a move | `0.4`    | From a drip to a waterfall                          |
| `size`   | 0 to 1, or a move | `0.4`    | Of its bubbles, from fizz to a glug                 |
| `depth`  | 0 to 1            | `0.5`    | From onto a hard floor to into deep water           |
| `vessel` | 0 to 1, or a move | `0`      | From none to a bottle, and a move is one that fills |
| `splash` | 0 to 1, or a move | `0.3`    | From a smooth flow to one that breaks               |
| `foam`   | 0 to 1, or a move | `0.2`    | From clear water to foam                            |

With an `amount` of 0 it drips a little more than once a second, and a layer of less than
0.8 s is one drop.

### Humming

What turns or beats without end: an engine, wings, a fan, a current.

<!-- kind: humming -->

| Handle       | Takes                               | Left out | What it is                                          |
| ------------ | ----------------------------------- | -------- | --------------------------------------------------- |
| `pitch`      | a note, or 4 to 4,000 Hz, or a move | `60`     | Its lowest note, or how often it strokes            |
| `strokes`    | 0 to 1, or a move                   | `0.3`    | From one steady tone to strokes that can be counted |
| `roughness`  | 0 to 1, or a move                   | `0.3`    | From even to uneven                                 |
| `brightness` | 0 to 1, or a move                   | `0.4`    | From dull to bright                                 |
| `air`        | 0 to 1, or a move                   | `0.2`    | How much of it is air that moves                    |
| `wobble`     | 0 to 1, or a move                   | `0.1`    | From steady to wavering                             |
| `body`       | 0 to 1                              | `0.4`    | From bare to in a housing that rings                |

A hum shorter than three seconds sways around its own `pitch`, so as a whole it stays on
that pitch.

### Walking

Steps on a ground: one, or as many as its seconds hold.

<!-- kind: walking -->

| Handle   | Takes                                                                                           | Left out | What it is                                                      |
| -------- | ----------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------- |
| `ground` | `gravel`, `wood`, `stone`, `grass`, `snow`, `mud`, `water`, `metal`, `leaves`, `sand`, `carpet` | `stone`  | What is walked on                                               |
| `weight` | 0 to 1                                                                                          | `0.5`    | From a child on its toes to a giant                             |
| `shoe`   | `bare`, `soft`, `hard`, `boot`, `heel`                                                          | `hard`   | What is on the foot                                             |
| `pace`   | 20 to 300 steps a minute                                                                        | `110`    | How many steps there are in a minute, and how fast a foot rolls |
| `wet`    | 0 to 1                                                                                          | `0`      | From dry to soaked                                              |
| `scuff`  | 0 to 1                                                                                          | `0.2`    | From a clean step to one that drags                             |

With no `seconds` it is one step. With them it walks at its `pace`, and each step differs a
little. From 180 steps a minute the foot lands flatter, as in a run. `wet` gives a duller
step with water splashing after it.

### Voiced

A throat: a call, a growl, a roar, a song, a crowd.

<!-- kind: voiced -->

| Handle      | Takes                                   | Left out | What it is                                     |
| ----------- | --------------------------------------- | -------- | ---------------------------------------------- |
| `pitch`     | a note, or 10 to 8,000 Hz, or a move    | `130`    | Of the voice                                   |
| `size`      | 0 to 1                                  | `0.5`    | From a mouse to a giant                        |
| `vowel`     | `a`, `e`, `i`, `o`, `u`, `m`, or a move | `a`      | How the mouth stands, or what it moves through |
| `roughness` | 0 to 1, or a move                       | `0.2`    | From clear to a growl                          |
| `breath`    | 0 to 1, or a move                       | `0.2`    | From all voice to all breath                   |
| `wobble`    | 0 to 1, or a move                       | `0.2`    | From steady to shaking                         |
| `many`      | 0 to 1                                  | `0`      | From one to a crowd                            |

### Tone

An electronic tone: for interfaces, alarms, lasers, magic, risers.

<!-- kind: tone -->

| Handle        | Takes                                                 | Left out | What it is                                                                            |
| ------------- | ----------------------------------------------------- | -------- | ------------------------------------------------------------------------------------- |
| `wave`        | `sine`, `triangle`, `square`, `saw`, `pulse`, `noise` | `sine`   | What it is made of                                                                    |
| `pitch`       | a note, or 10 to 16,000 Hz, or a move                 | `A4`     | Its pitch, or several it glides through                                               |
| `steps`       | `true` or `false`                                     | `false`  | Several pitches are jumped to one by one, and not glided through                      |
| `brightness`  | 0 to 1, or a move                                     | `0.6`    | From dull to bright; a sine is plain up to 0.6 and richer above                       |
| `wobble`      | 0 to 1, or a move                                     | `0`      | How far its pitch sways, from not at all to an octave each way, and a semitone at 0.3 |
| `wobbleRate`  | 0.05 to 200 Hz, or a move                             | `6`      | How fast it sways                                                                     |
| `flutter`     | 0 to 1, or a move                                     | `0`      | How far its level sways, from not at all to silence                                   |
| `flutterRate` | 0.05 to 200 Hz, or a move                             | `8`      | How fast its level sways                                                              |
| `metal`       | 0 to 1, or a move                                     | `0`      | From a plain tone to a bell-like mixture                                              |
| `voices`      | 0 to 1                                                | `0`      | From one to many a little out of tune                                                 |
| `pluck`       | 0 to 1                                                | `0`      | From held to dying away at once                                                       |

With a `pluck` and no `seconds` it lasts until it dies away: 3.6 s at the smallest pluck
and 0.07 s at 1.

Many `voices` are a choir. Up to about 0.45 they are one tone that wavers slowly.

### Played

Notes on an instrument of the package.

<!-- kind: played -->

| Handle   | Takes                        | Left out | What it is                                                  |
| -------- | ---------------------------- | -------- | ----------------------------------------------------------- |
| `sound`  | text, up to 200 characters   | needed   | The id of the instrument, or of a sound of the bank         |
| `preset` | text, up to 200 characters   | none     | One of its presets                                          |
| `params` | controls by name             | none     | Its controls by name                                        |
| `tuning` | text, up to 200 characters   | none     | The tuning of its notes, on C                               |
| `notes`  | text, up to 4,000 characters | needed   | What it plays, where :1 is one second: C5:0.1 E5:0.1 G5:0.4 |

`notes` is [the text of notes](./pieces.md#the-text-of-notes) of a piece, except that `:1`
is one second and bar lines mean nothing. `tuning` is one of
[the tunings](./tuning.md#the-tunings). The instrument ids are in [devices.md](./devices.md),
and `kkfonie-studio find-sounds text="music box" kind=instrument` finds one by words. An
instrument that plays sounds it is handed, such as `zone-sampler`, does not work here.

A sound of the [factory bank](./factory.md), such as `short-wood-marimba`, is written into
the layer as its instrument, settings and effects, before the layer's own `effects`, and you
are told. What it does to the notes, such as an arpeggio, is left out.

### Recorded

A sound of the person's library, or a file.

<!-- kind: recorded -->

| Handle  | Takes                          | Left out | What it is                                                                                         |
| ------- | ------------------------------ | -------- | -------------------------------------------------------------------------------------------------- |
| `sound` | text, up to 500 characters     | needed   | Its name in the library, the path of a file, a recipe that ships, or what you made, as in bell@1-2 |
| `pitch` | -48 to 48 semitones, or a move | `0`      | How far it is moved, its speed with it                                                             |
| `start` | 0 to 3,600 seconds             | `0`      | Where in it to begin                                                                               |

`sound` is looked up as for [a part of a piece](./pieces.md#what-a-part-can-play), and it has
to be a recording. From code, hand `renderSound` what it names in `sounds`. Two things differ
from a piece:

- A name with a dash, a dot or an underscore, such as `lab-hooves`, has to exist. If it does
  not, it is refused with the nearest names. Plain words such as `hooves on gravel` find the
  nearest recording, and you are told which.
- One recording split over two layers, each cut to a part of it, does not add back up, because
  each layer is brought to one loudness after its cuts. `make_sound` says so and gives the
  `level` that puts the two together again.

A sound made here whose file is gone is made again from its recipe, and you are told. The same
holds in a piece and in a game.

## Effects

An entry of `effects` is written as [in a piece](./pieces.md#effects): the id of an effect, or
an object with its preset or controls. Up to six go in one place. This sends a layer, or the
whole sound, through a tape and then into echoes 240 ms apart:
`"effects": ["tape", {"device": "analog-delay", "params": {"time": 240}}]`.

`kkfonie-studio describe-sounds sounds='["analog-delay"]'` prints the presets and controls of one.

A ready chain of the factory bank, such as `empty-stairwell`, stands for the effects in it. They
count among the six, and it takes no preset and no controls. Differences from a piece:

- Some effects work only in a piece: the nine made of a browser's own nodes, such as `delay`
  and `compressor` ([the list](./pieces.md#effects)), and the six that clean a voice, such as
  `de-noise`. The answer names a near match where there is one: `analog-delay` and `tape-echo`
  for `delay`, `ambient-eq` for `parametric-eq`.
- An effect can make a layer louder or softer. Layers are brought to one loudness before their
  effects and not after.

Hiss, hum or crackle that an effect makes by itself falls 60 dB in 0.15 s once the sound has
rung out. In a loop it is there all the way round. Echoes and reverb ring as long as they need.
An effect with drive, such as `saturator` or `tape`, adds highs that a short sound shows. Set
`hiss` to 0 on `tape` to keep its hiss out.

## Places

`"space": "stone cellar"` puts the whole sound in a place. The [rooms of a
game](./game-audio.md#rooms) use the same places, so they ring alike.

<!-- table: places -->

| Place          | How much of it is heard |
| -------------- | ----------------------- |
| `box`          | 0.36                    |
| `car`          | 0.32                    |
| `closet`       | 0.28                    |
| `small room`   | 0.26                    |
| `living room`  | 0.24                    |
| `tiled room`   | 0.3                     |
| `corridor`     | 0.3                     |
| `workshop`     | 0.26                    |
| `wooden barn`  | 0.28                    |
| `garage`       | 0.3                     |
| `stone cellar` | 0.32                    |
| `hall`         | 0.3                     |
| `church`       | 0.32                    |
| `cathedral`    | 0.34                    |
| `tunnel`       | 0.36                    |
| `cave`         | 0.36                    |
| `sewer`        | 0.36                    |
| `street`       | 0.4                     |
| `forest`       | 0.4                     |
| `outdoors`     | 0.4                     |
| `canyon`       | 0.46                    |

A sound with no `seconds` gets longer by as long as the place rings. A sound with `seconds`
ends there, ring and all. Add `"fade": [0, 2]` to let the ring die away in the last two
seconds. Where half a second of ring or more is cut off with no `fade`, `make_sound` tells you.

An object sets how much of the place is heard, as in `{"name": "hall", "wet": 0.5}`, and how
long it rings:

<!-- fields: place -->

| Field      | Takes               | Left out                                    | Out of range | What it is                                                                                  |
| ---------- | ------------------- | ------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------- |
| `name`     | the name of a place | a room with none, by its `decaySec`         | refused      | Where it is heard. A text in place of the object is this field                              |
| `decaySec` | 0.1 to 30           | as long as the place rings by itself        | brought in   | The seconds in which what it gives back falls by 60 dB                                      |
| `wet`      | 0 to 1              | as in the table above, and 0.3 with no name | brought in   | How much of it is heard. At 0 nothing is heard of the place, and at 1 nothing but the place |

A `wet` under 0 is read as dB, as a room of a game writes it, and you are told: -12 puts the
place 12 dB under the sound, a `wet` of 0.157.

## Variations

`"variations": 8` makes a recipe eight times, so a walk is not one step over and over.

- The first is the recipe as written. The others differ in pitch, level, how hard and how
  large things are, and pace.
- The pace is the same for all layers, so things that happen together still do. A sound
  with `seconds`, or one whose last layer starts just before 60 s, only gets quicker. A loop
  keeps its times.
- `vary` sets how far. At 1 the pace is up to 15 percent off, a level up to 3 dB, and the
  pitch up to two semitones. For `humming` and `recorded` the pitch goes one semitone, and
  half of one for a `tone`, for `played`, and for `struck` with a `pitch`.
- Each has the same loudest moment as the first, and no peak passes `level`. So peaks and
  loudness can differ: `make_sound` tells both for each.
- Another `seed` is brought to the same peak, not the same loudness.
- A `recorded` layer whose sound has several takes plays the next take in each. Where a
  pitch would make it run out before a loop ends, it goes lower by as much instead.

A part of a piece plays them in turn: four to eight of a recipe that ships, four for each of
[the three strokes of a cymbal](./pieces.md#cymbals), one for a loop, and as many as were made
of a sound made here. `garden-gate@1-3` is the third alone.

## Loops

Water that boils in a pan with a loose lid:

<!-- example: examples/sounds/pan-on-the-boil.json -->

```json
{
  "title": "Pan on the boil",
  "about": "Water boils in a pan whose lid is loose. It goes round without a seam.",
  "seconds": 8,
  "loop": true,
  "layers": {
    "water": {
      "kind": "poured",
      "amount": 0.35,
      "size": [0.5, 0.7, 0.5],
      "depth": 0.8,
      "splash": 0.1
    },
    "steam": { "kind": "blown", "speed": 0.2, "pitch": 1800, "whistle": 0, "level": -14 },
    "lid": {
      "kind": "struck",
      "material": "metal",
      "size": 0.3,
      "hardness": 0.7,
      "ring": 0.15,
      "level": -10,
      "repeat": { "every": [0.25, 0.9], "vary": 0.6 }
    }
  },
  "space": "small room"
}
```

```sh
kkfonie-studio make-sound sound=pan-on-the-boil.json
```

- A loop has to set `seconds`, up to 120.
- What goes on fills all of it, and its end meets its start. A `fade` is left out, and you
  are told.
- A `recorded` layer fills the loop where the recording is longer than it, best by a quarter
  of a second, which is folded over the start. One exactly as long goes round as it is. A
  shorter one plays once in each round.
- What still rings at the end, the place included, is heard over the start.
- A repeat with no `times` has its waits stretched a little to come out even at the join.

## Starting from another recipe

`from` names a recipe that ships. Write only what is different:

<!-- example: examples/sounds/cellar-door.json -->

```json
{
  "from": "door-close",
  "title": "Cellar door",
  "about": "A heavier door than the one it begins from, with a bolt where its latch was.",
  "layers": {
    "slab": { "size": 0.85, "hollow": 0.3 },
    "latch": "off",
    "bolt": {
      "kind": "rubbed",
      "material": "metal",
      "size": 0.3,
      "seconds": 0.25,
      "speed": [0.3, 0.8],
      "at": 0.9,
      "level": -8
    },
    "stop": {
      "kind": "struck",
      "material": "metal",
      "size": 0.35,
      "ring": 0.2,
      "at": 1.15,
      "level": -5
    }
  },
  "space": "stone cellar"
}
```

```sh
kkfonie-studio make-sound sound=cellar-door.json
```

`door-close` has a slab, the air it pushes, the frame and a latch. Here the slab is
larger, the latch is gone, and a bolt and its stop are new. The saved recipe is complete
and names no other recipe.

- A layer is changed field by field. `"off"` or `null` removes it.
- A layer that becomes another `kind` loses its old handles, and you are told.
- A list, such as a move, is replaced whole. An effect alone in its list is changed by
  name: `"effects": {"device": "tape", "params": {"drive": 0.4}}` keeps its preset and its
  other knobs. Another `device` drops both, and you are told.

A sound made here is changed the way [a piece is](./pieces.md#changing-a-piece):
`{"from": "garden-gate@1", "change": {"layers": {"latch": {"at": 1.6}}}}` makes
`garden-gate@2`.

In code, `readRecipe(document)` from `@kieranklaassen/kkfonie-studio/headless` returns `value`,
the recipe as read, `document`, what is saved, and `issues`.
`renderSound(value, { variation: 0 })` makes the first variation, and `variation: 3` the fourth
([a whole program](./headless.md#the-same-from-code)).

## How a sound is made

1. Each layer is made by itself, as often as it comes: what its kind makes, then `width`,
   `reverse` and the two cuts. That is brought to one loudness, its loudest 50 ms at -18 dB,
   and `level` and `fade` come after. So a cut does not change how loud a layer is.
   A layer that is `burst`, `played`, `poured`, `recorded`, `scattered`, `struck`, `tone` or
   `walking` comes in within a millisecond, and a `cymbal` takes half of one. One that is
   `blown`, `humming` or `rubbed` takes four, and a `voiced` one six, so that nothing clicks.
   A `tone` with a small `pluck` takes up to four as well. `fade` makes that longer.
2. All the times it comes are laid out, and go through its `pan` and its `effects`.
3. The layers are added up, with a little of the room close around them.
4. All of it goes through the `effects` of the recipe and then into its `space`.
5. It is cut to its `seconds`. With none it ends where it has fallen 60 dB under its loudest,
   and after 60 s at the latest. The `fade` of the recipe comes over that.
6. It is brought to its peak, `level`. A later variation is brought to the loudest moment of the
   first instead, and what would pass that peak is held under it.

A layer sounds the same whatever is beside it, and its `level` sets how loud it is in the
whole. The whole is brought to one peak, so a lower `level` on the loudest layer turns the
others up.

The loudest moment an answer reports is over 50 ms. A loudness meter's momentary value is
over 400 ms, so it reads lower, most of all for short sounds.

Some effects ring long after a short sound: with no `seconds`, a tone of half a second lasted
15 s through `constellation`. Set `seconds` where that is too long.

## The recipes that ship

236 recipes ship in 12 families. You can make each as it is, start from it, or read it whole:

```sh
kkfonie-studio describe-sounds sounds='["door-close"]'
```

<!-- table: bank -->

| Family      | How many | Go round | Their ids                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------- | -------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| interface   | 30       | 1        | `ui-click`, `ui-tick`, `ui-hover`, `ui-confirm`, `ui-cancel`, `ui-error`, `ui-open`, `ui-close`, `notification`, `message-sent`, `typing-key`, `coin`, `pickup`, `power-up`, `power-down`, `level-up`, `game-over`, `laser`, `jump`, `pause`, `countdown-beep`, `alarm-beep`, `phone-ring`, `timer-done`, `elevator-ding`, `scanner-beep`, `cash-register`, `low-battery`, `sonar-ping`, `modem-handshake`                                               |
| objects     | 32       | 1        | `door-close`, `door-open`, `door-creak`, `iron-hinge`, `door-knock`, `drawer`, `switch-flick`, `lock-turn`, `keys-jingle`, `zipper`, `glass-clink`, `glass-break`, `plate-set-down`, `page-turn`, `paper-rustle`, `paper-tear`, `cork-pop`, `can-open`, `coin-drop`, `dice-roll`, `bell-small`, `box-drop`, `wood-knock`, `metal-clang`, `chain-rattle`, `wind-chimes`, `sleigh-bells`, `ball-bounce`, `saw`, `hammer-nail`, `sandpaper`, `ship-timbers` |
| people      | 23       | 2        | `footstep-gravel`, `footstep-wood`, `footstep-stone`, `footstep-grass`, `footstep-snow`, `footstep-mud`, `footstep-metal`, `footstep-leaves`, `footstep-water`, `cloth-rustle`, `hand-clap`, `applause`, `finger-snap`, `heartbeat`, `punch`, `slap`, `body-fall`, `bone-crack`, `bite`, `chew-crisps`, `breathing`, `swallow`, `march`                                                                                                                  |
| creatures   | 26       | 4        | `frog`, `cat-purr`, `dog-bark`, `horse-gallop`, `snake-hiss`, `cat-meow`, `wolf-howl`, `cow-moo`, `pig-grunt`, `whale-song`, `crickets`, `bees`, `fly`, `mosquito`, `bird-chirp`, `birdsong`, `owl`, `crow-caw`, `duck-quack`, `seagull`, `rooster`, `monster-growl`, `monster-roar`, `ghost`, `zombie-groan`, `dragon-breath`                                                                                                                           |
| weather     | 13       | 10       | `wind-soft`, `wind-howling`, `wind-leaves`, `rain-light`, `rain-steady`, `rain-heavy`, `rain-on-roof`, `thunder-close`, `thunder-distant`, `hail`, `snowstorm`, `sandstorm`, `ice-lake`                                                                                                                                                                                                                                                                  |
| water       | 18       | 10       | `sea-calm`, `sea-rough`, `stream`, `river`, `waterfall`, `drip`, `splash-small`, `splash-big`, `bubbles`, `underwater`, `lava`, `pour-glass`, `boil`, `sink-drain`, `bottle-glug`, `soda-fizz`, `tap-running`, `toilet-flush`                                                                                                                                                                                                                            |
| fire        | 7        | 4        | `fire-crackle`, `fire-large`, `match-strike`, `torch`, `sizzle`, `fuse`, `firework`                                                                                                                                                                                                                                                                                                                                                                      |
| machines    | 28       | 14       | `motor-small`, `fan`, `hum-electric`, `clock-tick`, `gears`, `steam-hiss`, `server-room`, `spaceship-hum`, `computer-bleeps`, `radio-static`, `drill`, `chainsaw`, `vacuum-cleaner`, `sewing-machine`, `kettle-whistle`, `film-projector`, `geiger-counter`, `electric-arc`, `engine-idle`, `engine-start`, `car-pass`, `helicopter`, `train-pass`, `propeller-plane`, `motorbike-pass`, `train-horn`, `foghorn`, `siren`                                |
| impacts     | 11       | 0        | `impact-heavy`, `impact-metal`, `impact-wood`, `stone-fall`, `debris`, `car-skid`, `car-crash`, `ice-crack`, `sword-clash`, `arrow-hit`, `whip-crack`                                                                                                                                                                                                                                                                                                    |
| transitions | 22       | 0        | `whoosh`, `whoosh-fast`, `riser`, `downer`, `swell`, `reverse-swell`, `glitch`, `sub-drop`, `boom`, `explosion`, `explosion-distant`, `gunshot`, `cannon`, `sparkle`, `magic-cast`, `teleport`, `freeze`, `shield-up`, `portal-open`, `heal`, `time-stop`, `curse`                                                                                                                                                                                       |
| places      | 19       | 19       | `city-distant`, `crowd-murmur`, `harbour`, `stadium`, `battlefield-distant`, `farm-morning`, `room-tone`, `cellar`, `haunted-house`, `factory`, `airplane-cabin`, `submarine`, `forest-day`, `night`, `cave-drips`, `jungle`, `beach`, `swamp`, `volcano`                                                                                                                                                                                                |
| drums       | 7        | 0        | `ride-cymbal`, `ride-bell`, `crash-cymbal`, `crash-choke`, `cymbal-swell`, `flat-ride`, `splash-cymbal`                                                                                                                                                                                                                                                                                                                                                  |

A part of a piece can play any of them: `"sound": "rain-steady"`. Those of `drums` are
[struck softly, as written, or fully](./pieces.md#cymbals).

### Finding one

```sh
kkfonie-studio find-sounds text="a heavy wooden door in a cellar" kind=recipe
```

Search with plain words for what a thing is, what it does and where. `kind=recipe` keeps
it to these recipes. Without it, everything that ships is searched, and your own sounds
too. `seconds` takes the shortest and longest it may last, counted until it is 40 dB under
its loudest, so its file can be longer. `kind=recipe` alone lists every id
([all it takes](./headless.md#find_sounds)).

A search returns what is nearest, which can be something else. There is no doorbell:
`text=doorbell` returns the bell of an elevator and of a counter. Read the line beside each
hit before you use it.

In code, `searchCatalogue(catalogueEntries(), { text, kind: 'recipe' })` from
`@kieranklaassen/kkfonie-studio/headless` returns the hits, each with why it was found and
`meets`, the share of the request it meets. The tools show nothing under 0.5.

## How they were checked

The recipes were checked by measuring them and with a network that recognises sounds, not
by ear. Listen before you use one. `typing-key`, `motor-small`,
`footstep-grass`, `footstep-leaves`, `ui-click` and `ice-lake` were often taken for
something else.

## What a wrong value is told

These are changes to the garden gate, and what you get back:

<!-- told: sound -->

| Written                                               | Told                                                                                                                                                                          |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `{"seconds": 90}`                                     | `seconds: is 90, and the length of a sound in seconds goes from 0.01 to 60`                                                                                                   |
| `{"loop": true}`                                      | `seconds: is missing: a sound that goes round in a loop has to say how long it is`                                                                                            |
| `{"level": 3}`                                        | `level: the peak in dBTP goes from -60 to 0: 3 was brought to 0`                                                                                                              |
| `{"space": {"wet": 0.4}}`                             | `space: names no place, as in {"name": "hall"}`                                                                                                                               |
| `{"space": {"name": "cave", "wet": -12}}`             | `space.wet: how much of it is the place goes from 0 to 1: -12 was read as the place 12 dB under the sound itself, which is 0.157`                                             |
| `{"effects": "felt-piano"}`                           | `effects.device: felt-piano is an instrument and no effect`                                                                                                                   |
| `{"effects": ["compressor"]}`                         | `effects[0].device: compressor is an effect that a piece can have and a sound effect cannot. Nearest: ambient-comp, fet-limiter.`                                             |
| `{"width": 1}`                                        | `width: is said of a layer, as in {"layers": {"hinge": {"width": …}}}`                                                                                                        |
| `{"chain": {"kind": "scattered"}}`                    | `chain: is a layer, and layers stand in "layers", as in {"layers": {"chain": {…}}}`                                                                                           |
| `{"layers": {"bars": {"kind": "hit"}}}`               | `layers.bars.kind: "hit" is not a kind of layer, which is one of struck, cymbal, rubbed, scattered, burst, blown, poured, humming, walking, voiced, tone, played or recorded` |
| `{"layers": {"bars": {"size": 60}}}`                  | `layers.bars.size: size (from a pin to a gate) goes from 0 to 1: 60 was brought to 1`                                                                                         |
| `{"layers": {"bars": {"size": [0.2, 0.6]}}}`          | `layers.bars.size: is a list of 2, and size (from a pin to a gate) does not move: one number is meant, from 0 to 1`                                                           |
| `{"layers": {"bars": {"pitch": "H2"}}}`               | `layers.bars.pitch: "H2" is no pitch: a note such as "A4" is meant, or a number of hertz. Nearest: B2.`                                                                       |
| `{"layers": {"bars": {"at": 70}}}`                    | `layers.bars.at: is 70, and when it begins, in seconds, goes from 0 to 60`                                                                                                    |
| `{"layers": {"bars": {"fade": 0.2}}}`                 | `layers.bars.fade: is 0.2, where two numbers are meant: the seconds to come in and to go out`                                                                                 |
| `{"layers": {"latch": {"repeat": {"times": null}}}}`  | `` layers.latch.repeat: has no end: it needs how many `times`, or the whole sound how many `seconds` ``                                                                       |
| `{"layers": {"latch": {"repeat": {"every": 0.001}}}}` | `layers.latch.repeat.every: is 0.001, and the seconds from one to the next goes from 0.005 to 120`                                                                            |
| `{"layers": {"latch": {"repeat": {"gap": 1}}}}`       | `layers.latch.repeat.gap: there is no "gap" here, where times, every, quicken, fall, climb, vary and spread can stand`                                                        |
| `{"from": "door-shut"}`                               | `from: there is no recipe "door-shut". Nearest: door-open, door-close, door-creak.`                                                                                           |

A recipe with something wrong is not made. You get every problem at once, and the recipe is
saved as a draft ([how to put it right](./headless.md#make_music-and-make_sound)).

## Limits

What a table above gives no limit for:

<!-- table: limits -->

| What                              | At most |
| --------------------------------- | ------- |
| Values of a move                  | 64      |
| Characters in the name of a layer | 48      |
| Characters in a tag               | 60      |

- No kind speaks: `voiced` has a throat and vowels, and no words.
- A `recorded` layer cannot be stretched: its pitch and its speed move together.
- A sound of 60 s, or a loop of 120, is the longest there is. For a longer bed, hold a loop
  in a part of a piece.
- At most 300 s of one layer are made over all its repeats. A layer that rings long and
  comes often is cut shorter each time.
- Large recipes are slow: a crowd (`voiced` with `many`) repeated 200 times took 96 s, and a
  120 s loop of four layers in a cathedral needed 584 MB of memory.
- The same recipe and seed give the same samples on every run on one machine. Other machines
  and a browser were not compared.

`src/headless/__tests__/docs-examples.test.ts` holds the tables on this page to the code and
checks the four example recipes. The `sound-*` tests in `src/headless/__tests__` hold the
kinds and families.
