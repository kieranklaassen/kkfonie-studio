# Recipe: an adaptive music session

A voice over adaptive music, on a phone with the screen locked. The voice can
be a narrator, a guide, a live host or a speaking AI agent; the same shape
fits a meditation app, an audio tour, a fitness class or game dialogue. You
build one engine, a music bus that ducks under the voice, a streamed ambience
bed, a guide instrument, music clips that can be steered, and the agent API
over all of it. The
[adaptive loop example](../examples.md#an-adaptive-loop-that-crossfades-two-layers-and-ducks-under-a-microphone)
is the short version.

The steps are one file, in order. Your app supplies these:

```ts
import { type Clip, type NoteDevice } from '@kieranklaassen/kkfonie-studio'

interface LibraryTrack {
  id: number
  url: string
  durationSec: number
  gainDb: number // a loudness trim per track
}
declare const plan: LibraryTrack[] // the music to play, in order
declare const calmerPlan: LibraryTrack[] // what to play after a steer
declare const breathGuide: NoteDevice // your guide instrument
declare const realtime: {
  // your voice agent's connection
  onRemoteStream(listener: (stream: MediaStream) => void): void
  update(session: { tools: unknown[] }): void
  onToolCall(
    listener: (call: { name: string; args: Record<string, unknown>; callId: string }) => void,
  ): void
  sendToolResult(callId: string, result: unknown): void
  sendContext(snapshot: unknown): void
}
declare const conductor: {
  // your session logic
  onBreathPhase(listener: (phase: number) => void): void
  extendSection(seconds: number): number
  advanceSection(): number
  setPace(direction: 'slower' | 'faster'): number
  setMusicVolume(level: number): number
  isSpeaking(): boolean
  headroomSec(): number
}
declare const hud: { draw(shortTermLufs: number, truePeakDb: number): void }
```

## 1. One engine, on the start gesture

```ts
import { createEngine, isIOSWebKit } from '@kieranklaassen/kkfonie-studio'

const context = new AudioContext()
const engine = createEngine({
  context,
  tickMs: 100, // scheduler period; with a 5 s lookahead, 100 ms is plenty
  output: {
    mode: isIOSWebKit() ? 'element' : 'direct', // keeps playing with the iPhone locked
    mediaTitle: 'Evening session',
    mediaArtist: 'Your app',
  },
  samples: { budgetBytes: 256 * 1024 * 1024 }, // cap on decoded audio; sounding voices are never cut
})
const music = engine.addBus('music') // everything that ducks under the voice sums here
await engine.activateOutput() // element.play() and MediaSession, from this gesture
```

Never connect to `ctx.destination`. Every path ends at `engine.output`, which
is what makes lock-screen playback work for the whole engine.

## 2. The voice, its hall and the ducker

```ts
import { createConvolverReverb } from '@kieranklaassen/kkfonie-studio'

const ducker = engine.addDucker(music) // depth 0.68, attack 80 ms, release 800 ms
// or on the audio thread: await loadDuckerProcessor(context); engine.addDucker(music, { mode: 'worklet' })

const voice = engine.addLiveInputTrack('voice') // to the master, not the music bus
voice.onAttach((source) => ducker.key(source)) // re-key on every connect
const hall = engine.addReturnTrack('hall', {
  device: createConvolverReverb(context), // a generated hall impulse
})
voice.sends.add(hall) // a little space under the voice

realtime.onRemoteStream((stream) => voice.attach(stream)) // a WebRTC voice, or attach an AudioNode
```

Keep the voice off the music bus, or the duck turns it down with the music.
For a WebRTC voice, keep the remote `<audio>` element muted; this track is
how the voice reaches the speakers.

## 3. Music you can steer

```ts
import { STEER_CROSSFADE_SECONDS } from '@kieranklaassen/kkfonie-studio'

const CROSSFADE_SECONDS = 8

const tracks = engine.addAudioTrack('music', {
  destination: music,
  lookaheadSec: 5, // hand starts to the graph this far ahead
  preloadSec: 12, // start decoding this far ahead
})

// Whole library tracks chained with equal-power crossfades.
function planClips(fromSec: number, picks: LibraryTrack[]): Clip[] {
  let at = fromSec
  return picks.map((track, i) => {
    const clip: Clip = {
      id: `${track.id}-${at}-${i}`,
      sourceId: String(track.id),
      startSec: at,
      offsetSec: 0,
      durationSec: track.durationSec,
      fadeInSec: CROSSFADE_SECONDS,
      fadeOutSec: CROSSFADE_SECONDS,
      fadeCurve: 'equalPower',
      gainDb: track.gainDb, // the track clamps it to ±MAX_CLIP_GAIN_DB
    }
    at += track.durationSec - CROSSFADE_SECONDS
    return clip
  })
}

for (const track of [...plan, ...calmerPlan]) void engine.samples.load(String(track.id), track.url)
tracks.clips.set(planClips(0, plan))
engine.transport.start()

// To steer: fade out what sounds and replace everything from now on.
function steer(picks: LibraryTrack[]): void {
  const now = engine.transport.position().positionSec
  for (const voice of tracks.voices())
    tracks.fadeOut(voice.key, engine.now(), STEER_CROSSFADE_SECONDS)
  tracks.clips.replaceFrom(now, planClips(now, picks))
}
steer(calmerPlan)
```

`replaceFrom` drops every clip that starts at or after `now` and never cuts
a clip that is already sounding; `fadeOut` takes that one down while the
first new clip fades in.

If your app has its own playlist logic, it can call `AudioTrack.play` itself.
Then pass `retainSamples: false` and hold decoded samples by hand.

## 4. A streamed ambience bed and a breath guide

```ts
import { ElementSource } from '@kieranklaassen/kkfonie-studio'

// Streamed, on the master so it never ducks, unlocked from the gesture.
const beds = engine.addElementTrack('ambience')
beds.addSource(new ElementSource(context, { id: 'dawn', url: '/audio/ambient-dawn.mp3' }))
beds.clips.add({
  id: 'dawn',
  sourceId: 'dawn',
  startSec: 0,
  offsetSec: 0,
  durationSec: 3600,
  fadeInSec: 4,
  fadeOutSec: 6,
  fadeCurve: 'linear',
  gainDb: -9.1,
  loop: true,
})
await beds.unlockAll() // from the gesture, with activateOutput()

// Your guide instrument, under the duck.
engine.addInstrumentTrack('breath-guide', { device: breathGuide, destination: music })
```

To let the breath drive something else, such as the music's filter or a
reverb mix, map an `ExternalPhase` onto it
([automation](../concepts/automation.md#modulators)):

```ts
import { ExternalPhase, createFilter, deviceParamTarget } from '@kieranklaassen/kkfonie-studio'

const filter = createFilter(context)
music.addInsert(filter)
const phase = new ExternalPhase()
engine.modulation.map(phase, deviceParamTarget(filter, 'frequency'), 0.6)
conductor.onBreathPhase((progress) => phase.setPhase(progress))
```

## 5. Loudness nothing can get past

```ts
import { createTruePeakLimiter } from '@kieranklaassen/kkfonie-studio/dsp'

await engine.master.installLimiter((ctx) =>
  createTruePeakLimiter(ctx, { params: { ceilingDb: -1 } }),
)
const lufs = await engine.master.installLufsMeter({ intervalMs: 50 })
lufs.subscribe(({ shortTerm }) => hud.draw(shortTerm, lufs.truePeakDb))
```

The limiter is a fixed master stage with no bypass. The meter also turns on
the agent's loudness rails.

## 6. The voice as an agent

```ts
import { AgentController } from '@kieranklaassen/kkfonie-studio'

const agent = new AgentController({
  engine,
  roles: { voice: 'voice', music: 'music', ambience: 'ambience', breathGuide: 'breath-guide' },
  session: {
    extendSection: (seconds) => conductor.extendSection(seconds),
    advanceSection: () => conductor.advanceSection(),
    setBreathPace: (direction) => conductor.setPace(direction),
    setMusicVolume: (level) => conductor.setMusicVolume(level),
    isSpeaking: () => conductor.isSpeaking(),
    headroomSec: () => conductor.headroomSec(),
  },
})
realtime.update({ tools: agent.toOpenAiTools() })
realtime.onToolCall(({ name, args, callId }) =>
  realtime.sendToolResult(
    callId,
    agent.call(name, args, { author: { kind: 'agent', id: 'narrator' } }),
  ),
)
setInterval(() => realtime.sendContext(agent.snapshot()), 5000)
```

The session also takes `describe`, `library`, `replaceUpcoming`, `steer`,
`setAmbience`, `setDuckDepth` and `fadeOut` hooks; each tool is listed only
when it has one ([agent-api.md](../agent-api.md)). Without a `document`, the
tools are the hook-backed intents and `get_state`. With a score document
(for example one a model wrote, see
[agent-authored scores](../agent-authored-scores.md)) every score operation
is a tool too ([agent-api](../concepts/agent-api.md)). The
[narrator example](../examples.md#an-ai-narrator-steering-the-mix-through-the-agent-api)
is the score-backed version.

## 7. Ending, interruptions and tests

```ts
engine.stop({ fadeSec: 0.75 }) // fades everything the engine owns
engine.dispose()
await context.close()
```

The agent's `fade_out` tool takes 2 to 30 s. A phone call suspends the
context; resume it on the next gesture and the transport keeps its position.
You can test the whole graph in Node on the recording mocks
([getting started](../getting-started.md)).
