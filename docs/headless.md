# Music and sound effects without a browser

`kkfonie-studio` is a program that makes music and sound effects from JSON. You
write a piece or a sound effect as one document, and it gives you a WAV file, a
picture of it, a MIDI file of the notes and a report of what it measured. It runs
in Node, on the same engine that plays in a browser. You can call it from a
terminal, from your own code, or let a language model call it through an MCP
server.

It needs Node 22 or later. ffmpeg is used when it is there, to read MP3, AAC and
OGG files of your own. On a Mac without ffmpeg, `afconvert` reads all of these but OGG.

It plays nothing aloud, takes no live input and hosts no plug-ins. It measures what
it makes and does not hear it, and every report says so.

Other pages:

- [Pieces](./pieces.md): everything you can write in a piece.
- [Sound recipes](./sound-recipes.md): everything you can write in a sound effect.
- [Your own sounds](./sound-library.md): folders of your recordings, and how they are played.
- [The sound of a game](./game-audio.md): banks, and the engine that plays them.
- [The command line and the MCP server](./mcp.md): every option, and how a client starts the server.
- [The report](./report.md): what is measured of a finished piece, and how far you can trust it.

## Install it

The package is not on npm yet. Install it from GitHub, in a folder of its own:

```sh
mkdir kkfonie-music && cd kkfonie-music
npm init -y && npm pkg set type=module
npm install --allow-git=root github:kieranklaassen/kkfonie-studio
export PATH="$PWD/node_modules/.bin:$PATH"
kkfonie-studio --version
```

The last line prints the version and the build, as `0.2.1+1a2b3c4d`.

- The `npm install` line fetches the repository and builds the package. That takes a
  minute or two and 2 GB of memory.
- npm 12 installs from a git repository only with `--allow-git=root`. It may warn at the
  end that a script of the package was blocked. That script has already run.
- `export PATH` holds for the terminal you type it in. Without it the program is
  `./node_modules/.bin/kkfonie-studio`.
- Run the `npm install` line again in the same folder to get the newest version. Then
  `kkfonie-studio sound-folders` says whether a folder of yours should be read again. If
  your `package.json` pins a commit, npm 12 refuses that line: write the new commit in
  as `github:kieranklaassen/kkfonie-studio#<sha>`.
- The command works in any folder. Code of your own that imports the package finds it
  only inside this folder, or another one where it is installed.
- `npx kkfonie-studio`, without the scope, asks npm for a package that is not this one.

## Use it from an agent

Claude Code starts the program as an MCP server with this line, typed in the same folder:

```sh
claude mcp add --scope user kkfonie-studio -- "$PWD/node_modules/.bin/kkfonie-studio" mcp
```

The pages in [skills/](../skills) tell an agent how to make music with these tools: how
a piece gets its idea, how it is written, mixed and checked, and how to make sound
effects, use your own recordings and make the sound of a game. This line copies all six
skills to where Claude Code looks for them, and brings them up to date when you run it again:

```sh
npx skills add kieranklaassen/kkfonie-studio --global --agent claude-code --skill '*' --yes
```

`gh skill install kieranklaassen/kkfonie-studio` does the same with GitHub's tool. It has
not been tried. An agent with the tools and no skills reads the same pages through
`music_guide`.

Once the package is on npm, Claude Code can also take the program and the skills
together as a plug-in, with `claude plugin marketplace add kieranklaassen/kkfonie-studio`
and `claude plugin install kkfonie-studio@kkfonie-studio`. That needs an npm release.

