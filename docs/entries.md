# What you can import

The package has one entry per job, so your app loads only what it uses. All of them start with `@kieranklaassen/kkfonie-studio`.

| Import               | What it has                                                                        | Read                                                                        |
| -------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `.`                  | The engine: tracks, mixer, transport, clips, automation, score, session, AI agent  | [Concepts](./README.md#concepts)                                            |
| `./dsp`              | The instruments and effects, their presets, and the host that runs them            | [Devices](./devices.md)                                                     |
| `./react`            | Hooks, and a kit with a mixer, a timeline, knobs and device panels                 | [React](./react.md)                                                         |
| `./react/styles.css` | The styles of the kit                                                              | [React](./react.md)                                                         |
| `./visuals`          | Pictures that follow the music                                                     | [Visuals](./visuals.md)                                                     |
| `./motion`           | Animation from time alone: presets, keyframes, easing and springs                  | [Motion](./motion.md)                                                       |
| `./pro-ui`           | 104 controls as web components, with or without React                              | [Pro UI](./pro-ui.md)                                                       |
| `./game`             | The sound of a game                                                                | [Game audio](./game-audio.md)                                               |
| `./headless`         | Music and sound effects without a browser                                          | [Without a browser](./headless.md)                                          |
| `./library`          | Your own recordings: what they are, and how to find them                           | [Your own sounds](./sound-library.md)                                       |
| `./separation`       | A finished track split into stems. You bring the model                             | [Stem separation](./separation.md)                                          |
| `./analysis`         | Loudness, peaks, width and spectrum of a recording                                 | [Measuring](./analysis.md)                                                  |
| `./native`           | VST3 and Audio Unit plug-ins and Ableton Link, through a desktop program you build | [Plug-ins](./native.md), [Link](./link.md)                                  |
| `./native/shell`     | Builds, starts and stops that desktop program from Node                            | [Plug-ins](./native.md)                                                     |
| `./wam`              | WebAudioModules 2.0 plug-ins                                                       | [WAM](./wam.md)                                                             |
| `./node`             | The parts that need Node: files, threads and the MCP server                        | [Command line and MCP](./mcp.md)                                            |
| `./testing`          | A fake `AudioContext` that records what your code does                             | [Getting started](./getting-started.md#6-headless-tests)                    |
| `./worklets/*`       | The worklet scripts, when your bundler can't find them by itself                   | [Getting started](./getting-started.md#3-worklet-and-wasm-asset-resolution) |
| `./wasm/*`           | The compiled devices, for the same reason                                          | [Getting started](./getting-started.md#3-worklet-and-wasm-asset-resolution) |

The package has no runtime dependencies. `react` (for `./react`), `@webaudiomodules/sdk` and `@webaudiomodules/api` (for `./wam`) and `signalsmith-stretch` (to stretch clips) are optional: install them when you use that part.
