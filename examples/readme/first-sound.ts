import { createEngine } from '@kieranklaassen/kkfonie-studio'
import { createFeltPiano, createPlateReverb } from '@kieranklaassen/kkfonie-studio/dsp'

// Browsers only start audio after a click.
document.querySelector('button')!.onclick = async () => {
  const engine = createEngine({ context: new AudioContext() })
  const piano = await createFeltPiano(engine.context)
  const track = engine.addInstrumentTrack('piano', { device: piano })
  track.strip.addInsert(await createPlateReverb(engine.context, { params: { mix: 0.3 } }))

  for (const note of [50, 57, 60, 64, 65]) {
    track.noteOn(note, 440 * 2 ** ((note - 69) / 12))
  }
}
