# Ableton Link and Link Audio (`./native`)

[Ableton Link](https://www.ableton.com/link/) keeps the tempo, the beat and
(optionally) start and stop of every Link program on a local network together:
desktop programs, hardware, phone apps, another copy of yours. Link Audio, part
of the same library since Link 4, sends audio between them on that beat grid.
With it your app can join a Link session, send its master to other programs and
play a channel another program sends.

```ts
import { NativeHostClient, NativeLink } from '@kieranklaassen/kkfonie-studio/native'

const client = await NativeHostClient.connect(address) // as for hosted plug-ins
const link = await NativeLink.open(client)

if (link.available) {
  await link.set({ enabled: true, name: 'My app', bpm: 120 })
  link.onChange((state, previous) => {
    if (state.bpm !== previous.bpm) showTempo(state.bpm)
    if (state.peers !== previous.peers) showPeers(state.peers)
  })
}
```

Link runs through the plug-in host ([native](./native.md)), so it works in a
desktop shell and not in a browser tab: Link peers find each other by multicast
UDP (`224.76.78.75:20808`), and a page has no UDP. The host is built with
Ableton's own library, so what goes over the network is their implementation.

```
 page                                         plug-in host                network
 NativeLink ◄── JSON, …/control ──────────►  LinkSession  ◄── Link ───►  other peers
   beat ⇄ performance.now() ⇄ AudioContext     (Ableton's library)
 LinkAudioSender
   tap worklet ─► pump worker ── float32, …/link-audio ──►  a Link Audio channel
 LinkAudioReceiver
   playout worklet ◄─ intake worker ◄── float32, …/link-audio-in ──  a peer's channel
```

## Joining a session

`link.available` is false when the host was built without Link (`--no-link`).
Every call then does nothing and returns an idle state, so you need no second
code path.

`NativeLink.open(client, options)`:

| Option                             | Default             | What it does                                    |
| ---------------------------------- | ------------------- | ----------------------------------------------- |
| `now`                              | `performance.now()` | The page's clock in ms                          |
| `syncIntervalMs`                   | 1000                | How often the clock offset is measured; 0 never |
| `firstSyncs`                       | 6                   | Round trips measured before `open` resolves     |
| `setIntervalFn`, `clearIntervalFn` | globals             | Timers                                          |

`link.set(settings)` changes any of `enabled`, `name`, `bpm`, `quantum`,
`startStopSync` and `audio`. `link.refresh()` asks the host again,
`link.dispose()` stops listening.

`link.state` is the session as the host last described it:

| Field            | Meaning                                                                    |
| ---------------- | -------------------------------------------------------------------------- |
| `enabled`        | In the session: finding peers and following them                           |
| `peers`          | Other programs in the session                                              |
| `bpm`            | The session's tempo. Setting it (`link.set({ bpm })`) moves every peer     |
| `quantum`        | Beats in the bar this program keeps its place in (default 4)               |
| `beat`, `micros` | This program's beat at one moment on the host's clock                      |
| `playing`        | The shared transport, between peers that have start/stop sync on           |
| `startStopSync`  | Whether this program shares start and stop                                 |
| `audio`          | Link Audio is on: channels are announced and listed                        |
| `channels`       | The Link Audio channels peers send (`id`, `name`, `peerName`); not our own |

Peers share the tempo and the place in the bar (the beat modulo the quantum),
not the beat count: your beat 64 and a peer's bar 9 can be the same moment.

The host leaves the session when the last page that used Link disconnects.

## Where the beat is

`NativeLink` measures the offset between the host's clock and the page's
(`linkPing` round trips; the shortest recent one wins) and answers in page time:

```ts
link.beatAt() // the beat now
link.beatAt(performance.now() + 250) // a quarter second from now
link.localMsAtBeat(128) // when beat 128 falls, as a performance.now()
```

`OutputClock` turns page time into `AudioContext` time with the browser's
`getOutputTimestamp`, so the output latency the browser knows about is included:

```ts
import { OutputClock } from '@kieranklaassen/kkfonie-studio/native'

const output = new OutputClock(audioContext)
setInterval(() => output.sample(), 100) // keep it current

const when = output.contextTimeAt(link.localMsAtBeat(128))
source.start(when) // heard on beat 128
```

## Starting in time

```ts
// Play: timeline beat 0 should fall on a bar line of the session.
const atMs = await link.start(0, { playing: true })
transport.start(output.contextTimeAt(atMs))
```

`link.start(beat, { atMs?, playing? })` returns when `beat` falls. Alone in a
session, that is when you asked (now by default). With peers, it is the next
moment with the same place in the bar, so asking for beat 0 means "start on the
next bar line". `playing: true` also tells peers with start/stop sync that the
transport started; `link.stop(atMs?)` that it stopped.

When a peer starts the shared transport, `state.playing` turns true.
`await link.followStart(beat)` puts your `beat` where that start falls and
returns when.

## Staying in time

The audio device and the system clock drift apart by milliseconds over minutes.
To stay on the beat, compare a few times a second where your transport is with
where the session says it should be, and slide the transport by the difference:

```ts
const sessionBeat = link.beatAt(output.localMsAt(audioContext.currentTime))
const errorSec = (beatsOf(transport.position()) - sessionBeat) * (60 / link.state.bpm)
transport.nudge(-errorSec) // Transport.nudge slides a running transport
```

`Transport.nudge(deltaSec)` moves a playing transport without telling listeners.
Scheduled clips keep playing and later ones start by the new position. Use it
for corrections of a few milliseconds; use `seek` for a large jump.

`nudge` takes timeline seconds at any `transport.setRate`, but correcting while
the rate is not 1 undoes the rate change. Stop correcting while the rate is not
1, and decide afterwards whether to keep the offset or close it.

## When the tempo changes

Any peer can change the tempo. The library keeps time in seconds, so you choose:

- Clips keep their second: just show the new tempo. The timeline no longer lines
  up with the session's bars.
- Clips keep their beat: every `startSec` and the loop length are multiplied by
  `oldBpm / newBpm`, while each clip's audio keeps its speed and pitch.

For the second, keep a playing transport in its bar and sounding clips sounding
like this:

```ts
renderer.stretchTimeline(oldBpm / newBpm) // ScoreRenderer: announce the next edit
document.apply({ type: 'batch', ops: [loopLengthOp, ...clipStartOps] })
```

The renderer then stretches the transport with the clips (`Transport.rescale`)
and moves already scheduled starts with `Scheduler.rescale`. Without the
announcement the same edit lands in another bar and cuts sounding clips. Without
a score document, call `scheduler.rescale(() => { transport.rescale(ratio); /*
move the clips */ })` yourself.

## Sending audio: Link Audio

```ts
import { LinkAudioSender } from '@kieranklaassen/kkfonie-studio/native'

await link.set({ audio: true })
const main = await LinkAudioSender.create(audioContext, client, link, { name: 'Main' })
engine.master.addTap(main.input) // a copy of the master, after its inserts and limiter
```

Peers now see a channel `Main` from your peer `name`. Audio leaves the machine
only while some peer listens. Each block is stamped with the beat it is heard
at here, so the receiver can line it up.

| Option                    | Default                                                        | What it does                                                                                                      |
| ------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `name`                    | required                                                       | The channel's name                                                                                                |
| `channels`                | 2                                                              | 1 or 2                                                                                                            |
| `offsetMs`                | 0                                                              | Shifts when blocks are said to be heard, for an output whose latency the browser cannot see (a Bluetooth speaker) |
| `clockIntervalMs`         | 100                                                            | How often the pump gets the clock again                                                                           |
| `now`                     | `performance.now()`                                            |                                                                                                                   |
| `processorUrl`, `pumpUrl` | the package's `worklets/link-tap.js`, `worklets/link-audio.js` |                                                                                                                   |

It is 16-bit on the wire (Link Audio's format), at the context's sample rate.
`main.onStatus` reports `open` and `closed`; `main.onStats` the blocks sent and
those dropped because the connection to the host was backed up. This path shares
no memory, so the page need not be cross-origin isolated.

## Receiving audio: Link Audio in

```ts
import { LinkAudioReceiver } from '@kieranklaassen/kkfonie-studio/native'

await link.set({ audio: true }) // peers' channels are listed while Link Audio is on
const channel = link.state.channels.find((entry) => entry.name === 'Drums')
const drums = await LinkAudioReceiver.create(audioContext, client, link, { channel: channel.id })
drums.output.connect(track.input) // or wherever a microphone would go
```

`state.channels` lists every channel other peers send, with an `id` (for
`create`), its `name` and its `peerName`. The id lasts as long as the channel;
use the names to find it again in a later session. `drums.output` is a stereo
source node (a mono channel comes out of both sides). `dispose()` stops
listening. `client.info.linkAudioReceive` says whether the host supports
receiving; `create` throws if not.

| Option                      | Default                                                             | What it does                                                |
| --------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------- |
| `channel`                   | required                                                            | The `id` from `link.state.channels`                         |
| `delayMs`                   | measured                                                            | A fixed delay behind the sender instead of the measured one |
| `offsetMs`                  | 0                                                                   | As on the sender                                            |
| `clockIntervalMs`           | 100                                                                 | How often the intake gets the clock again                   |
| `now`                       | `performance.now()`                                                 |                                                             |
| `processorUrl`, `intakeUrl` | the package's `worklets/link-source.js`, `worklets/link-receive.js` |                                                             |

Every sample plays a fixed delay after the moment the sender heard it:

```
 heard at the sender at T   ─►   leaves `output` at the context time heard here at T + delaySec
```

The delay covers the network and your output latency. The receiver measures
the first quarter second of the channel and holds what it needs plus a margin.
`delaySec` is `null` until then; `onDelay` says when it is known, and again
when late blocks make it grow. It never shrinks. On one machine it is about the
output latency plus 25 ms. With `delayMs` you get the same delay every run, and
silence whenever a block arrives later than that.

So monitoring is always `delaySec` behind the peer. To place a recording of
`output` where it was played, move it earlier by `delaySec`, plus any latency
between your transport and the output.

The two machines' sample clocks differ (44.1 against 48 kHz, or a few parts per
million). The playout reads the stream at whatever speed keeps every block on
its moment, never changing speed by more than 0.2 %, and a channel at another
sample rate keeps its pitch. When your own output jumps by more than 5 ms, the
playout jumps too, with a 1 ms fade in.

- 16-bit on the wire, mono or stereo, at the sender's sample rate.
- A lost block is silence for its length; the rest stays on time.
  `drums.onStats` reports, once a second, blocks arrived, blocks lost, and
  `starvedFrames` played as silence (a silent peer counts here too).
- No shared memory, so no cross-origin isolation needed.

## Limits

- Desktop only.
- One tempo. Link has no tempo map and no time signature; each peer picks its
  own quantum.
- Timing relies on the output latency the browser reports. Where that is wrong,
  tempo and bar still match but the sound is early or late by a constant; fix it
  with `offsetMs`.
- Peers must reach each other by multicast on the same network. Guest Wi-Fi,
  some VPNs and firewalls block it. On macOS the first use shows the system's
  local network prompt (the host's `Info.plist` has the reason text).
- Tested in CI on Linux and macOS against Ableton's library on the same machine.
  Untested: other Link programs, two machines on a real network, real audio
  output, and Windows.

## Testing an application without the host

`FakePluginHost` (`@kieranklaassen/kkfonie-studio/testing`) answers the Link
messages too, with a session a test moves by hand:

```ts
const host = new FakePluginHost()
const client = await NativeHostClient.connect(FAKE_HOST_ADDRESS, {
  createSocket: host.createSocket,
})
const link = await NativeLink.open(client, { syncIntervalMs: 0 })

host.link.peerJoins({ bpm: 96 }) // link.state.peers === 1, bpm 96
host.link.peerSetsTempo(110)
host.link.peerStarts() // with start/stop sync on: link.state.playing
```

`new FakePluginHost({ link: false })` is a host built without Link.

## The messages

On `/control`, next to the ones in [native.md](./native.md#the-protocol-version-1).
`hello` gains `link` (the host has Link) and `linkVersion`.

| Method      | Params                                                | Result                                                    |
| ----------- | ----------------------------------------------------- | --------------------------------------------------------- |
| `link`      | any of `enabled name bpm quantum startStopSync audio` | the state (table above, plus `available`)                 |
| `linkPing`  |                                                       | `{ micros }`: the host's clock, answered without queueing |
| `linkStart` | `beat`, `atMicros?`, `playing?`, or `follow: true`    | the state, plus `atMicros`: when `beat` falls             |
| `linkStop`  | `atMicros?`                                           | the state                                                 |

`hello` also gains `linkAudioReceive` (true where the host can serve
`/link-audio-in`).

A `link` event carries the state whenever it changes by more than time passing
(tempo, peers, start/stop, channels, the beat moving as a session is joined),
to every connection that has used Link.

`/link-audio?token=…&name=…` opens a Link Audio channel called `name` for as
long as the connection lives. Binary frames, little-endian: `uint32` type
(`3`), frames, channels (1 or 2), sample rate; `float64` host microseconds at
which the first frame is heard; then interleaved `float32` samples.

`/link-audio-in?token=…&channel=…` listens to the channel with that `id` (from
`channels`) for as long as the connection lives; the host closes it at once
when the session has no such channel. The host writes binary frames,
little-endian: `uint32` type (`4`), frames, channels (1 or 2), sample rate;
`float64` host microseconds at which the first frame was heard at the sender;
`float64` the sender's count of the block (up by one each; a gap is a block
the network lost); then interleaved `float32` samples. Blocks are as long as
the pieces Link sends (about 128 frames). A page that stops reading is not
sent a backlog: past about a second of blocks, new ones are dropped.

## Building

Link is part of the default host build: `native/host/cmake/LiveMixLink.cmake`
pins the release (`Link-4.1`) and fetches it, or uses a checkout given with
`--link <dir>` / `$LINK_DIR` (with its submodules). `--no-link`
(`-DLIVE_MIX_HOST_LINK=OFF`) builds the host without it.

## Licensing

Ableton Link is licensed under the GPL, version 2 or later, or under a
proprietary licence from Ableton. A host binary built with it falls under the
GPL as well as JUCE's terms ([native.md](./native.md#licensing)); JUCE's AGPLv3
and the GPL combine. To ship a closed-source build you need Ableton's Link
licence (and their [guidelines](https://ableton.github.io/link/) apply), or
build with `--no-link`. This package's JavaScript contains none of Link's
code. Link is a trademark of Ableton AG.
