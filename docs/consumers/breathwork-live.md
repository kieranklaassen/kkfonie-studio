# Consumer guide: Breathwork Live

In Breathwork Live, the music gets quieter when someone speaks. To do the same in your app,
put the music on its own bus. The [adaptive session recipe](../recipes/adaptive-session.md) has the code.

## Setting it up

- Make one engine for each `AudioContext`, on the first tap. Every screen of the app shares it.
- End every sound at `engine.output`. On an iPhone, set its mode to `'element'`, so the sound
  goes on when the screen locks ([getting started](../getting-started.md#5-ios-element-output-mode-and-activation)).
- Add streamed sounds before you call `engine.activateOutput()`. That call unlocks them with the
  same tap.
- Add a ducker to the music bus. Keep the voice off that bus or it will turn itself down too.
- Use `voice.onAttach` to tell the ducker which voice to follow each time it connects.
- Mute the `<audio>` element of a WebRTC voice. Otherwise you hear the voice twice.

## Long sessions

Set `samples.budgetBytes` to limit how much decoded audio the engine keeps in memory. When a
new sample puts it over budget, the engine drops the least recently used samples first. It
keeps anything pinned or held for playback.

## Checking it

Test the routing in Node with `@kieranklaassen/kkfonie-studio/testing`. On a real iPhone,
lock the screen and check that you still hear both tracks. Reconnect the voice and check that
the music gets quieter again. For a full session, [check memory use](../iphone-memory-and-element-source.md).
