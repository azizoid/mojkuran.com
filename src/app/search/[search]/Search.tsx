'use client'
import { TerminalIcon } from 'lucide-react'

import { useState } from 'react'
import useSWR from 'swr'
import { SOORAH_LIST } from '@/assets/soorah-list-object'
import { LoaderDots } from '@/components/LoaderDots'
import { Pagination } from '@/components/Pagination/Pagination'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { ResponseErrorType, ResponseProps } from '@/helpers/types'
import { fetcher, HttpError, shouldRetryOnError } from '@/utility/fetcher'
import { useSearchQuery } from '@/utility/useSearchQuery'
import { SearchAyah } from './SearchAyah'

const Search = () => {
  const search = useSearchQuery()
  return <SearchResults key={search} searchQuery={search} />
}

function SearchResults({ searchQuery }: { searchQuery: string }) {
  const [currentPage, setCurrentPage] = useState(1)
  const { data, error, isLoading } = useSWR(
    searchQuery.length > 2
      ? (['/api/v3/search', { search: searchQuery, page: currentPage }] as const)
      : null,
    ([url, body]) => fetcher<ResponseProps | ResponseErrorType>(url, body),
    { shouldRetryOnError, dedupingInterval: 60 * 60 * 1000 }
  )

  if (isLoading) {
    return <LoaderDots />
  }

  if (error || data?.out === null) {
    const invalid = error instanceof HttpError && [400, 413].includes(error.status)
    const message = invalid
      ? 'Provjerite unos. Pretraga prihvata najviše 8 riječi i 128 znakova.'
      : 'Pretraga trenutno nije dostupna. Pokušajte ponovo.'
    return (
      <Alert variant="destructive">
        <TerminalIcon className="h-4 w-4" />

        <AlertDescription>{error ? message : 'Riječ nije pronađena'}</AlertDescription>
      </Alert>
    )
  }

  const paginateLinks =
    data?.paginate?.total && data.paginate.total > data?.paginate?.perPage ? (
      <li className="list-group-item py-2">
        <Pagination
          activePage={data?.paginate.currentPage}
          itemsCountPerPage={data?.paginate.perPage}
          totalItemsCount={data?.paginate.total}
          pageRangeDisplayed={5}
          onChange={setCurrentPage}
        />
      </li>
    ) : null

  return (
    <ul className="list-none divide-y divide-gray-100 bg-white text-gray-700">
      {paginateLinks}

      {data?.out?.map((ayah) => {
        const sajda = SOORAH_LIST[ayah.soorah]?.sajda
        return <SearchAyah data={ayah} sajda={sajda} mark={searchQuery} key={ayah.id} />
      })}

      {paginateLinks}
    </ul>
  )
}

export default Search
