import { useQuery } from '@tanstack/react-query'

import api from '../../../lib/api'

type ApiPriceListStatus = 'ACTIVE' | 'PASSIVE'
type ApiPriceListType = 'GENERAL' | 'SUPPLIER' | 'CUSTOMER' | 'INTERNAL'

interface PriceListPriceResponse {
  sortOrder: number
  amount: number
  currency: 'TRY' | 'USD' | 'EUR'
}

interface PriceListResponse {
  id: string
  status: ApiPriceListStatus
  listType: ApiPriceListType
  listName: string
  customerName: string | null
  subcontractorName: string | null
  startDate: string
  endDate: string
  description: string | null
  prices: PriceListPriceResponse[]
}

interface PriceListsResponse {
  success: boolean
  data: PriceListResponse[]
}

export type PriceListStatus = 'Aktif' | 'Pasif'
export type PriceListType = 'Genel' | 'Tedarikçi' | 'Müşteri' | 'İç Kullanım'

export interface PriceListPrice {
  sortOrder: number
  amount: number
  currency: 'TRY' | 'USD' | 'EUR'
}

export interface PriceList {
  id: string
  status: PriceListStatus
  listType: PriceListType
  listName: string
  prices: PriceListPrice[]
  startDate: string
  endDate: string
  companyList?: string
  description?: string
}

function mapStatus(status: ApiPriceListStatus): PriceListStatus {
  return status === 'ACTIVE' ? 'Aktif' : 'Pasif'
}

function mapListType(listType: ApiPriceListType): PriceListType {
  switch (listType) {
    case 'SUPPLIER':
      return 'Tedarikçi'
    case 'CUSTOMER':
      return 'Müşteri'
    case 'INTERNAL':
      return 'İç Kullanım'
    case 'GENERAL':
      return 'Genel'
  }
}

export async function fetchPriceLists(): Promise<PriceList[]> {
  const response = await api.get<PriceListsResponse>('/price-lists')

  return response.data.data.map((priceList) => ({
    id: priceList.id,
    status: mapStatus(priceList.status),
    listType: mapListType(priceList.listType),
    listName: priceList.listName,
    prices: priceList.prices,
    startDate: priceList.startDate,
    endDate: priceList.endDate,
    companyList:
      priceList.customerName ??
      priceList.subcontractorName ??
      (priceList.listType === 'GENERAL' ? 'Genel' : ''),
    description: priceList.description ?? '',
  }))
}

export function usePriceLists() {
  return useQuery({
    queryKey: ['price-lists'],
    queryFn: fetchPriceLists,
  })
}
