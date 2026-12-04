export type PriceListType = 'Genel' | 'Tedarikçi' | 'Müşteri' | 'İç Kullanım'

export type PriceListStatus = 'Aktif' | 'Pasif'

export interface PriceList {
  id: string
  status: PriceListStatus
  listType: PriceListType
  listName: string
  prices: number[]
  startDate: string
  endDate: string
  companyList?: string
  description?: string
}

export const mockPriceLists: PriceList[] = [
  {
    id: 'mock-general-2026',
    status: 'Aktif',
    listType: 'Genel',
    listName: '2026 Genel Transfer Tarifesi',
    prices: [1250, 1750, 2400],
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    companyList: 'Genel',
    description: 'Genel transferler için örnek fiyat listesi.',
  },
  {
    id: 'mock-supplier-2026',
    status: 'Pasif',
    listType: 'Tedarikçi',
    listName: 'Demo Tedarikçi Tarifesi',
    prices: [900, 1350],
    startDate: '2026-01-01',
    endDate: '2026-06-30',
    companyList: 'Demo Transfer Partner',
    description: 'Mock veri üzerinde düzenleme ve silme testi için.',
  },
]
