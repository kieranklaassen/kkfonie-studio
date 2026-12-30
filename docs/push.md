# Ableton Push 2 and Push 3

You can drive an Ableton Push from the browser: read its pads, buttons,
encoders and touch strip, light its LEDs in your own colours, and draw on its
display. What a pad or an encoder does is up to your app.

```ts
import {
  findPushPorts,
  PushDevice,
  PushDisplay,
  pushPadPitches,
} from '@kieranklaassen/kkfonie-studio'

const access = await navigator.requestMIDIAccess({ sysex: true })
const ports = findPushPorts(access)
if (!ports) throw new Error('No Push connected')

const push = new PushDevice(ports)
await push.open({
  colors: { root: { r: 255, g: 90, b: 0 }, scale: { r: 230, g: 230, b: 230 } },
})

// C major on the pads, in key, from C3.
const pads = pushPadPitches({ layout: 'in-key', root: 0, steps: [0, 2, 4, 5, 7, 9, 11], octave: 3 })
pads.forEach((pad, i) => {
  if (pad) push.setPad(Math.floor(i / 8), i % 8, pad.role === 'root' ? 'root' : 'scale')
})

push.on((event) => {
  if (event.type === 'pad' && event.on) {
    const pad = pads[event.row * 8 + event.column]
    if (pad) play(pad.note, event.velocity)
  }
  if (event.type === 'encoder' && event.encoder === 'track1') nudge(event.steps)
})

// The display, from a click.
const display = await PushDisplay.request()
await display.open()
display.show(context.getImageData(0, 0, 960, 160).data)

// Later: the device gets its palette and settings back.
await push.close()
await display.close()
```

|               | Module                                   | Runs over |
| ------------- | ---------------------------------------- | --------- |
| `PushDevice`  | `src/core/control/push`                  | Web MIDI  |
| `PushDisplay` | `src/core/control/push`                  | WebUSB    |
| pad layouts   | `pushPadPitches`, `pushPadPitch`         | pure      |
| `VirtualPush` | `@kieranklaassen/kkfonie-studio/testing` | nothing   |

Nothing here has run against a physical Push. It is tested against the
examples in the manual and against `VirtualPush`, which is written from the
same reading of the manual, so a misreading would pass both.

## Where the protocol comes from

For Push 2, Ableton publishes the
[Push 2 MIDI and Display Interface Manual](https://github.com/Ableton/push-interface)
(revision 1.1): the MIDI mapping, the LED palette and animations, the sysex
commands, the touch strip and the display's USB pixel format. Everything in
`protocol.ts` and `display.ts` that is not marked otherwise comes from it. The
manual is Ableton's and is not copied here; read it there.

Push 3 has no such document. It keeps Push 2's protocol (the same sysex header,
pad notes, encoder controllers and display format) and adds to it. The
additions come from open-source drivers that work with the hardware, and are
marked "Push 3" in the code:

- USB product id `0x1969` (Push 2 is `0x1967`; the vendor is `0x2982`).
- More buttons (`PUSH_3_BUTTONS`): the jog wheel's press and left and right
  clicks, the D-pad's centre, Save, Sets, Capture, Hot Swap, Add, Lock, Learn,
  the display button, and the small encoder's press.
- The jog wheel as a relative encoder (`jog`, controller 70).
- `New` is on controller 92, and controller 111 is the volume encoder's mode
  button, not `Browse`.
