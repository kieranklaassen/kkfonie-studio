# Fingers on a note

Each note can have its own finger: while it sounds you can bend it, press into
it and slide along the key, so one note of a chord bends while the others stay.
Fingers come from an MPE controller, the pads of a Push 3, or a touch screen,
and you can record them into a phrase.

```ts
import { MpeReader, playFingers } from '@kieranklaassen/kkfonie-studio'

const reader = new MpeReader()
input.onmidimessage = ({ data }) => playFingers(track, reader.read(data)) // track: an instrument or InstrumentTrack
```

Everything here is exported from the package root, touches no page, and runs in
Node.

## The three axes

`FINGER_AXES` in [`Device.ts`](../src/core/devices/Device.ts):

| Axis    | What the finger does | Range                                            | At rest |
| ------- | -------------------- | ------------------------------------------------ | ------- |
| `bend`  | moves to the side    | semitones from the strike, 48 at most either way | 0       |
| `press` | leans on the key     | 0 to 1                                           | 0       |
| `slide` | moves along the key  | 0 (the near edge) to 1 (the far one)             | 0.5     |

An instrument takes them in `noteFinger(noteId, axis, value)`. The bend is
always pitch. What press and slide do is up to the instrument, and its page says
so. An instrument without fingers ignores them. Every compiled device has the
method, so check the descriptor ([which instruments](#which-instruments)).

`noteFinger` only means something for a sounding note. A finger that starts
bent, pressed or off centre is sent right after the `noteOn`.

## Every way in

Each reader turns its input into the same `FingerEvent`s: `down` with a note and
a velocity, `move` with an axis and a value, and `up`. `playFingers(target,
events, tuning?)` hands them to an instrument or an instrument track. `tuning`
is a function from a note number (which may have a fraction) to a frequency.

A finger's number is the note's id on the instrument. All readers share one
counter (`nextFinger`), so a controller and a touch screen can play one
instrument at once.

### An MPE controller

`MpeReader` takes whole MIDI messages. With `MidiInput`, use `onBytes(listener)`,
which gives every message as it came.

- It follows the lower and upper zones. A controller that announces its zones
  is believed. Before that, all channels form one lower zone with channel 1 as
  master (`lower`, `upper` set the member channels up front; 0 and 0 is a plain
  keyboard).
- Bend ranges are read from the controller (RPN 0). Until then they are
  `bendRange` (48) on member channels and `masterBendRange` (2) on the master.
- Slide is controller 74, press is channel pressure. Poly key pressure is read
  too.
- The master channel's bend, pressure and slide apply to every note of the
  zone, and its sustain pedal holds them. `pedal: 'pass'` leaves the pedal out.
- A plain one-channel keyboard works: its notes are fingers sharing one bend.
- `release()` lifts every finger, for a pulled cable. `reset()` also forgets the
  zones.

`MpeWriter` goes the other way: notes and fingers to MIDI, one channel per note.
Hosted plug-ins are played through it ([who passes it on](#who-passes-it-on)).

### The pads of a Push

```ts
const pads = new PushFingers({ layout: { layout: 'in-key', root: 0, steps, octave: 3 } })
push.on((event) => playFingers(track, pads.read(event)))
await push.open({ aftertouch: 'mpe' })
```

A Push 3 opened this way sends bend, press and slide for each pad. A finger
moved onto the next pad gets that pad's note, in a scale too. A Push 2 sends
pressure only. [push](./push.md#fingers-on-the-pads) says what the device sends.

### A touch screen

`GlassFingers` reads pointers on a surface of keys: a tablet, a phone or a
mouse. `glassKeys({ columns, rows?, lowest, steps?, root?, rowKeys? })` lays out
the keys: every semitone or a scale's notes, in rows (a fourth apart by default)
or one row as a ribbon.

```ts
const surface = new GlassFingers({
  keys: glassKeys({ columns: 10, rows: 4, lowest: 50, root: 2, steps: [0, 2, 3, 5, 7, 8, 10] }),
  width: element.clientWidth,
  height: element.clientHeight,
})
const at = (event) => glassPointer(event, element.getBoundingClientRect())

element.onpointerdown = (event) => {
  element.setPointerCapture(event.pointerId)
  playFingers(track, surface.down(at(event)))
}
element.onpointermove = (event) => playFingers(track, surface.move(at(event)))
element.onpointerup = (event) => playFingers(track, surface.up(at(event)))
element.onpointercancel = (event) => playFingers(track, surface.cancel(at(event)))
```

Give the element `touch-action: none`, or the browser treats a moving finger as
a scroll and cancels it.

- Bend: halfway to the next key is halfway to its note. A finger has to leave
  `deadZone` (default 0.15 of a key) before it bends, so a rolling finger stays
  in tune; once it leaves, the pitch catches up.
- Settle: with `settle` (`true` or `{ afterMs: 120, overMs: 160 }`), a finger
  that slid and then rests glides to the note of the key under it. Call
  `tick(timeMs)` every frame for that. Without it the pitch stays where the
  finger is.
- Slide: the place on the key, from its lower edge to its upper one.
- Press: a pen's pressure, or a pressure-sensing screen's. Otherwise it is how
  far the finger flattens once down. A screen that reports neither pressure nor
  size sends no press. Chromium reports a new size only when the finger also
  moves.
- Velocity: how much of the finger lands at once, compared with earlier
  touches. Without a size it is `velocity` (default 0.7).
- `held` lists every finger down with its place and values, for drawing.
- `resize`, `keys` and `release` are for a surface that changes. A finger that
  is down keeps the keys it struck.

`playground/fingers.html` (`pnpm playground`, then `/fingers.html`) is a bare
canvas surface with a plain voice that draws what each finger sends. Its button
lets MIDI in, for a controller or a Push.

## Recording fingers

A phrase note (`PhraseNote`) can carry `fingers`: for each axis, a line of
points, each a time in seconds from the note's start and a value.

```ts
const notes = [
  {
    atSec: 0,
    durSec: 2,
    note: 57,
    fingers: {
      bend: [
        [0.4, 0],
        [0.9, 2],
      ],
      press: [
        [0, 0.2],
        [2, 1],
      ],
    },
  },
]
```

Lines are straight between points. Before the first point an axis is at rest;
after the last it stays there, through the release too. `renderPatch` follows
the lines every 128 frames. `phraseAtTempo` stretches them with the notes.

`FingerTake` records such notes from what you play:

```ts
const take = new FingerTake()
take.add(reader.read(data), context.currentTime - startedAt)
const notes = take.notes(context.currentTime - startedAt)
```

`thinFingers` keeps the fewest points whose line stays within 2 cents of every
bend sent and within 0.01 of every press and slide (`FINGER_TOLERANCE`).
`FingerTake` thins as it records. `FingerWalk` follows recorded lines against a
clock, for playing a phrase live.

The [score](./score.md) has no notes, so it has no fingers. To keep a phrase
with a score, put it in the `meta` of a clip or of the score; `fingers` is
plain JSON. A game's bank and a [piece](./pieces.md) have no fingers either.

## Which instruments

A device has fingers when its descriptor says `fingers: true`
(`DeviceDescriptor`). Ask the registry:

```ts
const withFingers = registry.list().filter(({ fingers }) => fingers)
```

Your own instrument gets them with `fingers: true` in its `device.json` and
`device_note_finger` in its C++
([devices](./concepts/devices.md#wasm-devices-and-the-c-abi)).

## Who passes it on

| What                                         | `noteFinger`                                                       |
| -------------------------------------------- | ------------------------------------------------------------------ |
| `WasmDevice`                                 | passed to the instrument, when it has fingers                      |
| `InstrumentTrack`                            | passed to its device                                               |
| `renderPatch`                                | played from `PhraseNote.fingers`                                   |
| `WamDevice`, `NativeDevice`                  | with `mpe: true`, as MIDI on a channel per note; absent without it |
| The stand-in for a plug-in that is not there | absent: it plays nothing                                           |
| Note makers                                  | absent: they write notes of their own from the ones held           |
| The engine of a game                         | absent: its notes have no fingers                                  |
| Racks                                        | they are effects and take no notes                                 |

Set `mpe: true` only for a plug-in that reads MPE.

## Untested

- Tablets and phones. Whether an iPad browser reports finger size is not known;
  if it does not, there is no press and every note lands at `velocity`.
- MPE controllers, a Push of either kind, and plug-ins that read MPE have not
  been tried. The MIDI readers are tested against messages written from the
  MPE standard.
- iPad and iPhone browsers have no Web MIDI, so there touch is the only way in.
