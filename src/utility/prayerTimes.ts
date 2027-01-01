const sarajevoDate = new Intl.DateTimeFormat('en', {
  timeZone: 'Europe/Sarajevo',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

export function prayerTimesUrl(now: Date) {
  const parts = sarajevoDate.formatToParts(now)
  const date = ['year', 'month', 'day']
    .map((name) => parts.find((part) => part.type === name)?.value)
    .join('/')
  return `https://api.vaktija.ba/vaktija/v1/77/${date}`
}
