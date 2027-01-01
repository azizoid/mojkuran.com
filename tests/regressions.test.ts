import assert from 'node:assert/strict'
import { test } from 'node:test'
import MiniSearch from 'minisearch'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import worker from '../functions/api'
import { ColoredText, coloredTextcolors } from '../src/components/ColoredText/ColoredText'
import { normalizeBosnian } from '../src/search/normalizeBosnian.mjs'
import { fetcher, HttpError, shouldRetryOnError } from '../src/utility/fetcher'
import { prayerTimesUrl } from '../src/utility/prayerTimes'
import { loadSoorah } from '../src/utility/quranData'

test('Sarajevo date changes at winter and summer midnight regardless of browser timezone', () => {
  for (const [iso, path] of [
    ['2026-12-31T22:59:59Z', '2026/12/31'],
    ['2026-12-31T23:00:00Z', '2027/1/1'],
    ['2027-07-01T21:59:59Z', '2027/7/1'],
    ['2027-07-01T22:00:00Z', '2027/7/2'],
  ]) {
    assert.equal(prayerTimesUrl(new Date(iso)), `https://api.vaktija.ba/vaktija/v1/77/${path}`)
  }
})

test('fetcher preserves status and SWR retries transient failures only', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 400 }))
  await assert.rejects(fetcher('/api/v3/search', { search: '' }), (error) => {
    assert.ok(error instanceof HttpError)
    assert.equal(error.status, 400)
    assert.equal(shouldRetryOnError(error), false)
    return true
  })
  assert.equal(shouldRetryOnError(new HttpError(413)), false)
  assert.equal(shouldRetryOnError(new HttpError(429)), true)
  assert.equal(shouldRetryOnError(new HttpError(503)), true)
  assert.equal(shouldRetryOnError(new TypeError('offline')), true)
})

test('static generation shares concurrent reads and propagates missing file errors', async () => {
  const first = loadSoorah({ soorah: 1 })
  assert.equal(first, loadSoorah({ soorah: 1 }))
  assert.equal((await first).length, 7)
  const missing = loadSoorah({ soorah: 999 })
  await assert.rejects(missing, { code: 'ENOENT' })
  const retry = loadSoorah({ soorah: 999 })
  assert.notEqual(missing, retry)
  await assert.rejects(retry, { code: 'ENOENT' })
})

test('transliteration retains repeated words, spaces, and the original color cycle', () => {
  const content = 'a a  b c d e f g h'
  const html = renderToStaticMarkup(createElement(ColoredText, { content }))
  assert.equal(html.replace(/<[^>]*>/g, ''), `${content} `)
  const colors = [...html.matchAll(/color:(#[a-f0-9]+)/g)].map((match) => match[1])
  assert.deepEqual(colors, [...coloredTextcolors, ...coloredTextcolors.slice(0, 2)])
})

test('search paginates exact matches before fuzzy matches and preserves accents', async () => {
  const docs = Array.from({ length: 32 }, (_, i) => ({
    id: i + 1,
    soorah: 2,
    ayah: i + 1,
    content: i === 0 ? 'kuće' : 'kuća',
  }))
  const records = Object.fromEntries(docs.map((doc) => [`2:${doc.ayah}`, doc]))
  const index = new MiniSearch({
    fields: ['content'],
    storeFields: ['soorah', 'ayah'],
    processTerm: normalizeBosnian,
  })
  index.addAll(docs)
  const env = {
    ASSETS: { fetch: async () => new Response() },
    SEARCH_DATA: {
      get: async () => ({
        json: async <T>() => records as T,
        text: async () => JSON.stringify(index),
      }),
    },
  }
  async function search(page: number) {
    const response = await worker.fetch(
      new Request('https://example.org/api/v3/search', {
        method: 'POST',
        body: JSON.stringify({ search: 'kuca', page }),
      }),
      env
    )
    assert.equal(response.status, 200)
    return response.json()
  }
  const first = await search(1)
  assert.equal(first.paginate.total, 32)
  assert.equal(first.out.length, 30)
  assert.equal(first.out[0].id, 2)
  const second = await search(2)
  assert.deepEqual(
    second.out.map((hit: { id: number }) => hit.id),
    [32, 1]
  )
  assert.deepEqual(second.out[0].matches, ['kuća'])
  assert.deepEqual(second.out[1].matches, ['kuće'])
  assert.equal((await search(3)).out, null)
})
