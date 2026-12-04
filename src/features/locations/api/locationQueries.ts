import { useQuery } from '@tanstack/react-query'

import api from '../../../lib/api'

export interface Location {
  id: string
  code: string
  name: string
  city: string | null
  district: string | null
  address: string | null
  type: string | null
  latitude: number | null
  longitude: number | null
}

interface LocationsResponse {
  success: boolean
  data: Location[]
}

export async function fetchLocations(): Promise<Location[]> {
  const response = await api.get<LocationsResponse>('/locations')

  return response.data.data
}

export function useLocations() {
  return useQuery({
    queryKey: ['locations'],
    queryFn: fetchLocations,
  })
}
