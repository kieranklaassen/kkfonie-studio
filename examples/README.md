# Examples

The code and documents that the docs show. A test checks that a page and its file are the same.

| Folder      | What it has                                | Shown in                                                   |
| ----------- | ------------------------------------------ | ---------------------------------------------------------- |
| `readme/`   | Code for an app                            | [README](../README.md) and [Examples](../docs/examples.md) |
| `pieces/`   | Pieces of music                            | [Pieces](../docs/pieces.md)                                |
| `sounds/`   | Sound effects                              | [Sound recipes](../docs/sound-recipes.md)                  |
| `banks/`    | The sound of a game                        | [The sound of a game](../docs/game-audio.md)               |
| `scripts/`  | What happens in a game, to rehearse a bank | [The sound of a game](../docs/game-audio.md)               |
| `library/`  | Calls that use your own sounds             | [Your own sounds](../docs/sound-library.md)                |
| `headless/` | Code for Node and for a game               | [Without a browser](../docs/headless.md)                   |

Render a piece or a sound with the program ([install it first](../docs/headless.md)):

```sh
kkfonie-studio make-music piece=pieces/kettle-on-the-stove.json
kkfonie-studio make-sound sound=sounds/three-knocks.json
```

Two pieces build on another one. Make `two-dusty-bars.json` before `dusty-bars-cut-up.json`, and `kettle-on-the-stove.json` before `kettle-late-at-night.json`. The last one is a whole call, so it has no name in front: `kkfonie-studio make-music pieces/kettle-late-at-night.json`.

To change an example, edit the file, run `pnpm format` and paste it into its page.
