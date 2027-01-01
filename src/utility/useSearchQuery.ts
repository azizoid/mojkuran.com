'use client'

import { useSyncExternalStore } from 'react'
import { decodePathSegment } from './decodePathSegment'

// The Worker serves the same static HTML for every search. Links and the form
// navigate with full page loads, so the pathname stays fixed after hydration.
const subscribe = () => () => {}
const serverQuery = () => ''
function browserQuery() {
  const [, route, query] = window.location.pathname.split('/')
  return route === 'search' && query ? decodePathSegment(query) : ''
}

export function useSearchQuery() {
  return useSyncExternalStore(subscribe, browserQuery, serverQuery)
}
