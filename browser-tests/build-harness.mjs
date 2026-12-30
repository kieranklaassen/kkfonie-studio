// Bundles the page-side harness with esbuild. The package itself is left
// external and rewritten to its served location under /dist, so the page
// runs the built library (worklets and WASM resolve relative to /dist exactly
// as they do for a consumer) rather than a second copy of the sources.

import { build } from 'esbuild'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const outdir = `${here}.build`

const SUBPATHS = {
  '@kieranklaassen/kkfonie-studio': '/dist/index.js',
  '@kieranklaassen/kkfonie-studio/dsp': '/dist/dsp/index.js',
  '@kieranklaassen/kkfonie-studio/testing': '/dist/testing/index.js',
  '@kieranklaassen/kkfonie-studio/native': '/dist/native/index.js',
  '@kieranklaassen/kkfonie-studio/separation': '/dist/separation/index.js',
  '@kieranklaassen/kkfonie-studio/analysis': '/dist/analysis/index.js',
  '@kieranklaassen/kkfonie-studio/visuals': '/dist/visuals/index.js',
  '@kieranklaassen/kkfonie-studio/headless': '/dist/headless/index.js',
  '@kieranklaassen/kkfonie-studio/game': '/dist/game/index.js',
}

/** @type {import('esbuild').Plugin} */
const servedPackage = {
  name: 'served-package',
  setup(builder) {
    builder.onResolve({ filter: /^@kieranklaassen\/kkfonie-studio(\/.*)?$/ }, (args) => {
      const path = SUBPATHS[args.path]
      if (!path) throw new Error(`browser-tests: no served location for ${args.path}`)
      return { path, external: true }
    })
  },
}

await mkdir(outdir, { recursive: true })
// harness.js is the real-audio golden's page; native.js the hosted plug-in page; load.js the engine load page;
// visuals.js the page the styles are drawn on.
for (const [name, entry] of Object.entries({
  harness: 'main.ts',
  native: 'native.ts',
  load: 'load.ts',
  visuals: 'visuals.ts',
})) {
  await build({
    entryPoints: [`${here}harness/${entry}`],
    bundle: true,
    format: 'esm',
    target: 'es2022',
    platform: 'browser',
    sourcemap: true,
    outfile: `${outdir}/${name}.js`,
    plugins: [servedPackage],
    logLevel: 'info',
  })
}
