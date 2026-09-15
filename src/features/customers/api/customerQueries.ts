import { useQuery } from '@tanstack/react-query'

import api from '../../../lib/api'

export interface Customer {
  id: string
  name: string
  code: string | null
  phone: string | null
  email: string | null
  taxNumber: string | null
  address: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
}

interface CustomersResponse {
  success: boolean
  data: Customer[]
}

export async function fetchCustomers(): Promise<Customer[]> {
  const response = await api.get<CustomersResponse>(
    '/customers',
  )

  return response.data.data
}

export function useCustomers() {
  return useQuery({
    queryKey: ['customers'],
    queryFn: fetchCustomers,
  })
}