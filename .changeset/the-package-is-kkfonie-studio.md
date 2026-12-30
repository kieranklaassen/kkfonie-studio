---
'@kieranklaassen/kkfonie-studio': minor
---

**Breaking:** the package is `@kieranklaassen/kkfonie-studio`, which was `@kieranklaassen/live-mix`, and its program is `kkfonie-studio`, which was `live-mix`. An app can keep its imports as they are when its `package.json` names the package under the old name: `"@kieranklaassen/live-mix": "github:kieranklaassen/kkfonie-studio#<sha>"`.

What the tools say to an agent names Kkfonie Studio too, where it named Live Mix.

Names that saved work or an app depends on stay as they were: `LIVE_MIX_HOME`, the folders `~/.live-mix`, `~/live-mix` and `./live-mix`, what a browser keeps under `live-mix:versions` and `live-mix:control-map`, `LIVE_MIX_VERSION`, `LiveMixProvider` and the `--lm-*` variables, the program of the plug-in host and `window.liveMixHost`, and the `live-mix: ` in front of the engine's errors.
