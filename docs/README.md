# Kkfonie Studio docs

New here? Follow [the README](../README.md#get-it-playing) until you hear something, then come back.

## Start

- [Getting started](./getting-started.md): install, Vite, a first mix, iPhone and tests
- [Examples](./examples.md): code to copy
- [What you can import](./entries.md): the parts of the package
- [React](./react.md): hooks, a mixer, a timeline and device panels
- [Visuals](./visuals.md): pictures that follow the music, and [all 241 styles](./visuals-styles.md)

## Concepts

One page per idea.

- [Time](./concepts/time.md): the transport, clips and tempo
- [The mixer](./concepts/mixer.md): tracks, strips, groups, sends and the master
- [Devices](./concepts/devices.md): instruments and effects, and how they plug in
- [Automation and modulation](./concepts/automation.md): parameters that move
- [The score](./concepts/score.md): the whole mix as one document, with undo
- [AI agents](./concepts/agent-api.md): what an agent can do, and what it can't
- [The session grid](./concepts/session-grid.md): launch clips in time
- [Controllers](./concepts/control-surface.md): MIDI and OSC knobs
- [Live input](./concepts/live-input.md): microphones and guitars, and ducking
- [Samples and memory](./concepts/samples-and-memory.md): long sessions, also on iPhone
- [Rendering](./concepts/render.md): export a mix or its stems
- [Beats and pulses](./concepts/beats-and-pulses.md): the beat and breath devices, [their presets](./beats-and-pulses-presets.md), and cautions

## Recipes

- [Music that adapts](./recipes/adaptive-session.md): a voice over music that follows it
- [A live instrument](./recipes/live-instrument.md): a loop, a synth from MIDI keys and a guitar
- [Offline bounce](./recipes/offline-bounce.md): render to a file
- [The beat and breath devices](./recipes/beat-and-breath-family.md)
- [Add a device from a spec](./recipes/adding-a-spec-device.md)
- [Add a C++ or Faust device](./recipes/adding-a-wasm-device.md)
- [Add a WebAudioModule](./recipes/adding-a-wam.md)

## Consumers

Notes on two apps that use the package.

- [Breathwork Live](./consumers/breathwork-live.md): a voice over music, on a locked iPhone
- [Ambient Town](./consumers/ambient-live.md): these notes describe an older version

## Reference

Sounds:

- [Devices](./devices.md) and [presets, chains and packs](./factory.md)
- [Note makers](./makers.md): rules that write notes from the notes you play
- [Zone sampler](./zone-sampler.md): instruments from recordings
- [Bowed strings](./bowed-strings.md) and [tunings](./tuning.md)

Playing live:

- [Performing a set](./perform.md): scenes, dials and cues
- [Session grid](./session.md)
- [Controllers](./control-surface.md), [Push](./push.md) and [a finger per note](./fingers.md)
- [Plug-ins](./native.md), [Ableton Link](./link.md) and [WebAudioModules](./wam.md)

The mix as a document:

- [Score](./score.md), [versions](./versions.md) and [who controls a knob](./arbitration.md)
- [Agent API](./agent-api.md) and [scores written by an agent](./agent-authored-scores.md)

On screen:

- [Motion](./motion.md) and [Pro UI](./pro-ui.md)

Without a browser:

- [Music and sound effects from the terminal](./headless.md)
- [Pieces](./pieces.md), [how they are performed](./performing.md) and [the report on a piece](./report.md), with [its places and questions](./report-places.md)
- [Sound recipes](./sound-recipes.md)
- [Your own sounds](./sound-library.md) and [instrument files](./instrument-formats.md)
- [The sound of a game](./game-audio.md), and [bake and rehearse in detail](./game-audio-bake.md)
- [Command line and MCP server](./mcp.md)

Working with recordings:

- [Stem separation](./separation.md)
- [Measuring](./analysis.md)

The [API reference](https://kieranklaassen.github.io/kkfonie-studio/api/) lists every class, function and type.

## Project

- [What is stable](./status.md)
- [Design decisions](./decisions.md)
- [Contributing](./contributing.md) and [releasing](./releasing.md)
- [Add a Faust device](./faust-devices.md) and [add presets and packs](./factory-adding.md)
- [The site](./site.md)
- [iPhone checklist](./iphone-memory-and-element-source.md)
- [Changelog](../CHANGELOG.md)
- [Plans](./plans/): how parts were designed, kept as history
