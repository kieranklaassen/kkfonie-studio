# Design decisions

The choices behind the engine, so you know what to expect and what a change has to respect.

- **Seconds first.** Clips, scores and automation are in seconds. Bars and beats are a view on top, from a [tempo map](./concepts/time.md).
- **The score is the source of truth.** Everything except live input is in one JSON document. Undo, history, the session grid and the offline render all come from it. See [the score](./concepts/score.md).
- **The listener comes first.** The master limiter can't be bypassed, and an AI agent can't push the volume past its [limits](./concepts/agent-api.md).
- **A hand wins.** When you hold a knob, automation and agents wait until you let go. See [arbitration](./arbitration.md).
- **You see what you hear.** A panel draws from the same formula as the sound.
- **Every change is a ramp.** No parameter jumps, so nothing clicks.
- **The browser is enough.** A desktop app is optional and only adds plug-ins and Ableton Link. A plug-in is one more device in the same mixer.
- **Raw Web Audio.** The engine is built on Web Audio and AudioWorklet, without another audio library under it.
- **One device contract.** Web Audio nodes, C++, Faust, WebAudioModules and VST3 plug-ins all have the same parameters, bypass and latency. See [devices](./concepts/devices.md).
- **No runtime dependencies.** React, `signalsmith-stretch` and the WAM SDK are optional. For stem separation you bring the runtime and the model, because the license of a model decides what your product may do with it.
- **The `.wasm` files are committed.** You can install from a commit without Emscripten.
