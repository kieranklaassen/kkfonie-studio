# Contributing

[compound.yaml](../compound.yaml) lists the work that is welcome and what to show with it. Read it first: a pull request for something else is refused. [AGENTS.md](../AGENTS.md) has the rules for a branch and a commit.

## Commands

```sh
pnpm install          # also builds dist/
pnpm playground       # the demo app on http://localhost:5199
pnpm dev              # builds again after each change
pnpm test             # unit tests, in Node
pnpm check            # typecheck, lint, tests, build and package check. Run this before you push
```

`pnpm check` takes a long time and up to 6 GB of memory. While you work, run one test file with `pnpm exec vitest run <file>`.

For some changes you need more:

| When you change              | Run                                                                                                 | You need                          |
| ---------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------- |
| C++ of a device              | `pnpm test:native`, then `pnpm build:wasm`                                                          | A C++ compiler, Emscripten 4.0.15 |
| A Faust device               | `pnpm build:faust`, then `pnpm build:wasm`                                                          | The same; it builds Faust itself  |
| Anything you can see or hear | `pnpm test:browser`                                                                                 | Google Chrome                     |
| The playground               | `pnpm playground:smoke`                                                                             | Google Chrome                     |
| The pictures in the README   | `PLAYGROUND_URL=http://localhost:5199/ node scripts/readme/shoot.mjs`, while `pnpm playground` runs | Google Chrome                     |
| The plug-in host             | `pnpm host:build`, then `pnpm test:host`                                                            | CMake, a C++20 compiler           |
| A device, preset or recipe   | `node scripts/measure-bank.mjs`                                                                     |                                   |
| How a sound is recognised    | `node scripts/measure-library.mjs`                                                                  |                                   |
| Rendering without a browser  | `node scripts/measure-headless.mjs --within 30`, after `pnpm build`                                 | A machine that is not busy        |
| The API reference            | `pnpm docs:api`                                                                                     |                                   |

`bash scripts/ci-local.sh` runs what CI runs. Without `ffmpeg`, `pnpm test` skips the tests that read and write MP3, Ogg, M4A, FLAC and WebM.

## Layout

```
src/
  core/         engine, tracks, transport, automation, controllers, rendering
  dsp/          instruments and effects: their parameters, presets, worklets and committed .wasm files
  react/        hooks and the kit
  visuals/      pictures that follow the music, and their shaders
  motion/       animation from time alone
  score/        the score document, its operations and undo
  agent/        tools and limits for an AI agent
  headless/     music and sound effects without a browser
  library/      your own recordings
  game/         the sound of a game
  separation/   stems
  analysis/     measuring
  native/, wam/ plug-ins
  node/         files, threads, the MCP server and the kkfonie-studio program
  testing/      the fake AudioContext
cpp/            C++ and Faust source of the devices, and their tests
native/host/    the plug-in host (C++, JUCE)
pro-ui/         a copy that is not changed here, see docs/pro-ui.md
playground/     the demo app
examples/       the code and documents that the docs show
browser-tests/  tests in a real browser
skills/         pages for agents that make music with the package
site/           the public site, see docs/site.md
```

## Conventions

- **Entries are boundaries.** `.` and `./dsp` never import an optional package. A part that needs one gets its own entry. `./motion`, `./visuals` and `./pro-ui` load none of the engine. `pnpm pack:check` tests this.
- **Node stays behind `./node`.** Every other entry also runs in a page.
- **Importing does nothing.** No `window`, `document` or `AudioContext` at load, so a server can import every entry.
- **Ramps, never steps.** Change a parameter with a ramp or a smoother inside the device.
- **Nothing allocates in `process()`.** WASM memory has a fixed size, and feedback paths flush denormals. Schedule on a timer, never on `requestAnimationFrame`.
- **You see what you hear.** A panel uses the formula of the sound (`dbToGain`, `gainToDb`, `renderModulator`).
- **The default graph stays as it is.** Apps test the nodes the engine makes, so a new stage is optional. Changing the default is a breaking change.
- **Exports are pinned.** `src/__tests__/public-entry.test.ts` lists every public name. Add yours there.
- **Ids stay.** Saved work refers to the id of a device, preset or visual style. Never rename one or give it to another sound or picture.
- **What ships is measured.** `pnpm test` fails when a device, preset or recipe has no line in `src/headless/catalogue/facts.gen.ts`. `node scripts/measure-bank.mjs` adds it. After changing how something sounds, name it: `node scripts/measure-bank.mjs felt-piano`.

A change that a user of the package sees needs a changeset: `pnpm changeset`.

## Adding to the docs

`docs/README.md` is the map: add a new page there. Run `pnpm format` before you push.

Tests hold parts of the docs to the code:

- A block under `<!-- example: path -->` must be the same as that file in `examples/`. Edit the file, then paste it.
- A table under `<!-- fields: … -->` or `<!-- table: … -->` must match the code. Leave the marks where they are.
- A link between two docs must lead to a page and a heading.

Some code blocks have no mark, because they show a part of something. The test counts them: there are 6 in `game-audio.md`, there are 5 in `mcp.md` and there are 7 in `report.md`. If you add or remove one, change the number here.

After a change in `skills/`, run `node scripts/gen-guide.mjs`.

## Releasing

Only the maintainer releases. [Releasing](./releasing.md) has the steps.