Any other MCP client takes the same command and arguments: [mcp.md](./mcp.md#the-server).

## A first piece, in three commands

Find a sound, make a piece, change it. First ask for an electric piano in plain words:

```sh
kkfonie-studio find-sounds text="soft electric piano" kind=instrument limit=4
```

```
What comes with Kkfonie Studio:
- tine-piano with the preset "Soft suitcase": instrument (keys), C1 to C8
- ember-tine-keys: instrument (keys), C1 to C8. A sine with a triangle an octave up and a quick filter bark, fading while held, panned gently from side to side.
- tines-over-felt: instrument (keys), C1 to C8. A clean electric piano that opens up the harder it is struck, with a felt piano quietly under every note, in a small room.
- tine-piano with the preset "Dark felt": instrument (keys), C1 to C7

None of the person's own sounds are in the library yet. add_sounds takes a folder of them.

A part plays one with {"sound":"tine-piano","preset":"Soft suitcase"}. describe_sounds has all that is known of any.
```

Then make a piece from a file. The file holds all the arguments of the call, so the
piece stands under `"piece"`. This one has two sections of four bars and four parts.
Its `mix` names one of the [five ready chains](./pieces.md#a-chain-by-name) for the
whole piece. Save it as `first-light.json`:

<!-- example: examples/headless/first-light.json -->

```json
{
  "piece": {
    "title": "First light",
    "tempo": 76,
    "key": "G major",
    "parts": {
      "tune": { "sound": "felt-piano", "role": "lead", "send": { "hall": -12 } },
      "keys": { "sound": "tine-piano", "preset": "Soft suitcase", "send": { "hall": -16 } },
      "bass": { "sound": "string-bass" },
      "drums": { "sound": "drum-kit", "preset": "Brushed", "send": { "hall": -20 } }
    },
    "spaces": { "hall": { "device": "hall-reverb" } },
    "sections": {
      "A": {
        "bars": 4,
        "chords": "Gmaj9 | Em9 | Cmaj7 | D9sus4",
        "play": {
          "tune": "r:1 B4:.5 D5:.5 F#5:1.5 E5:.5 | D5:2 r:.5 B4:.5 G4:1 | r:1 E4:.5 G4:.5 B4:1.5 A4:.5 | A4:3 r:1",
          "bass": { "follow": "bass" }
        }
      },
      "B": {
        "like": "A",
        "play": {
          "keys": { "follow": "chords" },
          "drums": {
            "steps": {
              "kick": "x... .... ..x. ....",
              "brush": ".... x... .... x...",
              "hat": "..x. ..x. ..x. ..x."
            }
          }
        }
      }
    },
    "form": "A B",
    "mix": { "preset": "Breaks with strings" }
  }
}
```

```sh
kkfonie-studio make-music first-light.json
```

```
first-light@1 is made.
file: /home/you/songs/live-mix/first-light/first-light@1.wav
midi: /home/you/songs/live-mix/first-light/first-light@1.mid
picture: /home/you/songs/live-mix/first-light/first-light@1.png

filled in or mended:
…
- sections.B.play.drums.steps: 1 bar of kick, brush and hat repeats to fill 4

First light: no problem found. 26.3 s, 8 bars, 76 BPM, G major

whole: -14.0 LUFS (asked -14), peak -1.7 dBTP, peaks held down: none, range 5.0 LU, sides 17.7 dB under the middle
mix: the chain "Breaks with strings"
balance, in dB beside an even mix that is as loud: sub -4.2, bass +2.3, low mids +3.2, mids -1.0, upper mids -9.9, highs -9.6, air -13.2

section | bars | starts | LUFS | notes a bar | plays
A | 4 | bar 1 (0:00) | -15.6 | 4.0 | tune and bass
B | 4 | bar 5 (0:13) | -13.1 | 16 | all

part | sound | role | LUFS | heard | notes | what | bars
tune | felt-piano: Felt | lead | -17.9 | clear | 24 | E4 to F#5 | 8, 4 different
keys | tine-piano: Soft suitcase | chords | -22.5 | clear | 16 | E3 to C5 | 4, 4 different
bass | string-bass: Warm fingers | bass | -18.1 | clear | 8 | E1 to D2 | 8, 4 different
drums | drum-kit: Brushed | drums | -15.0 | clear | 32 | kick, brush and closed hat | 4, all alike

each part in each section, in dB beside the whole of it:
part | A | B
tune | -2 | -5
keys | . | -9
bass | -2 | -5
drums | . | -2

notes heard, in % of the time: C 24, D 34, E 49, F# 20, G 52, A 21, B 32

worth a look (wet and narrow):
- its rooms ring on into the next note: half a second after one they are still 26 dB under what is played by then, and 27.5 dB under leaves it alone. Most of it is "tune" in "hall": {"spaces":{"hall":{"params":{"lowDecay":2.4,"midDecay":1.7}}}} is short enough
- the sides lie 17.7 dB under the middle, where they are hardly heard: "pan" moves parts aside, and a space opens it

Nobody looked at its timing, its parts in mono or the tuning of its drums and hits.
This was measured, and nobody has heard it. Ask the person to listen, and say what is above.
A change to it is sent as {"from": "first-light@1", "change": {…}}.
```

File paths are shortened on this page, and `…` stands for lines left out. Everything
else is as the program printed it. The first mended line spells out the effects of the
chain, and how to turn one of them.

Last, answer the second remark. The first is only 1.5 dB over its limit, and a long room
can be what you want. The change moves two parts aside and turns one setting
of the chain by its name: how wide the whole mix is. A change names only what is different:

```sh
kkfonie-studio make-music from=first-light change='{"parts":{"tune":{"pan":-0.3},"keys":{"pan":0.4}},"mix":{"moves":{"stereo-widener.width":0.56}}}'
```

The answer is a report of the same kind. Among the lines that differ are these:

```
first-light@2 is made.

whole: -14.0 LUFS (asked -14), peak -1.4 dBTP, peaks held down: none, range 4.9 LU, sides 15.6 dB under the middle
mix: the chain "Breaks with strings", with stereo-widener.width at 0.56 (0.5 in the chain)

since first-light@1: moves now: "mix.stereo-widener.width" (over the whole piece); also changed: "tune" (pan) and "keys" (pan); its sides +2.1 dB; no longer worth a look: narrow; no other figure moved by much
```

`first-light@1` is still there. Listen to both: no report does that for you.

## The same from code

Save this as `first-piece.ts` in the folder where the package is installed, with
`first-light.json` beside it:

<!-- example: examples/headless/first-piece.ts -->

```ts
// A written piece made into a WAV file by a program: checked, rendered on every
// core, measured, and written with its picture and its notes beside it.
//
//   node first-piece.ts first-light.json

import { readFile, writeFile } from 'node:fs/promises'

import { encodeWav } from '@kieranklaassen/kkfonie-studio'
import {
  checkPiece,
  issueLine,
  midiOf,
  renderPiece,
  reportPiece,
  reportText,
  sheetOf,
} from '@kieranklaassen/kkfonie-studio/headless'
import { Pool } from '@kieranklaassen/kkfonie-studio/node'

const [, , file = 'first-light.json'] = process.argv
const { piece: written } = JSON.parse(await readFile(file, 'utf8'))

// Every mistake at once, each with its place. `document` is the piece as it is to be kept.
const { piece, document, issues } = await checkPiece(written)
for (const issue of issues) console.log(`${issue.kind}: ${issueLine(issue)}`)
if (!piece || !document) throw new Error('Nothing was made. Put right what is wrong first.')

// One thread for each core. Without `workers` everything happens on this one.
const pool = new Pool()
try {
  const rendered = await renderPiece(piece, {
    workers: pool,
    onProgress: ({ done }) => console.error(`${Math.round(done * 100)}%`),
  })
  const { report, picture } = await reportPiece(rendered, document, { workers: pool })

  // The dither is drawn from a seed, so the same piece gives the same bytes.
  const wav = encodeWav(rendered.audio, { bitDepth: 24, dither: { seed: 1 } })
  await writeFile('first-light.wav', new Uint8Array(wav))
  await writeFile('first-light.png', await picture())
  // Its notes as a MIDI file, for a program that music is written with.
  await writeFile('first-light.mid', midiOf(await sheetOf(piece, { workers: pool })))
  console.log(reportText(report))
} finally {
  await pool.close()
}
```

Run it with `node first-piece.ts first-light.json`. Node runs a `.ts` file as it is
from 22.18 on, and so do the other programs on this page. The WAV and MIDI files it
writes have the same bytes as those of the command above.

| Function                                          | What it takes and gives                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `checkPiece(written, options?)`                   | Reads any JSON value as a piece. Gives `{ piece, document, issues }`. An issue is `wrong`, which stops the work and leaves `piece` null, or `mended`, which was read the one way it could be meant. A `mended` issue that is also `usual` only says that a text repeats to fill its section. `finder` says where a part's `sound` is looked for: what ships, unless given                       |
| `issueLine(issue)`                                | One issue as a line, with its place in the document, its bar and the nearest names                                                                                                                                                                                                                                                                                                              |
| `changePiece(document, change)`                   | `{ document, issues }`: the document with a change merged in by name, and what was dropped because of it. `null` removes a field. Pass the new `document` to `checkPiece`                                                                                                                                                                                                                       |
| `renderPiece(piece, options?)`                    | The sound: `audio` (planar samples, `sampleRate`), `loudness`, `peak`, `gainDb` (how far it was turned up), `heldDb` (how far peaks were held down), `liftLostDb` (how much lift that cost), `up` (its gain into the mix effects: 1 unless the mix says `into`), and what it was made of in `prepared` and `parts`                                                                              |
| `reportPiece(rendered, document, options?)`       | `{ report, picture }`. The report is JSON, and `picture()` draws a PNG file                                                                                                                                                                                                                                                                                                                     |
| `reportText(report, options?)`                    | A report as the text above. With `since` or `beside`, `{ name, changes }`, it says what differs from another one. With `kept` it says that what it only names stands in full in the `.json` beside the file. With `allUnseen` it names everything nobody looked at, as it does by itself for a piece without `since`. `cutFrom` is the report on a whole piece, for a report on a stretch of it |
| `compareReports(before, after, how?, documents?)` | Those `changes`, in words. `how` is `'beside'` when `after` was not made from `before`: then it tells what only one of them has. With `documents`, `[before, after]`, it names everything that differs in what was written. After them, `{ said, parts }` tells which parts play another recording under the same name                                                                          |
| `sheetOf(piece, options?)`                        | The notes of a piece, without rendering it: what is written, what a part makes of the chords it follows, and what was read in each recording, each with its beat, second, pitch and how sure it is. A few keys of each instrument are struck and listened to for it. `workers`, `held` and `signal` are those of `renderPiece`                                                                  |
| `sheetOfRecording(recording, options?)`           | `{ sheet, playing, grid }`: the same for one recording, `{ id, title, audio }`, with `loop` where its length in beats is known                                                                                                                                                                                                                                                                  |
| `sheetText(sheet, options?)`, `midiOf(sheet)`     | A sheet as text, of one `part` or one `section` if you ask, and as the bytes of a MIDI file                                                                                                                                                                                                                                                                                                     |
| `outlinePiece(piece)`, `outlineText(outline)`     | What a piece comes to without rendering: its bars, seconds, sections and parts                                                                                                                                                                                                                                                                                                                  |
| `encodeWav(audio, options)`                       | From the main entry. `bitDepth` 16, 24 or 32 (16 unless given), and `dither: { seed }`, which gives the same bytes every time                                                                                                                                                                                                                                                                   |

The options of `renderPiece`:

| Option       | Default             | What it does                                                                                                                                                                                                                                                                         |
| ------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `workers`    | `inline`            | Who renders the parts. `inline` is the calling thread. A `Pool` from `./node` has threads                                                                                                                                                                                            |
| `held`       | a new `HeldRenders` | What was rendered before, kept for the next piece or the [next round of a game](./game-audio.md#a-second-round). Pass the same one to every call, and a change renders only what it changed. `new HeldRenders(bytes)` holds 1 GB unless told otherwise, about 45 minutes of one part |
| `sampleRate` | 48,000              | Of the piece, in Hz                                                                                                                                                                                                                                                                  |
| `onProgress` | none                | Gets `{ done, parts, of }`: 0 to 1, and how many of the parts are made                                                                                                                                                                                                               |
| `signal`     | none                | An `AbortSignal` that ends it                                                                                                                                                                                                                                                        |
| `sliceMs`    | 12                  | How often a rendering thread yields, in ms. The work on a whole part after it is rendered, and on the whole mix, is not split and holds the thread longer. 0 renders in one go                                                                                                       |
| `onlySound`  | `false`             | For a piece that nobody wants a report on. Effects over the whole mix are not checked then, and no space is knocked on to measure it. `reportPiece` throws for a piece made this way that has such effects or sends a part to a space                                                |

`new Pool({ threads, idleMs, script })` starts a thread when there is work, up to one
per core (`threads`, 1 or more, or a `RangeError`). It ends a thread that has been idle
for 30 s (`idleMs`). `script` is what a thread runs, for a bundle that moves that file.
`await pool.close()` ends them all.

Import `@kieranklaassen/kkfonie-studio/node` in Node even if you call nothing from it.
The engine loads its WebAssembly with `fetch`, and that import makes it read the files
from disk. Without it a render fails with `fetch failed`.

### A sound effect

<!-- example: examples/headless/sound-effect.ts -->

```ts
// Sound effects out of recipes: three doors that creak, no two alike, and a
// heavier one made by changing the recipe they came from.

import { writeFile } from 'node:fs/promises'

import { encodeWav } from '@kieranklaassen/kkfonie-studio'
import {
  issueLine,
  readRecipe,
  recipeNamed,
  renderSound,
  reportSound,
  reportText,
} from '@kieranklaassen/kkfonie-studio/headless'
import '@kieranklaassen/kkfonie-studio/node'

const creak = recipeNamed('door-creak')
if (!creak) throw new Error('There is no such recipe.')

// 0 is the recipe as it is written, and every number after it is another door.
for (const variation of [0, 1, 2]) {
  const audio = await renderSound(creak.recipe, { variation })
  await writeFile(`door-${variation}.wav`, new Uint8Array(encodeWav(audio, { bitDepth: 24 })))
}

// A recipe is plain data. This one says only what is different from the one in `from`.
const { value: heavy, issues } = readRecipe({
  from: 'door-creak',
  title: 'Heavy door',
  seconds: 3,
  space: 'stone cellar',
})
if (!heavy) throw new Error(issues.map(issueLine).join('\n'))
const audio = await renderSound(heavy)
await writeFile('heavy-door.wav', new Uint8Array(encodeWav(audio, { bitDepth: 24 })))
const { report } = await reportSound(heavy.title, { audio })
console.log(reportText(report))
```

`RECIPES` holds every recipe that ships, each with its `id`, `family` and `recipe`.
`renderSound(recipe, options?)` takes:

- `variation` (0): which take. 0 is the recipe as written.
- `first`: the first variation, already rendered. A later one is brought to its loudness.
- `sampleRate` (48,000, from 8,000 to 192,000).
- `signal` and `sliceMs`, as above.
- `sounds`: a function that gives the samples behind the name in a `recorded` layer.

### A score

A [score](./score.md) is the document an app plays, and it renders without a browser
too. `bounceScore` makes the mix of a score. `renderPiece` gives you no score: a piece
becomes scores on its way to sound, and they are not handed out. Pass the sound of each
clip in `sources`, since the `url` of a source is not loaded here. `decodeWav` from the
main entry reads a WAV file: `decodeWav(new Uint8Array(await readFile('low.wav')).buffer)`.

<!-- example: examples/headless/score.ts -->

```ts
// A score rendered with no page: the document an app would play, with a sound
// for its clips made on the spot, written as a WAV file.

import { writeFile } from 'node:fs/promises'

import {
  createScore,
  defaultStrip,
  encodeWav,
  masterDestination,
  type PlanarAudio,
} from '@kieranklaassen/kkfonie-studio'
import { bounceScore } from '@kieranklaassen/kkfonie-studio/headless'
import '@kieranklaassen/kkfonie-studio/node'

const RATE = 48_000

/** Two seconds of a tone that dies away. */
function tone(hz: number): PlanarAudio {
  const wave = Float32Array.from({ length: 2 * RATE }, (_, i) => {
    return 0.4 * Math.exp(-i / (0.4 * RATE)) * Math.sin((2 * Math.PI * hz * i) / RATE)
  })
  return { channels: [wave], sampleRate: RATE }
}
const sounds: Record<string, PlanarAudio> = { low: tone(220), high: tone(330) }

const score = createScore({ id: 'two-tones', name: 'Two tones' })
score.sources = Object.keys(sounds).map((id) => ({ id }))
score.returns = [
  {
    id: 'hall',
    name: 'Hall',
    destination: masterDestination(),
    strip: defaultStrip(),
    device: { id: 'hall-1', deviceId: 'hall-reverb', params: {}, bypass: false },
  },
]
score.tracks = [
  {
    kind: 'audio',
    id: 'tones',
    name: 'Tones',
    destination: masterDestination(),
    strip: defaultStrip({ sends: [{ target: 'hall', level: 0.4 }] }),
    clips: ['low', 'high', 'low'].map((sourceId, index) => ({
      id: `clip-${index}`,
      sourceId,
      startSec: index * 1.5,
      offsetSec: 0,
      durationSec: 2,
      fadeInSec: 0,
      fadeOutSec: 0.1,
      fadeCurve: 'linear',
      gainDb: 0,
    })),
  },
]

const audio = await bounceScore(score, { durationSec: 7, sources: ({ id }) => sounds[id] })
await writeFile('two-tones.wav', new Uint8Array(encodeWav(audio, { bitDepth: 24 })))
```

| Option                                  | Default               | What it does                                                                                                                                     |
| --------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `durationSec`                           | needed                | How much of the score is rendered                                                                                                                |
| `sampleRate`                            | 48,000                | In Hz                                                                                                                                            |
| `sources`                               | none                  | The samples behind a source. A source with neither samples nor a `url` is silent. One with only a `url` ends the bounce with `NotSupportedError` |
| `seed`                                  | 0                     | What chance is drawn from                                                                                                                        |
| `devices`                               | `seededDevices(seed)` | Where devices come from: every one that ships                                                                                                    |
| `sliceMs`, `signal`, `onProgress(done)` | 12, none, none        | As above. `done` goes from 0 to 1                                                                                                                |

A bounce lines up what comes back from a return with the track that sent to it. In a
browser, `renderScore` gives the same mix with `alignLatency: { sends: true }`, which
is off there unless you ask for it.

Other ways to render without a browser:

- `renderOffline` with `createContext: headlessContext()`.
- `renderScore` with `renderer: { devices: seededDevices(0), resolveSource }`: the
  devices that ship, and a function that gives an `AudioBuffer` for each source.
- `new HeadlessContext({ numberOfChannels, length, sampleRate })`, the offline context
  under all of this, for graphs of your own with the nodes the engine makes.
- [`renderPatch`](./factory.md#rendering-without-an-audio-context) from `./dsp`, for one
  instrument with its effects.

### The tools as functions

<!-- example: examples/headless/tools.ts -->

```ts
// The tools as functions of a program: the same calls as from a terminal, with
// the same words in answer.

import { homedir } from 'node:os'
import { join } from 'node:path'

import { callTool, HEADLESS_TOOLS } from '@kieranklaassen/kkfonie-studio/headless'
import { nodeHost } from '@kieranklaassen/kkfonie-studio/node'

// What is made is kept under `out`. A call waits for as long as its work takes.
const host = await nodeHost({ out: join(homedir(), 'live-mix'), waitMs: Infinity })

async function call(name: string, sent: Record<string, unknown>) {
  const tool = HEADLESS_TOOLS.find((each) => each.name === name)
  if (!tool) throw new Error(`There is no tool called ${name}.`)
  const answer = await callTool(tool, sent, host, {
    onProgress: (done, said) => console.error(`${Math.round(done * 100)}%  ${said}`),
  })
  // A call that did not do what was asked says why, and what to send instead.
  if (answer.failed) throw new Error(answer.text)
  return answer
}

try {
  const found = await call('find_sounds', { text: 'frozen lake', kind: 'recipe', limit: 1 })
  console.log(found.text)
  const made = await call('make_sound', { from: 'ice-lake', change: { seconds: 6 } })
  console.log(made.text)
  // The same for a program: its name, where its files are, and all that was measured.
  console.log(made.data?.name, made.data?.files)
} finally {
  await host.close()
}
```

`callTool(tool, sent, host, { signal, onProgress, onKept })` rejects only when `signal`
ends the call. Anything else that goes wrong is an answer with `failed: true` and a text
that says what to send instead. `data` holds the same for a program: the name, the files
and the whole report. `onKept` gets the name of the draft that what you sent is kept
as, before anything is made. If making it fails after that, the answer names the draft too.

`nodeHost(options)` is what the tools run on, on a computer:

| Option   | Default                          | What it does                                                                                |
| -------- | -------------------------------- | ------------------------------------------------------------------------------------------- |
| `out`    | needed                           | The folder where what is made is kept                                                       |
| `waitMs` | 40,000                           | How long a call waits for its work before it answers how far it is. `Infinity` for no limit |
| `home`   | `LIVE_MIX_HOME` or `~/.live-mix` | Where the library of your own sounds is kept, and the [records](#what-is-kept-and-where)    |
| `ffmpeg` | looked for                       | The full path of ffmpeg, or `null` to start no other program                                |
| `pool`   | one thread per core              | The options of its `Pool`                                                                   |
| `cwd`    | the folder it was started in     | Where a file path that is not written in full starts from                                   |

It starts no thread, makes no folder and opens no library until one is needed.
`await host.close()` ends everything it runs.

In a browser there is no `nodeHost`. A host of your own takes `workers: inline`,
`held: new HeldRenders()`, `works: memoryWorks()`, which keeps what is made in memory, and
`making: new Making()`. Add `records: memoryRecords()` to keep profiles, verdicts and
rejections for as long as it runs. Without `records`, `make_profile` and `keep_verdict`
answer that nothing can be kept.

To keep records somewhere else, write an object of the type `Records`. Its `all` skips each record it cannot read and passes an `Unread` for it to the function it is given, so that an answer can say what does not count. An `Unread` has the `path` of the record and `why` it cannot be read: `newer` (a later kkfonie-studio wrote it), `broken` (it was cut off or is no record) or `closed` (the program may not open it). `where` is optional. It gives the path of a record by its kind and name, so an answer can name the record that cannot be read, and say nothing of one that counts anyway, such as a rejection the library also has. `list` is optional too. It names each record of a kind without reading it, so that `keep_verdict` reads what was said before once instead of twice. If other programs keep records in the same place, give it `alone`: it runs what it is given while no other program does the same, so a record that is read, changed and written back loses nothing, and one that comes twice is kept once.

A `library` of your own has the type `ToolLibrary`. It can leave out `roots` (its
folders, without counting what is in them), `rejected` (what it keeps as turned down),
`allowed` (what a person said may be used, which keeps it from going when a model turns
down an instrument that plays it) and `known` (the id of the sound at a place, so that
what is cut out of a recording goes with it when that is turned down). `bake_game_audio`
writes files, so it needs `games`, of the type `Games`: a folder per game that reads,
writes and removes files, and packs sound. Without it that tool answers that nothing is
written to disk. A rehearsal works without it.

## Three ways in, one list of tools

| Way in        | How a tool is called                                 | Page               |
| ------------- | ---------------------------------------------------- | ------------------ |
| A terminal    | `kkfonie-studio make-music first-light.json`         | [mcp.md](./mcp.md) |
| Code          | `callTool(tool, sent, host)` out of `HEADLESS_TOOLS` | above              |
| An MCP client | `tools/call` with the name `make_music`              | [mcp.md](./mcp.md) |

All three run the same tools and answer with the same words. Tool names have
underscores. In a terminal you can use dashes as well.

| Tool                  | What it does                                            | What it touches                                                                                                                                                        |
| --------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `music_guide`         | Tells how it is done, page by page. Start here          | Reads its own pages                                                                                                                                                    |
| `find_sounds`         | Finds sounds by plain words                             | Reads                                                                                                                                                                  |
| `sound_folders`       | Tells what is in your own folders                       | Reads                                                                                                                                                                  |
| `describe_sounds`     | Tells all that is known of up to six sounds             | Reads                                                                                                                                                                  |
| `try_sounds`          | Plays up to six sounds through one passage, in one file | Reads files the call names. Writes to the output folder                                                                                                                |
| `add_sounds`          | Adds a folder of sounds to the library                  | Reads the folder the call names. Writes the library's own files                                                                                                        |
| `fetch_sounds`        | Downloads a sound or a library from a link              | Goes to the network. Writes what it fetched under the output folder, and the library's own files                                                                       |
| `label_sound`         | Says what a sound is, where the library has it wrong    | Writes the library's own files, and the records when an instrument is turned down or offered again                                                                     |
| `make_instrument`     | Makes an instrument or a kit out of recordings          | Reads recordings of the library. Writes the library's own files                                                                                                        |
| `make_music`          | Makes a piece                                           | Reads files the piece names. Writes to the output folder, and to the records which recordings it is read beside                                                        |
| `make_sound`          | Makes a sound effect                                    | Reads files the recipe names. Writes to the output folder                                                                                                              |
| `rehearse_game_audio` | Plays the sound of a game before there is a game        | Reads files the bank names. Writes to the output folder                                                                                                                |
| `bake_game_audio`     | Makes the files a game ships                            | Reads files the bank names. Writes to `game_audio` in the output folder, and updates what it made there before. With `tidy` it removes what it made, and nothing plays |
| `measure_audio`       | Measures a sound that already exists                    | Reads a file the call names. Keeps nothing                                                                                                                             |
| `read_notes`          | Reads the notes of a piece, a sound or a file           | Reads a file the call names. Writes a MIDI file to the output folder                                                                                                   |
| `make_profile`        | Measures recordings, to read a piece beside them        | Reads files the call names, or the files in a folder it names. Writes their figures to the records, and deletes them there                                             |
| `make_reel`           | Cuts out the seconds a report is in doubt about         | Reads a file the call names. Writes to the output folder, and what each place in it is to the records                                                                  |
| `keep_verdict`        | Keeps what a person said of what they heard             | Writes to the records, and to the library's own files when a sound in it is rejected or offered again                                                                  |

Each tool says what it does in its `reach`: `read`, `write`, `open` (it also reads a
place on the computer that the call names) or `reach` (it goes to the network). No tool
changes or deletes a file it did not make. The records are
[kept apart](#what-is-kept-and-where) from the output folder.

An argument a tool does not have is refused, with the nearest one it has.
`kkfonie-studio help make-music` prints what a tool does and takes.

A nickname such as "the foggy one" is never taken as a name. The answer says nothing
has that name, and lists up to three things made here with one of its words in their
title: `foggy-pier@12`, `reel-of-foggy-pier`.

### `music_guide`

| Input of `music_guide` | What it is                                                                      |
| ---------------------- | ------------------------------------------------------------------------------- |
| `topic`                | The page to read. Without it you get the first page, which names all the others |

### `make_music` and `make_sound`

| Input of `make_music` and `make_sound` | What it is                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `piece`, `sound`                       | A whole new document: `piece` for `make_music`, `sound` for `make_sound`. It is kept under its `title`                                                                                                                                                                                                                                        |
| `from`                                 | The name of one that was made. For `make_sound` also the id of a recipe that ships                                                                                                                                                                                                                                                            |
| `change`                               | What is different from the one in `from`. `null` removes a field. Everything made before stays, and the change is the next version                                                                                                                                                                                                            |
| `check`                                | `true` tells what is wrong and what it comes to, and makes nothing. For a piece it also tells [which notes do not go together](./report.md#whether-the-notes-go-together). What was checked is kept as a draft. With the name of a made one and no change, it checks that document again with what the program knows today, and keeps nothing |
| `picture`                              | `true` sends the picture with the answer, to a client that shows pictures. A terminal shows none. The picture is kept beside the sound either way                                                                                                                                                                                             |
| `stop`                                 | `true` stops making the one in `from`                                                                                                                                                                                                                                                                                                         |
| `profile`                              | For `make_music`. The name of recordings that `make_profile` measured: the report says how the piece lies [beside them](./report.md#beside-recordings) instead of beside an even mix, and so does every later version. `"none"` ends that                                                                                                     |

Once you have made something from a recipe, `from` means what you made:
`make-sound from=owl` makes `owl@1` from the recipe, and a change to `owl` after that is
a change to `owl@1`. To start from the recipe again, send a whole new document:
`sound='{"from":"owl"}'`.

A change can start from an older version, as `from=first-light@1`. Then nothing changed
since is in it, and the answer begins by saying so.

A document with mistakes is not made. All of them are told at once, and it is kept as a
draft, so the next call only has to send the fix:

```sh
kkfonie-studio make-music from=first-light change='{"tempo":84,"parts":{"bass":{"sond":"string-bass"}}}'
```

```
Nothing was made: one thing is wrong.
- parts.bass.sond: there is no "sond" here. Nearest: sound, send.

filled in or mended:
- sections.B.play.drums.steps: 1 bar of kick, brush and hat repeats to fill 4

It is kept as first-light@draft. Send only what puts it right, and null for a field that should not be there: {"from": "first-light@draft", "change": {…}}
```

An answer lists up to 24 mistakes and 12 mends, and says how many more there are. The
same thing in several parts or bars is one line: `sections.A.play.keys, bars 2 and 4: …`.
`checkPiece` in code gives up to 60 of each.

A command waits as long as its work takes. A call to the server waits 40 seconds, then
answers how far it is while the work goes on. `{"from": "first-light@draft"}` with nothing
else waits for the rest ([more](./mcp.md#calls-that-take-longer-than-a-client-waits)).

The `sound` of a part is looked for in this order:

1. An instrument that ships or a preset of the factory bank, by id or name:
   `felt-piano`, `ember-tine-keys`.
2. A file by its path: `~/…`, `/…`, `./…` or `C:\…`.
3. A piece or sound effect made here. A piece needs its version, as in `first-light@1`.
   A title alone, `First light`, means the newest sound effect with that title.
4. A recipe that ships, by id: `door-creak`.
5. An instrument made with `make_instrument`, by its name or a version:
   `attic machine@1`. One drum of such a kit, `attic machine/closed hat`, is answered with
   a row of its steps.
6. A sound of the library, by its id, its name or the name of any of its files.
7. A file by its name alone, such as `kick.wav`, in the folder the program was started in.
8. An instrument with one of its presets, as in `felt-piano: Bare`, or a preset of a
   [pack](./factory.md#packs) by id. A preset name alone is read as plain words. A
   `preset` field beside the name wins.
9. A name that ships with one slip: a letter wrong, missing or extra, or two swapped, as
   in `ladder-bas`. A slip in the first letter, or in a short name that could be another
   word, is refused.
10. Plain words. The nearest library sound wins if it is near enough, then the nearest
    recipe, then an instrument. In a part, `soft crash` is a cymbal. In a sound effect or a
    part with the role `texture`, `car crash` is the car. The id of an effect, such as
    `tape`, is refused.

What was taken is written into the kept document, and the answer says so when the name
was not exact. A refused name comes with the nearest names, and you can write any of them
in its place. In a `recorded` layer of a sound effect, and in a game bank, a name is never
read as plain words.

### `measure_audio`

| Input of `measure_audio` | What it is                                                                                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `of`                     | Needed. Something made here (`first-light@2`, or `deep-snow@1-3` for a third variation), a sound of the library, or a file by its path                                                                 |
| `against`                | Another sound, named the same way. The report says what differs                                                                                                                                        |
| `from`, `to`             | A stretch in seconds. With `against`, the same stretch of both. A file longer than ten minutes is measured this way                                                                                    |
| `picture`                | `true` sends the picture with the answer, as above                                                                                                                                                     |
| `profile`                | What it is read beside, this once: recordings by their name in `make_profile`, or `"none"` for an even mix. Unless given, a piece is read beside what it goes by, which `profile` of `make_music` sets |

Something made here is answered with the report it was kept with, unless you ask for a
stretch or one variation. Of a file with more than two channels the first two are
measured.

### `read_notes`

| Input of `read_notes` | What it is                                                                                                                  |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `of`                  | Needed. A piece made here (`first-light@2`, or `first-light` for the newest), a sound of the library, or a file by its path |
| `part`                | One part of a piece by name, with all its notes                                                                             |
| `section`             | One section of a piece by name                                                                                              |

It answers with the notes, chords and drum strokes by bars and beats, in the
[notation of a piece](./pieces.md#the-text-of-notes), and the path of a MIDI file of
them. It makes no sound:

```sh
kkfonie-studio read-notes of=first-light section=B
```

```
This is first-light@2 ("First light"), a piece that was made here.
midi: /home/you/songs/live-mix/first-light/first-light@2.mid

"First light" is 0:25 long: 8 bars at 76 BPM in G major.

tune (Felt Piano): written, 24 notes, E4 to F#5.
keys (Tine): made of the chords, 16 notes, E3 to C5.
bass (String Bass): made of the chords, 8 notes, E1 to D2.
drums (Drum Kit): written, 32 strokes: 16 of closed hat, 8 of kick and 8 of brush.

Keys of which nothing is said sound their own note alone, struck once. A row that is shorter than its section comes again.

B, bars 5 to 8
chords as written: Gmaj9 | Em9 | Cmaj7 | D9sus4
tune: r:1 B4:0.5 D5:0.5 F#5:1.5 E5:0.5 | D5:2 r:0.5 B4:0.5 G4:1 | r:1 E4:0.5 G4:0.5 B4:1.5 A4:0.5 | A4:3 r:1
keys: [G3 B3 F#4 A4]:4 | [E3 D4 F#4 G4]:4 | [E3 C4 G4 B4]:4 | [E3 D4 G4 C5]:4
bass: G1:4 | E1:4 | C2:4 | D2:4
drums kick: x... .... ..x. ....
drums closed hat: ..x. ..x. ..x. ..x.
drums brush: .... x... .... x...
```

Bars like earlier ones are named, not repeated. Only drums say how hard each stroke is. A
draft is refused, and so is a
[blind reel](./report.md#one-place-that-was-spoilt-on-purpose).

The notes of a recording are listened for, and that can be wrong. Each answer says how
sure it is, in percent. It is right far more often on a single instrument than on a
singer, a band or noise, and in a drum loop a stroke often gets the wrong name. When each
note of a library sound stands alone, the answer gives the `make_instrument` call that
makes an instrument of it.

When a piece only lets such a take run, with `{"hold": true}` or in cut stretches,
`make_music` gives that call as a numbered line too. It does the same when a beat stops
before the piece is half over and never comes back: a part only plays in the sections
whose `play` has it. To go on without it, write `"off"` or a rest for that part.

The MIDI file has a track per part, and one with the tempo, meter, key and sections. It
starts where the sound starts. A pedal is controller 64. Drums are on the drum channel.
Notes are whole keys, however a part is tuned. The sounds and the mix are not in it.

### `find_sounds`

| Input of `find_sounds` | What it is                                                                                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `text`                 | What it should be, in plain words: `dusty break`, `huge dark hall`. A tempo or key in it counts as that of the piece                                                         |
| `kind`                 | `instrument` (plays notes or drums), `loop` (goes round or on), `one-shot` (is played once), `effect` (a device a part goes through) or `recipe` (a sound effect that ships) |
| `from`                 | `library`, `built-in` or `made`: only your own, only what ships, or only what was made here, newest first                                                                    |
| `in`                   | A folder of the library, by its path or its name alone                                                                                                                       |
| `tempo`                | Of the piece it is for, 20 to 300. Each loop is told with what has to be done to it, and what needs the least comes first                                                    |
| `key`                  | Of the piece it is for: `D minor`, `F# dorian`                                                                                                                               |
| `seconds`              | How long it may last: the least and the most, `[0.5, 4]`, or one number for about that long, from three quarters of it to four thirds                                        |
| `like`                 | A sound of the library: finds others, the most alike first                                                                                                                   |
| `limit`                | 1 to 40, 8 unless given                                                                                                                                                      |

You need at least one of them besides `limit`. `in`, `like` and `from=library` ask for
your own sounds, so they do not go with `effect`, `recipe` or `built-in`. With
`from=made` only `text` and `limit` are allowed. How words are read is on
[sound-library.md](./sound-library.md#search-in-plain-words).

A search lists sound effects made here, and no pieces. The first line says what is
missing from what you asked for, such as `There is no "harp" in the library.`, and a
field that leaves out matches is named: `"kind" leaves out 4 more that fit.`

With `kind=loop` you also get ambiences, textures and noises of four seconds or more, which
go on without a beat. With a `key`, a single note is told as `goes into any key`. With a
`tempo`, a loop that fits only at half or double tempo comes after those within 15 percent
of it, and before those that need more.

Each match is one line. For what ships, that line also says what matters when you write
for it. An instrument has its range, and so does a sound effect a tune can play:
`plays D2 to D6`. A note outside it is refused. The line says a sound comes in slowly from
0.15 s, that it rings on from 1 s, and that it is dark or bright only when a chord on it
sits below 300 Hz or above 1,000 Hz, and never of a bass. For effects it says how much
louder or quieter they make a sound, from 2 dB. `describe_sounds` has the rest.

### `describe_sounds`

| Input of `describe_sounds` | What it is                                                                                                                                                                             |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sounds`                   | Needed. A list of one to six, each by id or name. A preset stands after its device: `tape: Hot glue`. In a terminal one name can stand by itself: `kkfonie-studio describe-sounds owl` |
| `tempo`                    | Of the piece they are for, 20 to 300. It tells how a loop comes to it                                                                                                                  |
| `key`                      | Of the piece they are for                                                                                                                                                              |

For an instrument or an effect it lists every control with its range, its default and
what it does, and every preset. When the keys of an instrument are not equally loud, it
says how far apart they are, and which:

```sh
kkfonie-studio describe-sounds sounds='["felt-piano","delay"]'
```

For everything that ships it also gives what was measured: loudness, where the sound is
centred, how fast it comes in and how long it rings. For a recipe or a
[ready chain](./pieces.md#a-chain-by-name) it shows what it is made of, for something made
here its versions and document, and for your own sounds all that is known and who says so.
For anything turned down it says [why](./report.md#left-out-of-every-search).

### The two for a game

`rehearse_game_audio` plays all the sound of a game with a script of what happens in it,
and `bake_game_audio` makes the files the game ships. Their inputs and answers are in
[game-audio.md](./game-audio.md#bake-and-rehearse).

### The four for listening

A report is measured, and a person listens. These four tools go between the two, and
[report.md](./report.md) has them in full.

| Tool           | Its input                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `try_sounds`   | `sounds` (needed): one to six, each named as a part names its sound. `as`: the role they are heard in, that of the first unless given. `tempo` and `key`: what loops are fitted to. `title`: what it is kept under                                                                                                                                                                                                                                                                       |
| `make_profile` | `name`: what the person calls that music. `of`: the recordings, each named as in `measure_audio`, or a folder for those in it. `add: true` adds them to what is kept under that name. `forget: true` removes what `of` names, or all of it without `of`. With no inputs a call lists all profiles                                                                                                                                                                                        |
| `make_reel`    | `of` (needed): named as in `measure_audio`. `only`: a list of report codes to ask about, each with or without a part or section after it, and all not yet answered unless given. With a section it is asked about only there: `low_thirds A`. `seconds`: about how long the file is, 25 unless given. `blind`: whether one place in it is spoilt on purpose, which every fourth reel has unless given                                                                                    |
| `keep_verdict` | `of`: what they heard. `said`: their own words. `liked`, `wrong` and `fine`: lists of what they liked, what was wrong and what was not. `yes`, `no` and `unsure`: places of a reel by number, the last for those they cannot tell. `reject`: sounds no search should offer again, with `whole` for all of a `series`, `folder` or `instrument`, and `allow` to take that back. With `of` alone it tells all that was said of that one, and with no inputs how often the report was right |

Choose between sounds like this:

```sh
kkfonie-studio try-sounds sounds='["felt-piano","tine-piano: Soft suitcase","organ"]' as=chords
```

It writes one file in which each sound plays the same four bars, equally loud, after as
many ticks as its number. The person answers by number. Here the third is never offered
again:

```sh
kkfonie-studio keep-verdict of=trial-of-chords@1 said="the second, and never that organ" liked='["2"]' reject='["3"]'
```

A name without a version tells all that was said of each of its versions:

```sh
kkfonie-studio keep-verdict of=rainy-window
```

### The five for your own sounds

[sound-library.md](./sound-library.md) has these in full.

| Tool              | Its input                                                                                                                                                                                                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sound_folders`   | `in`: a folder or a pack, or nothing for all of them                                                                                                                                                                                                                                                 |
| `add_sounds`      | `folder` (needed), and `forget: true` to take it out of the library again                                                                                                                                                                                                                            |
| `fetch_sounds`    | `link` and `name` (both needed), `library: true` for an archive, `page` and `credit` for makers who want to be named. `stop: true` ends a download that is running                                                                                                                                   |
| `label_sound`     | `sound` (needed), and any of `name`, `family`, `loop`, `tempo`, `beats`, `key`, `note`, `tags`, `untag` and `rejected`, which says why a sound should not be used again. `person: true` when a person said it                                                                                        |
| `make_instrument` | One of `drums`, `notes`, `of` and `from`, with a `name` for a new one. `stops` says which drums end which, `loop: false` keeps held notes from looping, `change` says what differs from the one in `from`, and `check: true` keeps nothing. [What each takes](./sound-library.md#made-with-one-call) |

## What is kept, and where

A command keeps what it makes in `live-mix` in the folder you typed it in, and the
server in `~/live-mix`. `--out` names another folder.

```
live-mix/
  first-light/
    first-light@1.wav     the sound, 24 bit
    first-light@1.png     its picture
    first-light@1.mid     its notes, for a program that music is written with
    first-light@1.json    what it was made from, and what was measured
    first-light@2.wav
    …
  deep-snow/
    deep-snow@1-1.wav     a sound effect of three variations
    deep-snow@1-2.wav
    deep-snow@1-3.wav
    deep-snow@1.png       the picture and the report are of the first
    deep-snow@1.json
  reel-of-first-light/    the seconds in doubt of a piece, from make_reel
    reel-of-first-light@1.wav
    …
  trial-of-chords/        sounds side by side, from try_sounds
    …
  mountain-hut/           the sound of a game, from rehearse_game_audio
    mountain-hut@1.wav
    …
  game_audio/             what a game ships, from bake_game_audio
    mountain-hut/
      bank.json
      how-to-play.md        the code that plays it
      …
  .drafts/
    first-light@draft.json    what was sent last: wrong, only checked, or to be made
  Notes read/             MIDI files of recordings, from read_notes
    …
  Fetched sounds/         what fetch_sounds got
  Fetched libraries/
```

- A name is the title in lower case, with dashes: "First light" is `first-light`, 48
  letters at most. When a piece and a sound effect have the same title, the later one is
  `first-light-2`.
- A version is a number after `@`. `first-light@2` is the second, `first-light` alone
  the newest, `first-light@draft` the draft, and `deep-snow@1-3` one variation. There is
  one draft per name.
- Nothing is overwritten, also when several programs write to one folder at once. Only
  `game_audio` has one folder per title, where a bake overwrites what an earlier bake made.
- The same document is not made twice, unless the program is another build or a
  recording in it changed.
- The same document gives the same file, to the byte, with one thread or many. All chance
  comes from the `seed` in the document.
- To throw something away, delete its files. While the JSON file is there, the version is
  there. A sound effect whose WAV file is gone is made again when something plays it. A
  piece is not: whatever plays it is refused until its file is back.

Instruments made with `make_instrument` are kept
[beside the library](./sound-library.md#where-it-is-kept-and-how-to-throw-it-away)
instead, so a piece finds them wherever it is made.

The JSON file holds `format` (1), `liveMix` (the version and build that made it), `kind`
(`piece`, `sound`, `rehearsal`, `reel` or `trial`), `name`, `from` (what it was changed
from), `made` (when), `title`, `variations`, `recordings` (what tells each recording in it
from any other), `document` and `report`. It can be 64 MB at most. A new draft sent beside
the name of a version has that name in `against`.

What a person said, and what was measured of their recordings, are records. They are kept
beside the library in `~/.live-mix`, or in the folder `LIVE_MIX_HOME` names, and not in
the output folder, since others may read that one:

| Folder       | What it has                                                                                         |
| ------------ | --------------------------------------------------------------------------------------------------- |
| `profiles`   | The figures of recordings a piece is read beside ([which](./report.md#what-is-kept-of-a-recording)) |
| `beside`     | Which of them each piece goes by                                                                    |
| `verdicts`   | What was said of what was made, beside what its report said ([more](./report.md#where-it-is-kept))  |
| `rejections` | What should not be offered again, and why ([more](./report.md#where-a-rejection-is-kept))           |
| `reels`      | What each place of a reel is, which a blind reel does not tell                                      |

Each record is a JSON file of its own, which you can read, copy to another computer or
delete. Verdicts can be copied into a home that has none yet; two homes cannot be merged.
Several programs can write records at once: the one that writes holds `records.lock`
beside these folders for up to a minute. Computers that share a home need clocks within a
minute of each other.

A record that cannot be read does not count, and nothing stops for it. The answer says in
one line how many do not count, where the first one is and what to do. A record that a
newer kkfonie-studio wrote, or that the program may not open, is never overwritten.

The picture shows, from the top, the sections with their bars, the notes of every part
(darker is harder, with a grey line while the pedal is down), the wave, and the spectrum
over time.

## The report

What it rests on and how far you can trust it is on [report.md](./report.md). These are
its lines:

| Line                              | What it says                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `whole`                           | Loudness in LUFS, and for a sound, a take or a game its loudest moment over 50 ms and over 400 ms. The highest peak between samples in dBTP, how far peaks were held down or `none`, how far the soft stretches lie under the loud ones (range), and how strong the sides are beside the middle                                                                                                                                                                                                                                                                                                                                                                                                         |
| `lift`                            | How much less the loudest two seconds stand over the rest since the peaks were held down (`liftLost` in the report), when that is [1.5 dB or more](./report.md#what-being-loud-takes-from-a-big-section), and what gives it back                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `mix`                             | What the whole goes through: a [ready chain](./pieces.md#a-chain-by-name) by name, or the effects one by one, with each setting that is turned, over the whole or by section, and an `into` that differs from the chain's. No line when there is nothing                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `balance`                         | How far each band lies over or under an even mix that is as loud. An even mix falls 4.5 dB per octave. The bands begin at 20, 60, 250, 500, 2,000, 4,000 and 10,000 Hz                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `between the strokes`             | How far 250 to 2,500 Hz falls between drum strokes, section by section ([more](./report.md#how-much-is-left-between-the-strokes)). Shown where chords with a figure lie over drums that repeat                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `kick over`                       | How far the kick stands over what the others play between its strokes, from 30 to 120 Hz, before the group and mix effects ([more](./report.md#the-kick-over-the-bass-and-what-a-small-speaker-leaves))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `on a small speaker`              | What a phone speaker loses nearly all of: a section, or a bass line nobody plays higher                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| sections                          | How many bars each has, where it begins, how loud it is, how many notes a bar, and who plays. When one moment is more than 1.5 dB louder than another, it gives the two furthest apart, in order: `-22.0 to -14.5`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| parts                             | What plays each part and its role, how loud it is, by how much [its ticks peak over the rest](./report.md#what-a-tick-is-told-by), and whether it is `clear`, `behind`, `faint` or `not` heard beside the others. Then how many notes it plays, or how many pieces of a recording and [how many begin inside a phrase](./report.md#pieces-that-begin-inside-a-phrase), its range (`what`), and in how many bars, and how many of those differ (`bars`). Under a part with the sustain pedal: on which beats it comes up, from 0: `pedal: up on beats 0, 4 and 6 in A`. Under a kit whose kick a move retunes: [what it rings on](./report.md#what-the-kick-rings-on): `kick rings on: F1 in A, G1 in B` |
| parts by section                  | How loud each part is in each section, in dB beside the whole. When that moves, it is told the same way: `-12 to -3`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `notes heard`                     | How often each of the twelve notes sounds, in percent of the time, from C up, and which lie outside the key. It is heard in the finished sound, not read from the document. A drum counts only when it rings on one low note. Notes under 1 percent are left out                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `over time`                       | For a sound of 2 s or more that is not a piece: how loud it is in each of twelve stretches, or each second when it is shorter than 12 s                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `since`                           | What differs from the version it was changed from                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `to be said wherever it is heard` | The credits of the recordings in it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

An instrument is named with its preset, as in `ladder-bass: Sequence bass`.
[A person's no](./report.md#left-out-of-every-search) to that name turns down that preset
alone, and a no to `ladder-bass` all its presets. `since` names everything that differs in
what was written and every figure that moved by more than
[a little](./report.md#what-is-different-since-the-version-before), and ends with
`no other figure moved by much`.

A problem has a code, what was measured, [when it is heard](./report.md#when-it-is-heard),
and where there is one, a change that answers it:

| Code              | What is wrong                                                                         |
| ----------------- | ------------------------------------------------------------------------------------- |
| `silent`          | Nothing is heard in it at all                                                         |
| `silent_part`     | A part plays and is not heard: with its spaces it lies over 35 dB under the whole     |
| `hidden_part`     | A part is covered by others that play in its place at the same time                   |
| `far_part`        | Moves or stepping back take 15 dB or more from a part most of the time                |
| `crowded_low_end` | A part is as strong as the bass, down where the bass is                               |
| `empty_section`   | One silence of more than 3 s takes up more than half of a section                     |
| `loudness_missed` | It is more than 1 dB from the loudness that was asked for                             |
| `clipped`         | A sound is cut off flat at full scale                                                 |
| `cut_ending`      | A sound stops while it is still loud                                                  |
| `one_sided`       | One of its two sides lies 6 dB or more under the other                                |
| `clash`           | Notes of two parts are a half step apart, and the music has no reason for it          |
| `clash_in_part`   | Two low notes of one part are a half step apart                                       |
| `chord_rings_on`  | A low note of the chord before is still louder than the new note beside it            |
| `overtone_clash`  | An overtone of a low note is as loud as a note of another part, a half step beside it |
| `out_of_tune`     | A part, or one of its notes, lies 15 cents or more beside the others                  |
| `tone_outside`    | A note is held for a beat or longer that neither the chord nor the scale has          |
| `unwritten_notes` | An instrument sounds other notes than are written, or a second note with each         |
| `gone_in_mono`    | Half of what a part plays, or all of the sound, is 6 dB softer out of one speaker     |

The last eight apply to a piece, and to sounds that `try_sounds` plays in one.
`gone_in_mono` applies to [any other sound](./report.md#what-lies-on-one-side) as well. For
a piece they are told [before rendering and after](./report.md#whether-the-notes-go-together),
with the two notes, the bar, the beat and what would fix it.

A remark is no problem, since it can be on purpose:

- Notes: `wrong_notes` (outside the chord and the key), `rubbing_notes`, `low_thirds`,
  `drum_off_key` (a drum that [rings at notes of its own](./report.md#a-drum-that-rings-at-notes-of-its-own)
  does so outside the key), `muddy_pedal` (notes under C3 that the pedal lets ring into
  another harmony), `close_tones` (two notes a half step apart that are likely meant, with
  the reason), `low_note_stops` (the last chord [loses its low note](./report.md#whether-the-last-chord-keeps-its-low-note)
  before the rest).
- Playing: `struck_at_once` and `one_touch` (signs that [no hand plays it](./report.md#whether-a-hand-plays-it)),
  `no_figure` (over repeating drums [the chords never repeat](./report.md#whether-the-chords-go-round)),
  `bare` (over such drums [hardly anybody joins](./report.md#whether-anybody-joins-them)).
- Sound: `limited` (peaks held down by more than 6 dB), `too_peaky` (beside recordings
  only: its peaks are too high for how dense it is), `lopsided`, `dark` (not said of some
  sounds alone, such as a solo piano), `dry` (no room and no delay anywhere), `wet` (its
  rooms [ring into what comes next](./report.md#whether-the-rooms-ring-on-into-what-comes-next)),
  `clean` (nothing roughens it or holds it together), `narrow`, `over_full_scale`.
- Form: `one_loudness`, `all_play`, `same_again`, `one_bar` (for drums only when nothing
  changes in any of them), `silence_before`, `silence_inside`, `sudden_end` (falling from
  20 to 40 dB under the whole takes less than half a second, as at the end of a straight
  fade shorter than five seconds).
- Heard at once ([more](./report.md#what-is-heard-at-once)): `ringing_stroke` (a tick at
  one pitch), `held_noise` (rain or hiss that never stops), `off_the_beat` (a take that
  stumbles over the beat of a drum, or [two parts](./report.md#two-parts-that-do-not-come-together)
  that do not come together), `hollow` (between the strokes of a groove
  [the middle falls away](./report.md#how-much-is-left-between-the-strokes)) and
  `bare_tone` (a tune from C5 up [with almost no overtones](./report.md#whether-a-tune-has-overtones)).

A report with no problem and one of the five heard at once, `no_figure` or `bare` says so in its first
line, and asks for an answer in its last. The codes stand in the line above the remarks,
so a person's answer can name them.

The text tells three problems and three remarks in full, and only names the rest. All of
them are under `report` in the `.json` beside the file.

No problems means nothing this looks for was found. It does not mean the piece is good.
What nobody looked at is in `unseen` ([what that can be](./report.md#what-was-not-looked-at)).

Five more codes belong to [a rehearsal](./game-audio.md#bake-and-rehearse) only.

## How it renders

- The engine builds the same nodes it builds in a browser, on `HeadlessContext`, an
  offline context that works through the graph 128 frames at a time. The devices are the
  same WebAssembly modules. Measuring uses WebAssembly with SIMD, so in a browser it needs
  Safari 16.4 or later.
- Each part renders on its own worker thread, one per core. The mix is made on the
  calling thread. `--threads 1` or no `Pool` gives the same samples.
- A server, or a program that passes the same `HeldRenders`, renders only the part that
  changed and mixes again ([in a game](./game-audio.md#a-second-round)). A command starts
  fresh each time.
- 48,000 Hz and 24 bit, with dither. From code you can ask for any rate, and 16, 24 or 32
  bit.
- -14 LUFS with peaks under -1 dBTP, unless `mix.loudness` and `mix.peak` say otherwise.
  When the peaks are too high, a limiter holds them down by up to 12 dB, so
  [a big section](./report.md#what-being-loud-takes-from-a-big-section) stays big. More
  than 1 dB off the target gives `loudness_missed`. A
  [ready chain](./pieces.md#a-chain-by-name) leaves the limiter less to do.
- What still rings at the end rings out. A piece that loops has its tail laid over its
  start.

## Beside a browser

`browser-tests/specs/headless.spec.ts` renders small graphs and a score in Chromium and
here. The difference lies at least 100 dB under the sound for gains, pans, delays and
worklets, 80 dB for filters, rooms and a whole score, and 40 dB for oscillators,
compressors and oversampled curves. Three differences remain:

- A lane on a control of a WebAssembly device moves it smoothly here. In a browser's
  offline render the control stays where the last message put it.
- Chromium drops the tail of a two-channel filter once its source has ended. Here it rings
  until nothing is left.
- In a graph of your own on `HeadlessContext`, once its input has ended, a two-channel
  panner, delay or convolver still counts as two channels here and as one in Chromium. A
  mono sound into such a panner is then 3 dB louder here.

## Speed and memory

Measured on a Linux container with 4 processors and Node 22, while other work kept it busy:

| What                                             | Time                                     | Memory at most                     |
| ------------------------------------------------ | ---------------------------------------- | ---------------------------------- |
| Installing from GitHub, with the build           | about 90 s                               | 1.9 GB, 1.5 GB of it for the build |
| "First light": 26 s, 4 parts                     | 4.3 to 4.6 s, with 7 s of processor time | 698 MB, 385 MB with one thread     |
| A piece of 3 minutes with 8 parts                | 22 to 23 s, with 41 s of processor time  | 1.5 GB                             |
| A piece of 2:24 with 14 parts made of recordings | one to three minutes                     | not measured                       |
| A sound effect that loops for 120 s              | not measured                             | 584 MB                             |

The 3-minute piece is in `scripts/measure-headless.mjs`. Each part is kept in two
channels, so a mono bass takes as much memory as a stereo piano.

## What it cannot do

- A piece lasts ten minutes at most and has at most 32 parts. Other limits are on
  [pieces](./pieces.md#limits) and [sound recipes](./sound-recipes.md#limits).
- It measures and does not listen. It cannot tell whether a tune is good.
- It writes WAV files only. Use another program to convert them.
- It hosts no VST or AU plug-ins. That needs the [native host](./native.md).
- It was tried on Linux and on an Apple M4 with macOS. It was not tried on Windows, or on a
  computer with less than 14 GB of memory.
