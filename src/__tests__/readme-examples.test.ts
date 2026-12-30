// The code samples of the README and of docs/examples.md are files under
// examples/readme, type-checked against src/ by `tsc -p examples/tsconfig.json`
// (part of `pnpm typecheck`). This test pins the fenced blocks to those files
// verbatim, so a sample cannot drift from what compiles: each block is announced
// by an HTML comment naming its file, and every file must be on one of the pages.

import { readFile, readdir } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'

const root = new URL('../../', import.meta.url)
const examplesDir = new URL('examples/readme/', root)

const MARKER = /<!-- example: (\S+) -->\s*\n```(\w+)\n([\s\S]*?)\n```/g

interface ReadmeExample {
  path: string
  lang: string
  code: string
}

async function readmeExamples(): Promise<ReadmeExample[]> {
  const pages = ['README.md', 'docs/examples.md'].map((page) =>
    readFile(new URL(page, root), 'utf8'),
  )
  return (await Promise.all(pages)).flatMap((page) =>
    [...page.matchAll(MARKER)].map(([, path, lang, code]) => ({ path, lang, code })),
  )
}

describe('README examples', () => {
  it('every examples/readme file is on one of the pages', async () => {
    const files = (await readdir(examplesDir)).filter((name) => /\.tsx?$/.test(name)).sort()
    const embedded = (await readmeExamples()).map((example) => example.path).sort()
    expect(files.length).toBeGreaterThan(0)
    expect(embedded).toEqual(files.map((name) => `examples/readme/${name}`))
  })

  it('every embedded block matches its file verbatim', async () => {
    const examples = await readmeExamples()
    expect(examples.length).toBeGreaterThan(0)
    for (const example of examples) {
      const file = await readFile(new URL(example.path, root), 'utf8')
      expect(example.lang, example.path).toBe(example.path.endsWith('.tsx') ? 'tsx' : 'ts')
      expect(example.code, example.path).toBe(file.replace(/\n$/, ''))
    }
  })

  it('embedded blocks import only the public entries', async () => {
    const entries = new Set([
      '@kieranklaassen/kkfonie-studio',
      '@kieranklaassen/kkfonie-studio/dsp',
      '@kieranklaassen/kkfonie-studio/react',
      '@kieranklaassen/kkfonie-studio/react/styles.css',
      '@kieranklaassen/kkfonie-studio/motion',
      '@kieranklaassen/kkfonie-studio/visuals',
      '@kieranklaassen/kkfonie-studio/testing',
      '@kieranklaassen/kkfonie-studio/wam',
    ])
    for (const example of await readmeExamples()) {
      const specifiers = [...example.code.matchAll(/from '([^']+)'|^import '([^']+)'/gm)].map(
        ([, from, side]) => from ?? side,
      )
      expect(specifiers.length, example.path).toBeGreaterThan(0)
      for (const specifier of specifiers) expect(entries.has(specifier), specifier).toBe(true)
    }
  })
})
