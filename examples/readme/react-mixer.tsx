import '@kieranklaassen/kkfonie-studio/react/styles.css'
import { type Engine } from '@kieranklaassen/kkfonie-studio'
import { LiveMixProvider, MixerView, TransportBar } from '@kieranklaassen/kkfonie-studio/react'

// The hooks subscribe to the engine's change events; the kit is themed
// through --lm-* CSS variables. Pass `engine={null}` until the start gesture.
export function Studio({ engine }: { engine: Engine | null }) {
  return (
    <LiveMixProvider engine={engine}>
      <TransportBar />
      <MixerView returns={engine?.returnTracks} inputs={engine?.liveInputs} />
    </LiveMixProvider>
  )
}
