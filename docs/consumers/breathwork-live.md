# Consumer guide: Breathwork Live

Breathwork Live is a private app. A voice guides you while music plays under it, also on an
iPhone with the screen locked. If your app has a voice over music, set the studio up the same
way. The [adaptive session recipe](../recipes/adaptive-session.md) has the code.

## Setting it up

- Make one engine for each `AudioContext`, on the first tap. Every screen of the app shares it.
- End every sound at `engine.output`. On an iPhone, set its mode to `'element'`, so the sound
  goes on when the screen locks ([getting started](../getting-started.md#5-ios-element-output-mode-and-activation)).
- Add streamed sounds before you call `engine.activateOutput()`. That call unlocks them with the
  same tap.
- Send the music to a bus with a ducker, and the voice past that bus. In the bus, the voice would
  turn itself down.
- Key the ducker in `voice.onAttach`, so it still follows the voice after a reconnect.
- Mute the `<audio>` element of a WebRTC voice. Otherwise you hear the voice twice.

## Long sessions

Set `samples.budgetBytes`, or every decoded track stays in memory. Breathwork Live uses 256 MiB.
If your app decides itself what plays next, call `AudioTrack.play`, pass `retainSamples: false`
and hold the samples you still need.

## Checking it

The mocks in `@kieranklaassen/kkfonie-studio/testing` run the whole graph in Node. The rest you
check on a real iPhone: lock the screen, let the voice reconnect, and play a session of full
length. The [iPhone checks](../iphone-memory-and-element-source.md) have the steps for memory.