- MPE as a third pressure mode (`aftertouch: 'mpe'`), see
  [fingers on the pads](#fingers-on-the-pads).

## What the browser needs

- `PushDevice` needs Web MIDI with sysex: Chromium browsers and Firefox, on
  `https` or `localhost`, after the person allows it. Without sysex it still
  works with the seven default colours.
- `PushDisplay` needs WebUSB: Chromium browsers only, on `https` or
  `localhost`, from a click. Safari has neither.
- On Windows, WebUSB needs the WinUSB driver for the device. Whether Push's
  display interface gets it on its own is untested.
- One program at a time can hold the display. With Push enabled in Ableton's
  own software, `PushDisplay.open()` rejects ("Unable to claim interface").
- A standalone Push 3 has to be in control mode, connected over USB.
- Electron needs the `usb` permission and a `select-usb-device` handler.

## `PushDevice`

`findPushPorts(access)` picks the Push among the MIDI ports: the newer model
first, and the Live port before the User port. `parsePushPortName` reads the
port names macOS, Windows and Linux give. A third port under the device's name
(what is plugged into a Push 3's MIDI sockets) is not the Push; offer it as an
ordinary MIDI input.

`new PushDevice({ input, output, model?, port?, replyTimeoutMs? })`: `model` (2
or 3) and `port` are read from the port name when left out; a sysex question
waits `replyTimeoutMs` (default 250 ms) for its answer.

`open({ colors?, aftertouch?, touchStrip? })` asks the device who it is
(`identity`), sets its MIDI mode to the port in use, sets the pressure mode
(`aftertouch`: `'poly'` by default, `'channel'` or `'mpe'`), configures the
touch strip, puts `colors` in the palette, starts the LED animation clock, and
darkens every LED. `close()` undoes all of it.

Events (`on(listener)`):

| Event          | Fields                               |                                                                             |
| -------------- | ------------------------------------ | --------------------------------------------------------------------------- |
| `pad`          | `row`, `column`, `on`, `velocity`    | Row 0 is the bottom row, column 0 the left one                              |
| `pad-pressure` | `row`, `column`, `pressure` (0 to 1) | With `aftertouch: 'poly'` or `'mpe'`                                        |
| `pad-bend`     | `row`, `column`, `pads`              | Push 3 with `aftertouch: 'mpe'`: how far the finger is to the side, in pads |
| `pad-slide`    | `row`, `column`, `place` (0 to 1)    | Push 3 with `aftertouch: 'mpe'`: how high it is on the pad                  |
| `pressure`     | `pressure`                           | With `aftertouch: 'channel'`                                                |
| `button`       | `button`, `down`                     | Names in `PUSH_BUTTONS` and `PUSH_3_BUTTONS`                                |
| `encoder`      | `encoder`, `steps`                   | Relative; about 210 steps to a turn                                         |
| `touch`        | `control`, `touched`                 | A finger on an encoder or the strip                                         |
| `strip`        | `value` (0 to 1)                     | Bottom to top                                                               |
| `pedal`        | `pedal` (1 or 2), `value`            |                                                                             |

LEDs:

- `setPad(row, column, led)` and `setButton(button, led)`. `led` is a colour
  name from `colors`, a palette index, or `{ color, to, animation }` to pulse
  or blink between two colours (`pulseQuarter`, `blink8th`, …).
- Colour buttons (Play, Record, the two rows by the display, the scene buttons
  and a few more: `isRgbPushButton`) take colours. The others have a white LED
  and show the colour's brightness.
- `clear()` darkens everything. An LED is only sent when it changes, so you can
  set all 64 pads on every render.
- Your colours take palette entries 64 to 121 (`PUSH_PALETTE_SIZE`, 58 of
  them). The defaults at 0 and 122 to 127 (`PUSH_DEFAULT_COLORS`) are left
  alone. `setColors(colors)` changes them later; `color(name)` gives a name's
  palette index.
- `setLedBrightness(0..127)` sets all LEDs; `setDisplayBrightness(0..255)` the
  display's backlight (the device caps it on USB power).

Touch strip: `setTouchStrip(configuration)` chooses pitch bend or mod wheel,
whether the device or the host lights the LEDs, bar or point, and autoreturn.
With `{ hostLeds: true }`, `setTouchStripValue(0..1)` draws a bar from the
bottom; add `ledsBySysex` and `setTouchStripLeds(levels)` sets all 31.

## `PushDisplay`

The display is 960 × 160. `show(rgba)` takes canvas pixels
(`getImageData(0, 0, 960, 160).data`), converts them to the device's 16-bit
format and sends them over USB (about 328 kB a frame). While a frame is on its
way, the next one waits and a newer one replaces it, so calling `show` every
animation frame is fine. The device blanks after two seconds without a frame,
so the last one is resent once a second. `PushDisplay.granted()` finds a device
the person allowed before, without asking again. `settled()` resolves when the
frames sent so far are out.

## Pad layouts

`pushPadPitch(options, row, column)` and `pushPadPitches(options)` give the
MIDI note and role (`root`, `scale`, `outside`) of each pad for Push's two
layouts:

- `in-key`: only the scale's notes; rows `rowSteps` scale steps apart (default
  3, a fourth in a seven-note scale).
- `chromatic`: every semitone; rows `rowSemitones` apart (default 5).

`octave` is the MIDI octave of the bottom-left root (3 puts C3, note 48, there
in C). `rows` fills only that many bottom rows, for a split layout.

## Fingers on the pads

`PushFingers` turns pad events into notes with fingers for an instrument
([fingers](./fingers.md)). `pushPadBend(layout, row, column, pads)` is how far a
finger is bent when it lies `pads` pads to the side: as far as the layout's
note there, so in a scale one pad may be one semitone or two.

`aftertouch: 'mpe'` asks a Push 3 for its fingers. What is known of the reply
comes from an open driver that works with the device, and from Ableton's user
manual, which names no messages:

- Each finger on a pad gets its own channel, 2 to 16. The touch strip stays on
  channel 1.
- The press is the channel's pressure, the slide its controller 74.
- The bend is its pitch bend over 48 semitones either way. One pad to the side
  is one of those semitones, about 171 steps of the bend; `pads` is the bend
  divided by that.
- Bending has to be turned on in the device's own settings. The open driver
  turns it on with a sysex command that is in no published document; this
  driver does not send it, because it sends nothing reserved or undocumented.
- `close()` puts the device in channel pressure, Push 2's documented default. A
  Push 3 ships in MPE, so set it again on the device.

A Push 2 has no bend and no slide. Asked for `'mpe'`, the driver sets `poly`
and sends only `pad-pressure`. None of this has been tried on either device.

## Testing without a Push

`VirtualPush` is the device's side of the protocol. It stands in for the
browser's MIDI access and `navigator.usb`, plays the hands, and shows what a
device would show:

```ts
import { VirtualPush } from '@kieranklaassen/kkfonie-studio/testing'

const push = new VirtualPush({ model: 3 })
const device = new PushDevice(findPushPorts(push.midiAccess())!)
await device.open({ colors })

push.hitPad(0, 0, 100) // → { type: 'pad', row: 0, column: 0, on: true, velocity: 100 }
push.bendPad(0, 0, 1) // a finger slid to the next pad, on a model 3 in MPE
push.slidePad(0, 0, 0.8)
push.turn('track1', 4)
push.tap('play')

push.pad(0, 0).rgb // the colour the pad shows
push.padColors() // 8 rows of 8 '#rrggbb', top row first
push.pixel(10, 10) // a pixel of the display
expect(push.errors).toEqual([]) // nothing outside the documented protocol was sent
```

`errors` lists what a device would refuse: an undocumented sysex command, a
wrong argument count, display data without its frame header, a write before
the interface was claimed. Palette entries the manual does not list are
stand-in values.

`unplug()` pulls the cable (ports report `disconnected`, the display stops
taking frames) and `plug()` puts it back as the device powers up, so you can
test your reconnect.

## Limits

- The sysex commands the manual marks reserved (pad calibration and
  sensitivity, pedal configuration) are not sent; `pushSysex` throws for them.
- Whether a Push 3 pad bends is a device setting the driver does not change.
- Push 1 is a different device and is not matched.
- The device's statistics command (power source, uptime) is not exposed.
