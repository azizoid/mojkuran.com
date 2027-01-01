'use server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import type { DisplayData } from '@/helpers/types'

export type QuranRecord = DisplayData & {
  arabic: string
  transliteration: string
  juz: number
}

const dataDir = (soorah: number) =>
  path.join(process.cwd(), 'src', 'data', 'quran', `${soorah}.json`)

// Each static export worker reads at most 114 files. Leave dev reads uncached
// so edits to the source files are immediately visible.
const soorahs = new Map<number, Promise<QuranRecord[]>>()

async function readSoorah(soorah: number): Promise<QuranRecord[]> {
  const rows = JSON.parse(await readFile(dataDir(soorah), 'utf8'))
  if (!Array.isArray(rows) || !rows.length) {
    throw new Error(`Invalid data for soorah ${soorah}`)
  }
  return rows
}

export function loadSoorah({ soorah }: { soorah: number }) {
  if (process.env.NODE_ENV === 'development') return readSoorah(soorah)
  const cached = soorahs.get(soorah)
  if (cached) return cached

  const pending = readSoorah(soorah).catch((error) => {
    soorahs.delete(soorah)
    throw error
  })
  soorahs.set(soorah, pending)
  return pending
}
