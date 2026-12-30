# Agent-authored scores

A language model writes a guided breathing session as JSON, a `SessionScript`.
The library checks it, picks music for it, places the voice cues and the
ducking, and compiles it to a [score](./score.md). The same score plays live
or renders to a WAV file. The library never calls a model itself.

```ts
import {
  AgentController,
  compileScript,
  loadScore,
  parseSessionScript,
  renderScriptToWav,
  scriptTools,
} from '@kieranklaassen/kkfonie-studio'

// library: AgentTrack[] ({ id, title, intensity, camelot, durationSec, url })
const script = parseSessionScript(jsonFromTheModel) // schema, rules and canon
const score = compileScript(script, library, { seed: 7 })

loadScore(engine, score) // play it live
engine.transport.start()

const { wav } = await renderScriptToWav(script, library, { compile: { seed: 7 } }) // or render it

// Or let the model do it through the agent, with rails and consent:
const agent = new AgentController({ engine, document, library, tools: scriptTools() })
agent.grantConsent('structure')
agent.call('author_script', { script: jsonFromTheModel })
```

## The session script

`SessionScript` (`format: 1`):

```
SessionScript
  format: 1, id?, title, theme, timeOfDay?, intention?, listener?, language?
  sections: [grounding, active, integration]       // exactly three, in this order
    role, name, durationSec (target), intensity 1..3
    breathing: { inhaleSec, exhaleSec, holdInSec?, holdOutSec?, route: nose|mouth,
                 style: belly|three-part|connected|slow }
    cues: [{ atSec (from the part's start), text (with <2s> pause tags),
             kind?: cue|checkin|transition-ack|sound-release|hold-entry|hold-release|closing,
             intensity?, phase?, breathing? (takes over from here to the part's end) }]
    holds?: [{ atSec, durationSec 10..120, kind: inhale|exhale }]
```

Give the model `SESSION_SCRIPT_SCHEMA` (a JSON Schema with a description on
every field) and `SESSION_SCRIPT_CANON` (the rules as prose).
`sessionScriptPromptContract()` renders both as one block for a system prompt.
The `author_script` tool's parameters hold the same schema.

A script is checked in three layers:

1. Schema: `validateSchema(SESSION_SCRIPT_SCHEMA, input)`.
2. Rules the schema cannot express, `validateSessionScript`: cues inside their
   part and in time order, holds inside the part and not overlapping, and no
   tags in the text except pauses (`<2s>`, `<1.5s>`).
3. Canon, `checkScriptCanon`:
   - three parts in order; grounding at intensity 1, active at 3, integration at 1
   - integration has exactly two holds, one inhale and one exhale
   - the last integration cue is the `closing` (three deep breaths, "Welcome back")
   - active has one `sound-release` at 45 to 90 % of the part
   - cues 20 to 90 s apart, the first within the first minute
   - never "journey"; say "part", not "section"
   - no cue starts inside a hold unless it is a `hold-release`

`parseSessionScript(input, { canon: 'error' | 'warn' | 'off', onCanon? })`
sets what a canon break does. The default `'error'` throws
`SessionScriptError`; `'warn'` passes the issues to `onCanon`.

## Compiling: `compileScript(script, library, options)`

The same script, library and options always give the same score.
`compileScriptDetailed` also returns the timeline, the music it picked and the
warnings.

1. Music: `selectTracksForScript` fills each part with whole tracks until
   their lengths reach the part's `durationSec`. Grounding takes intensity 1
   for the first half of its picks (at least one), then 2; active always 3;
   integration 2 right after a 3, then 1. It falls back to neighbouring
   intensities. A Camelot filter (same number or ±1, either letter, `Unknown`
   skips it) applies only when it leaves a candidate. The last pick of a part
   sets the key for the next part, and no track repeats. The random choice is
   `pythonChooser(seed)`, which matches CPython's `random.choice` for the same
   seed. Pass `chooser` to replace it.
