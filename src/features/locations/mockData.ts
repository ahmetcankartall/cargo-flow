export interface Location {
  code: string
  name: string
  city: string
  district: string
  latitude: string
  longitude: string
}

export const mockLocations: Location[] = [
  {
    code: 'ADB',
    name: 'Adnan Menderes Havalimanı',
    city: 'İZMİR',
    district: 'GAZİEMİR',
    latitude: '38.29591',
    longitude: '27.14304',
  },
  {
    code: 'CANOPY BY HILTON',
    name: 'Halkapınar, Mürselpaşa Blv...',
    city: 'İZMİR',
    district: 'KONAK',
    latitude: '38.43405',
    longitude: '27.16164',
  },
  {
    code: 'SIRKELI TERMINAL',
    name: 'Sirkeli Terminal',
    city: 'İSTANBUL',
    district: 'Şişli',
    latitude: '41.06984',
    longitude: '28.98779',
  },
  {
    code: 'KADIKÖY İSKI',
    name: 'Kadıköy İSKİ',
    city: 'İSTANBUL',
    district: 'Kadıköy',
    latitude: '40.97316',
    longitude: '29.02857',
  },
  {
    code: 'ŞEHRİSTANYA',
    name: 'Şehristanya Terminali',
    city: 'ANTALYA',
    district: 'Kepez',
    latitude: '36.86847',
    longitude: '30.70887',
  },
  {
    code: 'AYVAÇ HAVZA',
    name: 'Ayvaç Havaalanı Yakını',
    city: 'MUĞLA',
    district: 'Bodrum',
    latitude: '36.98350',
    longitude: '27.55194',
  },
]