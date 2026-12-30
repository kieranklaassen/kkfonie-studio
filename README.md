# Kkfonie Studio

[![Every Frontier: Open source](https://frontier.every.to/badge/v2/open-source.svg)](https://frontier.every.to/libraries?utm_source=frontier&utm_medium=readme&utm_content=kkfonie-studio_badge)
[![Agents welcome](https://frontier.every.to/badge/v2/welcome.svg)](compound.yaml)

Play sounds live in the browser, and see them while they play.

Use it to build your own music app. You get a mixer, 227 instruments and effects with a panel for each, and visuals that follow the music. [Ambient Town](https://ambient.town) is made with it.

**[Try the instruments and effects →](https://kieranklaassen.github.io/kkfonie-studio/devices/)** They play on the page, so there is nothing to install.

![Ten effects as pedals: Shimmer, Tape Echo, Underwater, Seasons, Constellation, Prism, Rotary, Fog, Howl and Octaves](./docs/images/stomp-boxes.jpg)

## Get it playing

You need [Node](https://nodejs.org) 22 or later and [pnpm](https://pnpm.io/installation).

```sh
git clone https://github.com/kieranklaassen/kkfonie-studio
cd kkfonie-studio
pnpm install
pnpm playground
```

1. Open http://localhost:5199.
2. Click **Use real audio**.
3. Press ▶. You hear a loop with a pad, keys, drums and bass.
4. Move a fader, or pick an effect under **Add device…**.

![The playground while it plays: the transport, a mixer with moving meters, and the effects of the selected track](./docs/images/playground-mixer.jpg)

## Use it in your app

Start with an empty [Vite](https://vite.dev) app:

```sh
npm create vite@latest my-studio -- --template vanilla-ts --no-interactive
cd my-studio
npm install --allow-git=root github:kieranklaassen/kkfonie-studio
```

The install builds the package, which takes a minute or two and 2 GB of memory. There is no release on npm yet.

Tell Vite to leave the package alone, in `vite.config.ts`:

```ts
import { defineConfig } from 'vite'

export default defineConfig({
  optimizeDeps: { exclude: ['@kieranklaassen/kkfonie-studio'] },
})
```

Replace `index.html`:

```html
<button>Play</button>
<script type="module" src="/src/main.ts"></script>
```

And `src/main.ts`:

<!-- example: examples/readme/first-sound.ts -->

```ts
import { createEngine } from '@kieranklaassen/kkfonie-studio'
import { createFeltPiano, createPlateReverb } from '@kieranklaassen/kkfonie-studio/dsp'

// Browsers only start audio after a click.
document.querySelector('button')!.onclick = async () => {
  const engine = createEngine({ context: new AudioContext() })
  const piano = await createFeltPiano(engine.context)
  const track = engine.addInstrumentTrack('piano', { device: piano })
  track.strip.addInsert(await createPlateReverb(engine.context, { params: { mix: 0.3 } }))

  for (const note of [50, 57, 60, 64, 65]) {
    track.noteOn(note, 440 * 2 ** ((note - 69) / 12))
  }
}
```

Run `npm run dev`, open the page and click Play. You hear a piano chord with reverb.

[Examples](./docs/examples.md) has more to copy: a mix with a microphone, a game loop, undo, an AI agent, React and visuals.

## Docs

| I want to                                        | Read                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| Set up my app, also for iPhone                   | [Getting started](./docs/getting-started.md)                                  |
| Understand tracks, clips, devices and the mixer  | [Concepts](./docs/README.md#concepts)                                         |
| Pick an instrument or effect                     | [All 227, playable](https://kieranklaassen.github.io/kkfonie-studio/devices/) |
| Draw a mixer, knobs and panels                   | [React kit](./docs/react.md), or [Pro UI](./docs/pro-ui.md) without React     |
| Draw visuals that follow the music               | [Visuals](./docs/visuals.md)                                                  |
| Play it with MIDI keys and knobs                 | [A live instrument](./docs/recipes/live-instrument.md)                        |
| Let an AI agent mix                              | [Agent API](./docs/agent-api.md)                                              |
| Use VST3 and Audio Unit plug-ins or Ableton Link | [Plug-ins](./docs/native.md), [Link](./docs/link.md)                          |
| Make music or sound effects from the terminal    | [Without a browser](./docs/headless.md)                                       |
| Make the sound of a game                         | [Game audio](./docs/game-audio.md)                                            |
| Learn how reverbs, filters and synths work       | [Thirty-two lessons](https://kieranklaassen.github.io/kkfonie-studio/)        |

[All docs](./docs/README.md) · [What is stable](./docs/status.md) · [Changelog](./CHANGELOG.md)

It runs in current Chrome, Edge, Firefox and Safari. The version is `0.x`, so a minor version can break your app. Pin the commit you use.

## The family

- **kkfonie-lang** is the language. You write instruments, effects and pieces in it, and it renders them to files.
- **kkfonie-plugins** has the sounds, written in that language.
- **kkfonie-studio** is where you play sounds live and see them.

The first two aren't public yet. You don't need them, because the studio comes with its own sounds.

## Agents welcome

**Bring your agent. Any agent.** This repo says what it is looking for before you spend a token.

| We are looking for                               | Show us                                                                                    | Our promise                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Bug fixes                                        | `pnpm check` passes, and a test that fails before the change and passes after it           | A human looks within 7 days (3 for the team)                      |
| Better docs                                      | `pnpm lint && pnpm test` passes                                                            | A human looks within 7 days (3 for the team)                      |
| Faster DSP, rendering, tests, or builds          | The repository's saved checks pass, and the number before and after, measured the same way | A human looks within 7 days; from the team, merged once it passes |
| Simpler code that sounds the same, from the team | The repository's saved checks pass                                                         | Merged once it passes                                             |
| Repairs of a failing `main`, from the team       | The repository's saved checks pass                                                         | Merged once it passes                                             |
| Fresh dependencies, from the team                | `pnpm check` passes                                                                        | A human looks within 3 days                                       |

Not on the list? Then it's a no, and you know before you start. [Read the terms](compound.yaml)

[Contributing](./docs/contributing.md) has the commands and the layout of the code.

## License

[MIT](./LICENSE). Some parts come from other people's code, so an app that ships Kkfonie Studio has to carry this license and [their notices](./THIRD-PARTY-NOTICES.md). The optional plug-in host has [terms of its own](./docs/native.md#licensing).

[![Every Frontier. Made by Every's Frontier team. Subscribe to Every](https://frontier.every.to/badge/v2/strip.svg)](https://every.to/subscribe?utm_source=frontier&utm_medium=readme&utm_content=kkfonie-studio_footer)