2. Placement: one chain of whole tracks on the `music` track, each pair
   overlapping by `crossfadeSec` with equal-power fades. A part runs from its
   first clip's start to its last clip's end. The session fades in over 2 s and
   out over 4 s. With `fit: 'script'` a part lasts exactly its `durationSec`
   instead, with a 3 s fade-out and 2 s fade-in at each boundary.
3. Cues: one clip per cue on the `voice` track at part start + 7 s + `atSec`,
   at least 2 s after the cue before. A cue that had to move is a
   `cue-shifted` warning; one that runs past its part is `cue-overflow` and
   makes the render longer.
4. Ducking: a lane on the music fader (`music-duck`). Around every cue the
   level drops 6 dB over 80 ms, holds for the cue plus 250 ms, and comes back
   over 800 ms. Cues closer than one release share a dip. It is a lane, so it
   renders the same live and offline, and `duckBreakpoints` gives you the
   points to draw.
5. Ambience (optional): an `ambience` track with one looped clip under the
   whole session, at −18 dB, fading in over 4 s and out over 6 s.
6. Breath guide: a `breath-guide` track whose `inputGain` lane
   (`breath-guide-envelope`) is the breathing as a 0 to 1 envelope. It rises
   over the inhale, holds, falls over the exhale, and restarts at each part and
   at each cue with its own `breathing`. It is silent through the integration
   holds. With a `source` it is heard at −12 dB; without one the lane is still
   there for your own synth or a breath animation (`breathBreakpoints`).

Everything goes on four tracks (`SCRIPT_TRACK_IDS`: `music`, `voice`,
`ambience`, `breath-guide`) routed to the master, with no devices. Add a
limiter or a reverb return with ordinary operations afterwards.

| `CompileScriptOptions` | Default                                                            | What it does                                                                                         |
| ---------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `seed`                 | 0                                                                  | Seed of the music choice (a number or a bigint)                                                      |
| `chooser`              | `pythonChooser(seed)`                                              | Replaces the seeded choice                                                                           |
| `voice`                | `estimatedVoiceProvider()`                                         | A `VoiceProvider` with the audio of each cue                                                         |
| `fit`                  | `'music'`                                                          | `'music'`: a part lasts as long as its tracks. `'script'`: exactly `durationSec`                     |
| `crossfadeSec`         | `CROSSFADE_SECONDS`                                                | Overlap between music clips                                                                          |
| `cueBufferSec`         | 7                                                                  | Seconds after a part starts before its first cue                                                     |
| `cueGapSec`            | 2                                                                  | Smallest silence between cues                                                                        |
| `mix`                  | `{ musicDb: -6, voiceDb: 0, ambienceDb: -18, breathGuideDb: -12 }` | Fader levels in dB                                                                                   |
| `duck`                 | `{ depthDb: -6, attackSec: 0.08, holdSec: 0.25, releaseSec: 0.8 }` | `false` turns ducking off                                                                            |
| `ambience`             | none                                                               | `{ source (with a url), gainDb?, fadeInSec?: 4, fadeOutSec?: 6 }`                                    |
| `breathGuide`          | linear, no source                                                  | `{ source?, curve?: 'linear' \| 'smooth' }`; `false` turns it off. `smooth` gives half-cosine swells |
| `sessionFadeInSec`     | 2                                                                  |                                                                                                      |
| `sessionFadeOutSec`    | 4                                                                  |                                                                                                      |
| `scoreId`              | the script's id, else `session`                                    |                                                                                                      |
| `ids`                  | `SCRIPT_TRACK_IDS`                                                 | Other track ids by role                                                                              |

### Voice

A `VoiceProvider` returns `{ url, durationSec, id? }` for each cue, keyed like
`s1-c3` (`cueKey`). The library has no text to speech.
`synthesizeVoice(script, adapter, { concurrency?: 4, existing?, onAsset? })`
runs your async TTS, skips cues already in `existing`, and returns
`{ provider, assets }`. `estimatedVoiceProvider()` needs no audio: it guesses
each cue's length from 130 words a minute, its pause tags and a 0.6 s tail.
Use it for previews and tests.

