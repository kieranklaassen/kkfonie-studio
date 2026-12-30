# Getting started

Set up an app with Kkfonie Studio: install, Vite, a first mix, iPhone and tests. For the shortest path to a sound, begin with [the README](../README.md#use-it-in-your-app).

## 1. Install

You need Node 22 or later.

```sh
npm install --allow-git=root github:kieranklaassen/kkfonie-studio
```

npm builds the package while it installs. That takes a minute or two and 2 GB of memory. `--allow-git=root` is there because npm 12 only installs from a repository when you say so. For `npm ci`, put `allow-git=root` in the `.npmrc` of your app.

The version is `0.x` and a minor version can break your app, so pin a commit:

```json
"@kieranklaassen/kkfonie-studio": "github:kieranklaassen/kkfonie-studio#<sha>"
```

Run the install again with another commit to move the pin. There is no release on npm yet.

### Work on the package and your app together

```sh
# in kkfonie-studio
pnpm dev
# in your app
npm link ../kkfonie-studio
```

`pnpm dev` builds again after each change. Don't commit a `file:` dependency.

## 2. Vite

```ts
// vite.config.ts
import { defineConfig } from 'vite'

export default defineConfig({
  // Pre-bundling breaks the paths to the worklets and .wasm files.
  optimizeDeps: { exclude: ['@kieranklaassen/kkfonie-studio'] },
  // Only for `npm link`: the package is outside your app then.
  server: { fs: { allow: ['..'] } },
})
```

With `npm link` and React, also set `resolve: { dedupe: ['react'] }`. You don't need COOP or COEP headers.

## 3. Worklet and `.wasm` asset resolution

Each device loads its worklet and `.wasm` file from the package when you create it. Vite handles this in development and in a build.

If your bundler can't follow `new URL(..., import.meta.url)`, pass the files yourself:

```ts
import processorUrl from '@kieranklaassen/kkfonie-studio/worklets/wasm-device.js?url'
import plateWasm from '@kieranklaassen/kkfonie-studio/wasm/plate-reverb.wasm?url'
import { createPlateReverb } from '@kieranklaassen/kkfonie-studio/dsp'

const plate = await createPlateReverb(context, { processorUrl, wasm: plateWasm })
```

`wasm` takes a URL, bytes, a `Response` or a compiled `WebAssembly.Module`. A module is compiled once per page, however many devices you make.

## 4. A first engine

```ts
import { createEngine } from '@kieranklaassen/kkfonie-studio'
import { createPlateReverb } from '@kieranklaassen/kkfonie-studio/dsp'

// Call this from a click: browsers only start audio after one.
const context = new AudioContext({ latencyHint: 'interactive' })
const engine = createEngine({ context, master: { meter: true } })

const music = engine.addAudioTrack('music', { lookaheadSec: 5, preloadSec: 12 })
const hall = engine.addReturnTrack('hall', { device: await createPlateReverb(context) })
music.strip.sends.add(hall, { level: 0.3 })

// Load a sound once, then use it by its id. Times are in seconds.
await engine.samples.load('intro', '/music/intro.mp3')
music.clips.add({
  id: 'intro-1',
  sourceId: 'intro',
  startSec: 0,
  offsetSec: 0,
  durationSec: 180,
  fadeInSec: 2.5,
  fadeOutSec: 2.5,
  fadeCurve: 'equalPower',
  gainDb: -3.2,
})

engine.transport.onChange(({ state }) => console.log(state))
engine.transport.start()

// Later:
engine.transport.stop({ fadeSec: 0.75 })
engine.dispose()
```

A level or knob always moves smoothly to its new value, so nothing clicks. [Examples](./examples.md) has a mix with a microphone, a game loop and more.

## 5. iOS: element output mode and activation

Safari on iPhone stops a plain `AudioContext` when the screen locks. Send the mix through an `<audio>` element and it keeps playing:

```ts
import { createEngine, isIOSWebKit } from '@kieranklaassen/kkfonie-studio'

const engine = createEngine({
  context,
  output: {
    mode: isIOSWebKit() ? 'element' : 'direct',
    mediaTitle: 'Morning session',
    mediaArtist: 'Your app',
  },
})

// In the same click that starts the sound:
await engine.activateOutput()
```

The title and artist show on the lock screen. `engine.output.setMediaTitle(title, artist?)` changes them later. In `direct` mode `activateOutput()` does nothing, so you can always call it.

If you stream long files with an `ElementTrack`, create them before `activateOutput()` and call `track.unlockAll()` in the same click. iOS only plays an element the user has touched.

For long sessions, limit the memory with `samples: { budgetBytes }`. See [samples and memory](./concepts/samples-and-memory.md) and the [iPhone checklist](./iphone-memory-and-element-source.md).

## 6. Headless tests

Test your audio code in Node, without a browser:

```ts
import { createEngine } from '@kieranklaassen/kkfonie-studio'
import { asAudioContext, createMockContext } from '@kieranklaassen/kkfonie-studio/testing'

const context = createMockContext({ sampleRate: 48_000 })
const engine = createEngine({ context: asAudioContext(context) })
engine.track('music').strip.setLevel(0.5)
context.gains[0].gain.events // what the engine told the first gain to do
```

The fake context records each parameter change, connection, start and stop.

## 7. Browsers

The engine runs in current Chrome, Edge, Firefox and Safari, on desktop and phone. Many of the instruments and effects need WASM SIMD, which Safari has from 16.4. The visuals need WebGL 2.

An app with only `createEngine` is about 72 KB of JavaScript, gzipped. Each `.wasm` file loads when you create its device.

## Where next

- [Examples](./examples.md) to copy
- [Concepts](./README.md#concepts), one page per idea
- [What you can import](./entries.md)
- [React](./react.md) for hooks and the kit
