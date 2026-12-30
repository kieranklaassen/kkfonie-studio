// KKF source stays private. The C++ lesson and native harness are a reference,
// not the source of the module shipped to the audio thread.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const devices = fileURLToPath(new URL('../cpp/devices/', import.meta.url))

export function verifyKkf(dir, id, outDir = dir) {
  for (const name of id ? [id] : readdirSync(devices)) {
    const manifest = join(devices, name, 'device.json')
    if (!id && !existsSync(manifest)) continue
    const { kkfSha256 } = JSON.parse(readFileSync(manifest, 'utf8'))
    if (!id && kkfSha256 === undefined) continue
    const bytes = readFileSync(join(dir, `${name}.wasm`))
    if (createHash('sha256').update(bytes).digest('hex') !== kkfSha256) {
      throw new Error(`${name}.wasm does not match the KKF build pinned in device.json`)
    }
    if (resolve(dir) !== resolve(outDir)) writeFileSync(join(outDir, `${name}.wasm`), bytes)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  verifyKkf('src/dsp/wasm', process.argv[2], process.argv[3])
}
