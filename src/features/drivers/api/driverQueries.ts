import { useQuery } from '@tanstack/react-query'

import api from '../../../lib/api'

export interface Driver {
  id: string
  firstName: string
  lastName: string
}

interface DriversResponse {
  success: boolean
  data: Driver[]
}

export async function fetchDrivers(): Promise<Driver[]> {
  const response = await api.get<DriversResponse>('/drivers')

  return response.data.data
}

export function useDrivers() {
  return useQuery({
    queryKey: ['drivers'],
    queryFn: fetchDrivers,
  })
}
