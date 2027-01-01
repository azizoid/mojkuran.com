'use server-only'
import { loadSoorah } from '@/utility/quranData'

export interface GetSoorahServiceProps {
  soorah: number
}

export const getSoorahService = (params: GetSoorahServiceProps) => loadSoorah(params)