### Loading into a live document

`operationsToLoad(current, compiled)` returns one `batch` that puts a compiled
score into an existing document: it removes tracks and lanes with the same ids
or targets, adds missing sources, then adds the tracks, lanes and name. The rest
of the document stays. `author_script` applies exactly this.

## Rendering

- Live: `loadScore(engine, score)`, or a `ScoreDocument` the agent edits.
- Offline: `renderScore(score, { durationSec })` returns a `RenderResult`.
  `renderScriptToWav(script, library, { compile, render })` compiles, renders
  the master and encodes WAV (`encodeWav`, 16 or 24 bit PCM or float). It
  returns `{ compiled, result, wav }`. `render.durationSec` defaults to the
  compiled length.

### Getting an MP3

The library does not encode MP3. You can:

- record the live engine with `createRecorder(engine, { mimeType: 'audio/webm;codecs=opus' })`
  (real time, Opus or AAC depending on the browser);
- pass the WAV to an MP3 encoder you ship in the page (`lamejs`, an
  ffmpeg.wasm build);
- send the WAV to a server and run `ffmpeg -i session.wav -b:a 320k session.mp3`.

## Agent tools

`scriptTools(options)` returns the three tools for
`new AgentController({ tools })`. Keep a `createScriptAuthoring(options)`
instance instead when you want to read its `compiled` timeline and render
`jobs`; its `tools()` gives the same three.

| Tool              | Category  | Consent     | Rate (burst / per min) | What it does                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------- | --------- | ----------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `author_script`   | operation | `structure` | 1 / 2                  | `{ script, seed? }`. Schema errors are `invalid_args`; rule and canon breaks are `rejected` with every issue in the message, so a planner can fix them. Compiles with the controller's library and loads through `operationsToLoad` as one undoable batch. Returns the title, theme, seed, length, each part's start, end, tracks and cue count, warnings and canon notes. Needs a document and a library. |
| `preview_section` | query     | none        | 3 / 12                 | `{ part: 1..3, seek? }`. The part's times, targets, tracks, cues and holds. `seek: true` moves a stopped transport to the part's start; refused while playing. Rejected until a script was authored.                                                                                                                                                                                                       |
| `render_session`  | intent    | none        | 1 / 2                  | `{ sampleRate?, durationSec? }`. Starts an offline render of the document's current score as a `RenderJob` and returns `{ jobId, status: 'rendering', durationSec, sampleRate, format: 'wav' }`. You get the WAV through `onRender` or `job.done`. A second job while one runs is refused.                                                                                                                 |

| `ScriptAuthoringOptions` | Default                   | What it does                                                        |
| ------------------------ | ------------------------- | ------------------------------------------------------------------- |
| `compile`                | `{}`                      | `CompileScriptOptions`                                              |
| `canon`                  | `'reject'`                | `'warn'` returns canon issues with the result instead of refusing   |
| `canonOptions`           | none                      | `CanonOptions` for `checkScriptCanon`                               |
| `render`                 | none                      | `{ createContext?, sampleRate?: 48000, renderer?, tickSec?: 0.05 }` |
| `onAuthored`             | none                      | Called with `(compiled, script)` after a script is loaded           |
| `onRender`               | none                      | Called with the job when a render is done or failed                 |
| `rateLimits`             | `SCRIPT_TOOL_RATE_LIMITS` | Per tool                                                            |

`author_script` will not replace the voice role's track while the session says
the voice is speaking. A dry run compiles and reports without applying or
rendering anything.

## Limits

- No MP3 encoding, no text to speech and no model call in the library.
- The steer, extend and advance intents act on the compiled `music` track, but
  they do not know the compiled parts.
- `AgentTrack.energy` is accepted and ignored by the compiler.
