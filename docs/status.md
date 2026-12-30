# What is stable

Kkfonie Studio is `0.x` and one person maintains it. A minor version can break your app, so pin the commit you use. There is no support promise.

| Part                                                       | State                                                                       |
| ---------------------------------------------------------- | --------------------------------------------------------------------------- |
| Engine, mixer, transport, clips, samples, live input       | Stable                                                                      |
| Devices, racks, latency compensation                       | Stable. The Felt piano is experimental, because it is heavy on a phone      |
| Automation, modulation, MIDI and OSC controllers           | Stable                                                                      |
| Score, undo, version history                               | Stable. Older scores are converted when you load them                       |
| AI agent tools and limits                                  | Stable. Tools get added                                                     |
| Session grid and stretched clips                           | Stable. Stretching needs `signalsmith-stretch`                              |
| Offline render, stems, WAV, recording                      | Stable                                                                      |
| React hooks and kit                                        | Stable                                                                      |
| [Performing a set](./perform.md)                           | New                                                                         |
| [Music and sound effects without a browser](./headless.md) | New. Tried on Linux and macOS, not on Windows                               |
| [Your own sounds](./sound-library.md)                      | New. Not tried on Windows or network drives                                 |
| [The sound of a game](./game-audio.md)                     | New. Tried in Chromium, not in Safari, Firefox or on a phone                |
| [Stem separation](./separation.md)                         | New. You bring your own model                                               |
| [VST3 and Audio Unit plug-ins](./native.md)                | New. Tested with small test plug-ins, not with commercial ones              |
| [WebAudioModules](./wam.md)                                | Works, not used much                                                        |
| npm                                                        | Nothing released yet. [Install from GitHub](./getting-started.md#1-install) |
