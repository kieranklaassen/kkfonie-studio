// The piece that is played: the one named in PIECE, or else the one of all the ways.
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const file = process.env.PIECE
  ? pathToFileURL(path.resolve(process.env.PIECE)).href
  : new URL('./score.mjs', import.meta.url).href
export const { scenes, voices, END, lead = {}, desk } = await import(file)
