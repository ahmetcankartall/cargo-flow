import type { ApiOperationDetail, UpdateOperationPayload } from './types'
import type { Customer } from '../customers/api/customerQueries'

export interface DemoLocation {
  id: string
  name: string
  address: string
  city: string
  district: string
  type: string
}

export interface DemoVehicle {
  id: string
  plate: string
  vehicleType: string
}

export interface DemoDriver {
  id: string
  firstName: string
  lastName: string
}

export interface DemoSubcontractor {
  id: string
  name: string
}

export const DEMO_CUSTOMERS: Customer[] = [
  {
    id: 'demo-customer-ege',
    name: 'EGE İHRACATÇILAR BİRLİĞİ',
    code: 'EIB',
    phone: '+90 232 000 00 01',
    email: 'operasyon@ege-demo.example',
    taxNumber: null,
    address: 'İzmir',
    notes: 'Demo müşteri kaydı',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'demo-customer-anadolu',
    name: 'Anadolu Turizm',
    code: 'ANADOLU',
    phone: '+90 212 000 00 02',
    email: 'operasyon@anadolu-demo.example',
    taxNumber: null,
    address: 'İstanbul',
    notes: 'Demo müşteri kaydı',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'demo-customer-mavi',
    name: 'Mavi Travel',
    code: 'MAVI',
    phone: '+90 242 000 00 03',
    email: 'operasyon@mavi-demo.example',
    taxNumber: null,
    address: 'Antalya',
    notes: 'Demo müşteri kaydı',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
]

export const DEMO_LOCATIONS: DemoLocation[] = [
  {
    id: 'demo-location-ist-airport',
    name: 'İstanbul Havalimanı',
    address: 'Tayakadın, Terminal Caddesi',
    city: 'İstanbul',
    district: 'Arnavutköy',
    type: 'Havalimanı',
  },
  {
    id: 'demo-location-sabiha',
    name: 'Sabiha Gökçen Havalimanı',
    address: 'Sanayi Mahallesi',
    city: 'İstanbul',
    district: 'Pendik',
    type: 'Havalimanı',
  },
  {
    id: 'demo-location-hotel',
    name: 'Taksim Meydanı',
    address: 'Gümüşsuyu, Taksim Meydanı',
    city: 'İstanbul',
    district: 'Beyoğlu',
    type: 'Şehir Merkezi',
  },
]

export const DEMO_VEHICLES: DemoVehicle[] = [
  { id: 'demo-vehicle-1', plate: '34 CF 101', vehicleType: 'VIP Minivan' },
  { id: 'demo-vehicle-2', plate: '34 CF 202', vehicleType: 'Mercedes Vito' },
  { id: 'demo-vehicle-3', plate: '35 CF 303', vehicleType: 'Midibüs' },
]

export const DEMO_DRIVERS: DemoDriver[] = [
  { id: 'demo-driver-1', firstName: 'Ahmet', lastName: 'Yılmaz' },
  { id: 'demo-driver-2', firstName: 'Mehmet', lastName: 'Kaya' },
  { id: 'demo-driver-3', firstName: 'Ayşe', lastName: 'Demir' },
]

export const DEMO_SUBCONTRACTORS: DemoSubcontractor[] = [
  { id: 'demo-subcontractor-1', name: 'İstanbul VIP Transfer' },
  { id: 'demo-subcontractor-2', name: 'Marmara Turizm Taşımacılık' },
  { id: 'demo-subcontractor-3', name: 'Ege Ulaşım' },
]

function localDate(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function createDemoOperations(): ApiOperationDetail[] {
  const now = new Date()
  const datePrefix = {
    year: now.getFullYear(),
    month: now.getMonth(),
  }
  const timestamp = now.toISOString()

  return Array.from({ length: 15 }, (_, index) => {
    const passengerCount = index === 14 ? 4 : 2
    const passengers = Array.from({ length: passengerCount }, (_, passengerIndex) => ({
      firstName: `Demo Yolcu ${index + 1}-${passengerIndex + 1}`,
      lastName: 'Yılmaz',
      phone: null,
      gender: null,
      nationality: 'TR',
      identityNumber: null,
      voucherType: 'manual',
      passengerType: 'adult',
      description: null,
      stationNo: null,
    }))
    const day = index + 1
    const date = localDate(datePrefix.year, datePrefix.month, day)
    const vehicle = DEMO_VEHICLES[index % DEMO_VEHICLES.length]
    const driver = DEMO_DRIVERS[index % DEMO_DRIVERS.length]
    const subcontractor =
      DEMO_SUBCONTRACTORS[index % DEMO_SUBCONTRACTORS.length]
    const price = index === 14 ? '3167.75' : '1800.00'
    const subcontractorPrice = index === 14 ? '647.00' : '600.00'

    return {
      id: `demo-operation-${String(index + 1).padStart(2, '0')}`,
      customerId: DEMO_CUSTOMERS[0].id,
      customerName: DEMO_CUSTOMERS[0].name,
      operationType: 'Transfer',
      operationName: index % 2 === 0 ? 'Havalimanı Transferi' : 'Şehir İçi Transfer',
      reference: `DEMO-${String(index + 1).padStart(4, '0')}`,
      operationCode: `OP-${String(index + 1).padStart(4, '0')}`,
      operationGroup: 'Havalimanı Transfer',
      date,
      time: `${String(7 + (index % 12)).padStart(2, '0')}:30`,
      startLocationId: DEMO_LOCATIONS[index % 2].id,
      startLocation: DEMO_LOCATIONS[index % 2].name,
      stop: null,
      endLocationId: DEMO_LOCATIONS[2].id,
      endLocation: DEMO_LOCATIONS[2].name,
      endDate: date,
      endTime: `${String(9 + (index % 12)).padStart(2, '0')}:00`,
      mode: 'subcontractor',
      vehicleId: vehicle.id,
      vehicleType: vehicle.vehicleType,
      vehiclePlate: vehicle.plate,
      driverId: driver.id,
      driverName: `${driver.firstName} ${driver.lastName}`,
      subcontractorId: subcontractor.id,
      subcontractor: subcontractor.name,
      subcontractorPrice,
      subcontractorCurrency: 'TRY',
      price,
      priceCurrency: 'TRY',
      paymentType: 'Cari',
      description: 'Demo operasyon kaydı',
      driverNote: null,
      meetingPoint: 'Gelen yolcu çıkışı',
      flightTime: null,
      flightCode: null,
      flightDirection: null,
      flightTerminal: null,
      greetingStaff: null,
      guideName: null,
      guidePhone: null,
      commissionAccountName: null,
      commissionPrice: null,
      commissionCurrency: null,
      status: 'Planlandı',
      passengerCount,
      mainPassenger: `${passengers[0].firstName} ${passengers[0].lastName}`,
      extraServices: '[]',
      passengers,
      extraServicesDetails: [],
      createdAt: timestamp,
      updatedAt: timestamp,
    }
  })
}

function nullableString(value: string | null | undefined) {
  return value === undefined || value === null || value === ''
    ? null
    : value
}

function nullableNumber(value: number | null | undefined) {
  return value === undefined || value === null ? null : String(value)
}

function currency(value: string | undefined): 'TRY' | 'USD' | 'EUR' {
  return value === 'USD' || value === 'EUR' ? value : 'TRY'
}

export function createDemoOperationFromPayload(
  id: string,
  payload: UpdateOperationPayload,
  previous?: ApiOperationDetail,
): ApiOperationDetail {
  const customer =
    DEMO_CUSTOMERS.find((item) => item.id === payload.customerId)
  const startLocation = DEMO_LOCATIONS.find(
    (item) => item.id === payload.startLocationId,
  )
  const endLocation = DEMO_LOCATIONS.find(
    (item) => item.id === payload.endLocationId,
  )
  const vehicle = DEMO_VEHICLES.find((item) => item.id === payload.vehicleId)
  const driver = DEMO_DRIVERS.find((item) => item.id === payload.driverId)
  const subcontractor = DEMO_SUBCONTRACTORS.find(
    (item) => item.id === payload.subcontractorId,
  )
  const passengers = (payload.passengers ?? previous?.passengers ?? []).map(
    (passenger) => ({
      firstName: passenger.firstName,
      lastName: passenger.lastName,
      phone: nullableString(passenger.phone),
      gender: nullableString(passenger.gender),
      nationality: nullableString(passenger.nationality),
      identityNumber: nullableString(passenger.identityNumber),
      voucherType: nullableString(passenger.voucherType),
      passengerType: nullableString(passenger.passengerType),
      description: nullableString(passenger.description),
      stationNo: nullableString(passenger.stationNo),
    }),
  )
  const extraServicesDetails = (
    payload.extraServices ?? previous?.extraServicesDetails ?? []
  ).map((service) => ({
    serviceName: service.serviceName,
    price: service.price ?? null,
    currency: nullableString(service.currency),
    supplier: nullableString(service.supplier),
    costPrice: service.costPrice ?? null,
    costCurrency: nullableString(service.costCurrency),
  }))
  const now = new Date().toISOString()
  const startDate = payload.startDate ?? previous?.date ?? now.slice(0, 10)
  const startTime = payload.startTime ?? previous?.time ?? '09:00'

  return {
    id,
    customerId: payload.customerId,
    customerName: customer?.name
      ?? (previous && previous.customerId === payload.customerId
        ? previous.customerName
        : payload.customerId),
    operationType: payload.operationType,
    operationName: payload.operationName,
    reference: nullableString(payload.reference) ?? previous?.reference ?? null,
    operationCode:
      nullableString(payload.operationCode) ?? previous?.operationCode ?? null,
    operationGroup:
      nullableString(payload.operationGroup) ?? previous?.operationGroup ?? null,
    date: startDate,
    time: startTime,
    startLocationId: payload.startLocationId ?? null,
    startLocation: startLocation?.name
      ?? (previous && previous.startLocationId === payload.startLocationId
        ? previous.startLocation
        : null),
    stop: nullableString(payload.stop),
    endLocationId: payload.endLocationId ?? null,
    endLocation: endLocation?.name
      ?? (previous && previous.endLocationId === payload.endLocationId
        ? previous.endLocation
        : null),
    endDate: payload.endDate ?? previous?.endDate ?? startDate,
    endTime: payload.endTime ?? previous?.endTime ?? startTime,
    mode: payload.mode,
    vehicleId: payload.vehicleId ?? null,
    vehicleType: vehicle?.vehicleType ?? previous?.vehicleType ?? null,
    vehiclePlate: vehicle?.plate
      ?? (previous && previous.vehicleId === payload.vehicleId
        ? previous.vehiclePlate
        : null),
    driverId: payload.driverId ?? null,
    driverName: driver
      ? `${driver.firstName} ${driver.lastName}`
      : previous && previous.driverId === payload.driverId
        ? previous.driverName
        : null,
    subcontractorId: payload.subcontractorId ?? null,
    subcontractor: subcontractor?.name
      ?? (previous && previous.subcontractorId === payload.subcontractorId
        ? previous.subcontractor
        : null),
    subcontractorPrice: nullableNumber(payload.subcontractorPrice),
    subcontractorCurrency: nullableString(payload.subcontractorCurrency),
    price: nullableNumber(payload.price),
    priceCurrency: currency(payload.priceCurrency),
    paymentType: nullableString(payload.paymentType),
    description: nullableString(payload.description),
    driverNote: nullableString(payload.driverNote),
    meetingPoint: nullableString(payload.meetingPoint),
    flightTime: nullableString(payload.flightTime),
    flightCode: nullableString(payload.flightCode),
    flightDirection: nullableString(payload.flightDirection),
    flightTerminal: nullableString(payload.flightTerminal),
    greetingStaff: nullableString(payload.greetingStaff),
    guideName: nullableString(payload.guideName),
    guidePhone: nullableString(payload.guidePhone),
    commissionAccountName: nullableString(payload.commissionAccountName),
    commissionPrice: nullableNumber(payload.commissionPrice),
    commissionCurrency: nullableString(payload.commissionCurrency),
    status: payload.status ?? previous?.status ?? 'Planlandı',
    passengerCount: passengers.length,
    mainPassenger: passengers[0]
      ? `${passengers[0].firstName} ${passengers[0].lastName}`.trim()
      : '',
    extraServices: JSON.stringify(extraServicesDetails),
    passengers,
    extraServicesDetails,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
  }
}
