# Recipe: the beat and breath family

This is for writing or changing one of the nine beat and breath devices in
C++. They share three kit headers. None is part of `kit.h`: include `kit.h`,
then the one you need. Each header opens with a usage sketch and has its own
native test (`cpp/test/beat_test.cpp`, `colour_test.cpp`, `band_test.cpp`).
Do not change these headers for one device or copy a law into a device. If
something is wrong or missing, fix it in the header so every device gets the
fix. What the techniques are is in
[beats and pulses](../concepts/beats-and-pulses.md).

## What each header gives

| Header     | Piece                                     | Call                                                                                                                                                       |
| ---------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `beat.h`   | Slow clock, a phase in cycles in `double` | `clock.phase`, then `clock.step(kit::SlowClock::increment(hz, sr))`; `advance(increment, n)` for `n` samples at a steady rate                              |
|            | Tone pair                                 | `kit::tone_pair(kit::sin_cos(carrier), kit::sin_cos(half_beat.phase))` gives `hi` and `lo`; `second_partial` and `third_partial` for the next two partials |
|            | Ears law                                  | `kit::to_ears(kit::ear_gains(ears), hi, lo, &left, &right)`                                                                                                |
|            | Rate glide                                | `glide.set(base, target, seconds, voice_open)`, `glide.key()`, `glide.step()` each sample or `glide.advance(frames)`                                       |
|            | Pulse                                     | `kit::pulse_shape(hz, duty, edge_seconds)`, `gate.next(phase, shape, increment)`, `kit::pulse_gain(open, kit::pulse_floor(depth))`                         |
| `colour.h` | Independent noise streams                 | `rng.seed(n)` in `init`, `rng.bipolar()` each sample                                                                                                       |
|            | Colour filter, one a channel              | `filter.init(sr)`, `filter.set_colour(c)`, `filter.process(white)`; RMS is `kit::kColourRms`                                                               |
| `band.h`   | Three-way split, one a channel            | `split.set(low_hz, high_hz, sr)`, `split.process(x)` gives `low`, `band`, `high`                                                                           |

Call `kit::SineTable::init()` in `init` before you use the pair or the pulse.

`split.set` keeps High at least half an octave (a factor of √2) over Low,
and both under 0.45 of the sample rate. Ear Shift and Band Pulse say so in
High's description, and their displays draw the edge where it is held.

## The pair and the ears

A voice owns a carrier phase `c`; the device owns one half-beat phase `h`
that turns at half of Beat. The tones are `hi = sin(2π(c + h))` and
`lo = sin(2π(c - h))`, so `hi` is Beat hertz above `lo` on every key and all
pairs turn together. Keep both phases in `double`.

The left ear gets the higher tone, on every device. With Ears `e`,
`same = (1 + e) / 2` and `other = (1 - e) / 2`; left is `same·hi + other·lo`,
right is `other·hi + same·lo`. For Ear Shift, the sign that sends the left
ear up was set by measurement.

At Ears 0 the two sides are identical. The mid is `(hi + lo) / 2` at every
setting, so the mono sum is a full beat whatever Ears says. Side over mid is
`20·log10(e)` dB. Every Ears, Width and Offset description says what speakers
or a mono fold give. Width on two unlike noises uses the same law.

## Restarting and idling

- Instruments restart everything free-running at the sample where a key
  arrives with no voice active, as `cpp/devices/dusk/dusk.h` does: clocks to
  phase 0, gates and the control clock reset, smoothers snapped to their
  targets. A later key joins what is running. The half-beat phase at 0 is the
  beat's crest; the pulse at phase 0 starts to rise.
- Effects never stop their clocks. When idle, an effect runs the same sums
  for every frame and writes silence, as `cpp/devices/pulses/pulses.h` does.
  Nothing restarts on waking.
- Nothing is scheduled per host block. Marks, strikes and turns come from the
  sample clock.
- Seed every generator in `init` with fixed seeds, so two `init` calls give
  the same render.

## The glide

