'use client'

import { Smartphone } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import useSWR from 'swr'
import { fetcher, shouldRetryOnError } from '@/utility/fetcher'
import { prayerTimesUrl } from '@/utility/prayerTimes'
import { LoaderDots } from '../LoaderDots'

const namazIosAppUrl = 'https://apps.apple.com/app/id6760599914'

const prayersListEmpty = [
  { id: 1, title: 'Zora', time: '--:--' },
  { id: 2, title: 'Izlazak', time: '--:--' },
  { id: 3, title: 'Podne', time: '--:--' },
  { id: 4, title: 'Ikindija', time: '--:--' },
  { id: 5, title: 'Akšam', time: '--:--' },
  { id: 6, title: 'Jatsija', time: '--:--' },
]

const desktop = '(min-width: 48rem)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(desktop)
  let timer: ReturnType<typeof setTimeout>
  function update() {
    clearTimeout(timer)
    // Sarajevo midnight always falls on a whole UTC hour, including DST changes.
    if (media.matches) {
      const hour = 60 * 60 * 1000
      timer = setTimeout(update, hour - (Date.now() % hour))
    }
    onChange()
  }
  media.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
  window.addEventListener('pageshow', update)
  update()
  return () => {
    clearTimeout(timer)
    media.removeEventListener('change', update)
    document.removeEventListener('visibilitychange', update)
    window.removeEventListener('pageshow', update)
  }
}

const getUrl = () => (window.matchMedia(desktop).matches ? prayerTimesUrl(new Date()) : null)
const serverUrl = () => null

export const PrayerWidget = () => {
  const url = useSyncExternalStore(subscribe, getUrl, serverUrl)
  const { data, error } = useSWR(url, fetcher<{ vakat: string[] }>, {
    shouldRetryOnError,
    dedupingInterval: 60 * 60 * 1000,
  })

  if (!url || error) return null
  if (!data) return <LoaderDots />

  const updatedPrayers = prayersListEmpty.map((prayer, i) => ({
    ...prayer,
    time: data.vakat[i] || '--:--',
  }))

  return (
    <div className="w-full text-sm">
      <div className="w-full bg-gray-700 px-4 py-2 text-white">
        <a
          href={namazIosAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          referrerPolicy="origin"
          aria-label="Otvori Nam.az iPhone aplikaciju u App Storeu"
          className="flex items-center justify-center gap-2 text-center text-sm font-medium text-white transition-opacity hover:opacity-85"
        >
          <Smartphone size={14} aria-hidden="true" className="text-green-300" />
          <span>Skini Nam.az aplikaciju za iPhone</span>
        </a>
      </div>

      <div className="grid grid-cols-2 divide-y lg:grid-cols-3">
        {updatedPrayers.map((prayer) => (
          <div
            key={prayer.id}
            className="flex place-content-center gap-2 p-2 hover:bg-gray-100 border-b"
          >
            <span className="text-right font-medium">{prayer.title}</span>
            <time className="tabular-nums">{prayer.time}</time>
          </div>
        ))}
      </div>
    </div>
  )
}
