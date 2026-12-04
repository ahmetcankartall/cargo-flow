export type InvoiceStatus =
  | 'invoiced'
  | 'not_invoiced'

export interface ApiPassenger {
  firstName: string
  lastName: string
  phone: string | null
  gender: string | null
  nationality: string | null
  identityNumber: string | null
  voucherType: string | null
  passengerType: string | null
  description: string | null
  stationNo: string | null
}

export interface ApiExtraService {
  serviceName: string
  price: number | string | null
  currency: string | null
  supplier: string | null
  costPrice: number | string | null
  costCurrency: string | null
}

export interface ApiOperation {
  id: string
  customerId: string
  customerName: string
  operationType: string
  operationName: string
  reference: string | null
  operationCode: string | null
  operationGroup: string | null
  date: string
  time: string
  startLocationId: string | null
  startLocation: string | null
  stop: string | null
  endLocationId: string | null
  endLocation: string | null
  endDate: string
  endTime: string
  mode: 'vehicle' | 'subcontractor'
  vehicleId: string | null
  vehicleType: string | null
  vehiclePlate: string | null
  driverId: string | null
  driverName: string | null
  subcontractorId: string | null
  subcontractor: string | null
  subcontractorPrice: string | null
  subcontractorCurrency: string | null
  price: string | null
  priceCurrency: 'TRY' | 'USD' | 'EUR'
  paymentType: string | null
  description: string | null
  driverNote: string | null
  meetingPoint: string | null
  flightTime: string | null
  flightCode: string | null
  flightDirection: string | null
  flightTerminal: string | null
  greetingStaff: string | null
  guideName: string | null
  guidePhone: string | null
  commissionAccountName: string | null
  commissionPrice: string | null
  commissionCurrency: string | null
  status: string
  passengerCount: number
  mainPassenger: string
  extraServices: string
  passengers: ApiPassenger[]
  extraServicesDetails: ApiExtraService[]
  createdAt: string
  updatedAt: string
}

export type ApiOperationDetail = ApiOperation

export interface OperationLookups {
  customers: Array<{
    id: string
    name: string
    code?: string | null
  }>
  vehicles: Array<{
    id: string
    plate: string
    vehicleType: string
    groupName: string | null
    brand: string | null
    model: string | null
    year: number | null
    seatCount: number | null
  }>
  drivers: Array<{
    id: string
    firstName: string
    lastName: string
  }>
  subcontractors: Array<{
    id: string
    name: string
  }>
  locations: Array<{
    id: string
    code: string
    name: string
    city: string | null
    district: string | null
    address: string | null
    type: string | null
    latitude: number | null
    longitude: number | null
  }>
}

export interface UpdateOperationPayload {
  customerId: string
  operationType: string
  operationName: string
  reference?: string
  operationCode?: string
  operationGroup?: string
  startDate: string
  startTime: string
  startLocationId: string
  stop?: string | null
  endLocationId: string
  endDate: string
  endTime: string
  mode: 'vehicle' | 'subcontractor'
  vehicleId?: string | null
  driverId?: string | null
  subcontractorId?: string | null
  subcontractorPrice?: number | null
  subcontractorCurrency?: string | null
  price?: number | null
  priceCurrency?: string
  paymentType?: string
  description?: string
  driverNote?: string
  meetingPoint?: string
  flightTime?: string | null
  flightCode?: string
  flightDirection?: string | null
  flightTerminal?: string
  greetingStaff?: string
  guideName?: string
  guidePhone?: string
  commissionAccountName?: string
  commissionPrice?: number | null
  commissionCurrency?: string | null
  status?: string
  passengers?: Array<{
    firstName: string
    lastName: string
    phone?: string
    gender?: string
    nationality?: string
    identityNumber?: string
    voucherType?: string
    passengerType?: string
    description?: string
    stationNo?: string
  }>
  extraServices?: Array<{
    serviceName: string
    price?: number | null
    currency?: string
    supplier?: string
    costPrice?: number | null
    costCurrency?: string
  }>
}

export interface OperationSummary {
  id: string
  date: string
  customerName: string
  passengerCount: number
  status: string
  operationAmount: number
  extraServiceAmount: number
  subcontractorAmount: number
  cashAmount: number
  invoiceAmount: number
  currency: 'TRY' | 'USD' | 'EUR'
  invoiceStatus: InvoiceStatus
}

export interface CurrentOperation {
  id: string

  status: string

  date: string
  time: string

  customerName: string

  operationType: string
  operationName: string

  reference: string | null
  passengerCount: number
  mainPassenger: string

  operationSerialNo: string | null
  operationCode: string | null
  operationGroup: string | null

  startLocation: string | null
  stop: string | null
  endLocation: string | null

  endCity: string | null

  endDate: string
  endTime: string

  mode: string

  vehicleType: string | null
  vehicleId: string | null
  vehiclePlate: string | null

  driverId: string | null
  driverName: string | null
  driverNote: string | null

  subcontractor: string | null
  subcontractorPrice: string | null
  subcontractorCurrency: string | null

  flightCode: string | null
  flightLocation: string | null
  flightTime: string | null
  flightDirection: string | null
  flightTerminal: string | null

  guide: string | null
  guideName: string | null
  guidePhone: string | null

  greetingStaff: string | null
  meetingPoint: string | null

  description: string | null
  notifications: string | null

  extraServices: string

  price: number | null
  priceCurrency: 'TRY' | 'USD' | 'EUR'

  paymentType: string | null

  commissionAccountName: string | null
  commissionPrice: string | null
  commissionCurrency: string | null

  createdAt: string
  updatedAt: string
}