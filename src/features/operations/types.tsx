export type InvoiceStatus =
  | 'invoiced'
  | 'not_invoiced'

export interface OperationSummary {
  id: string
  customerName: string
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