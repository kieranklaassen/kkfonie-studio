// One voice: node one.mjs <piece> <voice> <dir>. Kept from last time when nothing of it has changed.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { render, wav } from './player.mjs'
import { perform } from './perform.mjs'
const [, , id, name, dir] = process.argv,
  W = path.resolve(dir, '../../w'),
  { default: P } = await import(`./${id}.mjs`),
  choices = (d, key) => JSON.parse(fs.readFileSync(`${W}/${d}.json`)).params.find((p) => p.key === key).choices,
  p = perform(P, name, choices),
  probe = p.knobs.map((k) => {
    const out = []
    for (let t = 0; t < P.seconds; t += 0.25) out.push(k.f(t).toFixed(4))
    return [k.key, out]
  }),
  press = p.notes.map((n) => n.press && [0.1, 0.5, 0.9].map((u) => n.press(n.t + u * (n.end - n.t)).toFixed(4))),
  hash = crypto
    .createHash('sha1')
    .update(JSON.stringify([p.id, p.notes, press, probe, p.steps, P.seconds]))
    .update(fs.readFileSync(`${W}/${p.id}.wasm`))
    .update(fs.readFileSync(new URL('./player.mjs', import.meta.url)))
    .digest('hex')
fs.mkdirSync(dir, { recursive: true })
const kept = `${dir}/${name}.hash`
fs.writeFileSync(
  `${dir}/${name}.json`,
  JSON.stringify(p.notes.map((n) => [+n.t.toFixed(4), +n.end.toFixed(4), n.m, +n.gain.toFixed(3)])),
)
if (!(fs.existsSync(kept) && fs.readFileSync(kept, 'utf8') === hash && fs.existsSync(`${dir}/${name}.wav`))) {
  // probing has moved the knobs on; begin again
  const q = perform(P, name, choices),
    out = await render(q.id, W, q, P.seconds)
  wav(`${dir}/${name}.wav`, out)
  fs.writeFileSync(kept, hash)
  console.log(id, name, 'peak', out[0].reduce((m, x) => Math.max(m, Math.abs(x)), 0).toFixed(3), q.notes.length, 'notes')
}
