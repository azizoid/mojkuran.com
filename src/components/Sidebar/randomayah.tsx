import useSWR from 'swr'
import { buildUrl } from '@/helpers/buildUrl'
import { soorahAyahTitle } from '@/helpers/soorahAyahTitle'
import type { DisplayData } from '@/helpers/types'
import { fetcher, shouldRetryOnError } from '@/utility/fetcher'
import { Card } from '../Card/Card'
import { LoaderDots } from '../LoaderDots'

export const RandomAyah = () => {
  const {
    data,
    isLoading,
    error: isError,
  } = useSWR('/api/v2/random', fetcher<DisplayData>, {
    shouldRetryOnError,
    revalidateOnMount: true,
    dedupingInterval: 60 * 60 * 1000,
  })

  if (isError) return null
  if (isLoading || !data) {
    return <LoaderDots />
  }

  const { soorah, ayah, content } = data

  return (
    <Card title={soorahAyahTitle(soorah, ayah)}>
      <h6>
        <a href={buildUrl(soorah, ayah)} className="text-blue-400 hover:underline">
          {content}
        </a>
      </h6>
    </Card>
  )
}
