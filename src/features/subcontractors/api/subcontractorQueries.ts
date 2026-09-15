import { useQuery } from '@tanstack/react-query'

import api from '../../../lib/api'

export interface Subcontractor {
  id: string
  name: string
  phone: string | null
  email: string | null
  taxNumber: string | null
  address: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
}

interface SubcontractorsResponse {
  success: boolean
  data: Subcontractor[]
}

interface SubcontractorResponse {
  success: boolean
  data: Subcontractor
}

export async function getSubcontractors(): Promise<
  Subcontractor[]
> {
  const response =
    await api.get<SubcontractorsResponse>(
      '/subcontractors',
    )

  return response.data.data
}

export async function getSubcontractorById(
  id: string,
): Promise<Subcontractor> {
  const response =
    await api.get<SubcontractorResponse>(
      `/subcontractors/${id}`,
    )

  return response.data.data
}

export function useSubcontractors() {
  return useQuery({
    queryKey: ['subcontractors'],
    queryFn: getSubcontractors,
  })
}

export function useSubcontractor(id: string) {
  return useQuery({
    queryKey: ['subcontractors', id],
    queryFn: () => getSubcontractorById(id),
    enabled: Boolean(id),
  })
}