`rate(t) = base · (target / base)^min(t / T, 1)`, with `t` in samples since
it started. `reset` and any change of base, target or time arm it. Armed with
a voice open, it starts at once; with none, at the first key (`key()`). It
counts on through releases, new keys and idle blocks (`advance(frames)`
equals that many steps exactly), then holds at the target. A time of 0 is
off. Only moving a control runs it again, and the control's description says
so. Its place (0 to 1) and state can be read for a display. The rate is
refreshed every 32 of the glide's own samples, never on a block edge.

## The pulse

The pulse is on from phase 0 for Duty of the period, between the half
heights of two half-cosine edges of Edge seconds. Edge is held to half of the
shorter of the on and off times (6.25 ms at 40 Hz and half Duty). Depth `d`
sets the gap to `(1 - d)²`: 0 at Depth 1, and a gain of exactly 1 at
Depth 0. A pulse only turns down. The right ear reads the same clock Offset
later: `kit::wrap_phase(phase - offset_in_turns)`. `kit::PulseGate` never
moves faster than a quarter over its own edge, so a change of Rate, Duty or
Edge mid-pulse becomes one more edge. Smooth Depth like any gain.

## Noise and sample rate

White noise is one value per sample, so its level per hertz falls 3 dB when
the rate doubles. `kit::ColourFilter` gives the same RMS and level per hertz
at any rate. White noise a device filters itself needs scaling:
`kit::white_gain(sr)` does it while the filter is well under half the rate.
Isochronic, whose bands follow the keys up towards it, works out what each
band lets through instead (`band_power` in `isochronic.h`). Two
`kit::StreamRng` streams are unlike; two `kit::Rng` are one sequence at two
places.

## The split

`low + band + high` is flat in level but turned in phase: an all-pass of the
input. An effect built on it has no dry path beside it. Guard the input
before the split (not-a-number becomes silence) and call `reset()` if a bad
sample got through.

## Room for a full pool

An instrument turns the sum of its keys down by the root of their power once
it passes one key's worth (Twin Bars counts each key's two low tones;
Coloured Noise has one bed, as loud as its loudest key). Volume comes next,
and `kit::soft_clip` last: linear to 0.5, bent from there to 1. At the
default patch that holds a full pool at full gain under the knee on every
device but Twin Bars, whose overtones take sixteen ids on one pitch 2.9 dB
over.

Not covered: what a device adds beside the scaled keys (Binaural's bed,
Isochronic's noise with Air, Breath Pacer's marks and air, Twin Bars'
overtones) and a preset's Volume. So measure every preset with a full pool at
full gain, on a chord and with every id on one pitch. Many presets do pass
the knee; the figures are in [devices.md](../devices.md) and each device's
`WEAK.md`.

## Checks every harness has

- Stepped silences (20 ms steps across fall time plus hold, and one long
  one) at block sizes 1, 128, 2048 and ragged, each matching the 128-frame
  render to 1e-6, with a control moved inside the silence.
- A knob moved in silence, while idle, and off the control beat.
- `suddenness()` under 0.15 for steal, restrike, note off and each smoothed
  control thrown end to end, at several places in the device's cycle.
- For effects: NaN, infinity and 1e30 at the input.
- Rates, levels and noise balance at 44.1, 48 and 96 kHz; a second `init`
  that equals the first; `report_cost`.

Every claim about sound is a measurement of a render. Say what only an ear
can judge.

## Displays

A display draws a time axis and never flashes. Draw the pulse or the pair as
a still shape over time, from the device's own formula. A mark may show the
place in a breath, a sweep, a glide or a halving. The beat or pulse phase is
a moving mark only at 3 Hz or under. Output level is averaged over one
second, and a held key is lit while held, not once per pulse. The display
test checks this with a timed draw.

## Words

Use plain words and no dashes. Descriptions are at most 170 characters and
end in a full stop. Nothing is named after or compared with a product, maker,
artist or piece of music. No name, description, preset, label or display
text says what a sound is for or what it does to a listener: names say what
is heard (a rate in words, a colour, a material). The word stems that must
not start any word are in `src/react/__tests__/family-words.test.ts`. A
device whose Ears default is above 0 opens its description with "On
headphones".
