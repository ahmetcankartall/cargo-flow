import { useQuery } from '@tanstack/react-query'

import api from '../../../lib/api'

export interface Vehicle {
  id: string
  plate: string
  vehicleType: string
  groupName: string | null
  brand: string | null
  model: string | null
  year: number | null
  seatCount: number | null
}

interface VehiclesResponse {
  success: boolean
  data: Vehicle[]
}

export async function fetchVehicles(): Promise<Vehicle[]> {
  const response = await api.get<VehiclesResponse>('/vehicles')

  return response.data.data
}

export function useVehicles() {
  return useQuery({
    queryKey: ['vehicles'],
    queryFn: fetchVehicles,
  })
}
