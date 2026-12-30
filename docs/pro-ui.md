# Pro UI

`@kieranklaassen/kkfonie-studio/pro-ui` is 104 controls for professional software, as web components: knobs and faders, a timeline, a mixer, a picture to work on, and the panels, menus and lists around them. Dragging, turning, trimming, typing and undo work the same way in each. They work in React, in a Rails view and in plain HTML.

They need nothing else. No script of this entry imports anything from outside it, so loading it loads none of the audio engine, and an app without sound can use it.

## Using it

In React 19, with the names, attributes and events of every element known to TypeScript:

```tsx
import '@kieranklaassen/kkfonie-studio/pro-ui/react'
import '@kieranklaassen/kkfonie-studio/pro-ui/pro-ui.css'

export function Threshold({ db, onSave }: { db: number; onSave(db: number): void }) {
  return (
    <pro-knob
      label="Threshold"
      value={db}
      min={-60}
      max={0}
      unit="dB"
      default={-18}
      onChange={(event) => onSave(event.currentTarget.value)}
    />
  )
}
```

An app that needs less loads only the parts it uses:

| Import                | What is in it                                                   |
| --------------------- | --------------------------------------------------------------- |
| `./pro-ui`            | All of it                                                       |
| `./pro-ui/react`      | All of it, with the types of React's JSX                        |
| `./pro-ui/numbers`    | Knobs, faders, sliders, number fields                           |
| `./pro-ui/press`      | Buttons, switches, menus, selects, text fields                  |
| `./pro-ui/time`       | A timeline, its clips, automation, a transport                  |
| `./pro-ui/music`      | A mixer, device plates, keys, pads, EQ, envelopes               |
| `./pro-ui/picture`    | A stage, curves, a waveform, scopes, a transcript               |
| `./pro-ui/frame`      | Panels, tabs, dialogs, lists, a command palette, undo, the help |
| `./pro-ui/core`       | The base for a control of your own                              |
| `./pro-ui/pro-ui.css` | The colours and sizes, as `--pro-*` variables                   |

Load the whole thing or the parts, not both, or the page loads it twice. What the parts share sits in files beside them that load once. With parts in React, `import type {} from '@kieranklaassen/kkfonie-studio/pro-ui/react'` brings the types and no script.

The rest is in Pro UI's own pages, which ship with the package: [its README](../pro-ui/README.md), [every element](../pro-ui/docs/elements/README.md), [gestures](../pro-ui/docs/gestures.md), [the help](../pro-ui/docs/help.md) and [building a control](../pro-ui/docs/building.md). Where they import from `pro-ui/…`, write `@kieranklaassen/kkfonie-studio/pro-ui/…`. In plain HTML, serve `dist/pro-ui/pro-ui.js` and `dist/pro-ui/pro-ui.css` from the package.

It needs Chrome 125, Safari 17.5 or Firefox 126. [What it has run in](../pro-ui/README.md#what-it-has-run-in) says what has not been tried.

## Pro UI or the kit of `./react`

They are two sets of controls and neither uses the other. They can share a page: the kit's classes and variables begin with `lm-` and `--lm-`, and Pro UI draws in shadow roots from variables that begin with `--pro-`.

- [The kit](./react.md) knows the engine. `MixerView`, `DevicePanel` and `DeviceChainView` read and set an engine's tracks and devices, and the device plates are part of it.
- Pro UI knows no engine. `pro-mixer` and `pro-device` show what the page gives them and report what the user did. The page connects the two, for example with the [hooks](./react.md#hooks) of `./react`.

Start with the kit for an app with a mixer or devices of this engine. Take Pro UI for the rest of a professional window, or when there is no React. A picture of an app's own, such as a room seen from above, stays the app's in either case.

## Where it is worked on

For now Pro UI is worked on in Everycut, the video editor that is moving to it page by page. `pro-ui/` here is a copy of one commit there, which `pro-ui/FROM.json` names, and nothing in `pro-ui/` is changed here: the next copy would lose it. A fault is fixed there first.

```sh
node scripts/bring-pro-ui.mjs ../everycut   # its origin/main, or a commit named after it
pnpm test:pro-ui                            # builds it and runs its own tests in Chromium, about 15 minutes
```

`src/__tests__/pro-ui.test.ts` fails when the copy no longer matches that commit, and `pnpm pack:check` fails when one of its scripts imports anything from outside. `pnpm build` builds it with its own build (`pro-ui/build.mjs`) and the same version of rolldown as Everycut, so both give the same files. When Everycut's last page has moved, it takes Pro UI from this package and this folder becomes the source.
