import { z } from 'zod'

const passengerSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  phone: z.string(),
  gender: z.string(),
  nationality: z.string(),
  identityNumber: z.string(),
  voucherType: z.string(),
  passengerType: z.string(),
  description: z.string(),
  stationNo: z.string(),
})

const extraServiceSchema = z.object({
  serviceName: z.string(),
  price: z.string(),
  currency: z.string(),
  supplier: z.string(),
  costPrice: z.string(),
  costCurrency: z.string(),
})

export const newOperationSchema = z.object({
  // =========================================================
  // OPERASYON
  // =========================================================

  customer: z.string().min(
    1,
    'Müşteri seçilmelidir',
  ),

  operationType: z.string().min(
    1,
    'OP türü seçilmelidir',
  ),

  operationName: z.string().min(
    1,
    'Operasyon adı girilmelidir',
  ),

  reference: z.string(),

  operationCode: z.string(),

  operationGroup: z.string(),

  // =========================================================
  // ROTA / TARİH
  // =========================================================

  startDate: z.string().min(
    1,
    'Başlangıç tarihi seçilmelidir',
  ),

  startTime: z.string().min(
    1,
    'Başlangıç saati seçilmelidir',
  ),

  startLocation: z.string().min(
    1,
    'Başlangıç yeri seçilmelidir',
  ),

  stop: z.string(),

  endLocation: z.string().min(
    1,
    'Bitiş yeri seçilmelidir',
  ),

  endDate: z.string().min(
    1,
    'Bitiş tarihi seçilmelidir',
  ),

  endTime: z.string().min(
    1,
    'Bitiş saati seçilmelidir',
  ),

  // =========================================================
  // YOLCULAR
  // =========================================================

  passengers: z.array(
    passengerSchema,
  ),

  // =========================================================
  // ARAÇ / TAŞERON
  // =========================================================

  mode: z.enum([
    'vehicle',
    'subcontractor',
  ]),

  vehicleType: z.string(),

  vehicleId: z.string(),

  vehiclePlate: z.string(),

  // =========================================================
  // SÜRÜCÜ
  // =========================================================

  driverId: z.string(),

  driverName: z.string(),

  driverPayment: z.string(),

  driverPhone: z.string(),

  // =========================================================
  // TAŞERON
  // =========================================================

  subcontractorId: z.string(),

  subcontractorPrice: z.string(),

  currency: z.string(),

  // =========================================================
  // FİYAT
  // =========================================================

  price: z.string(),

  priceCurrency: z.string(),

  paymentType: z.string(),

  // =========================================================
  // AÇIKLAMA
  // =========================================================

  description: z.string(),

  driverNote: z.string(),

  meetingPoint: z.string(),

  // =========================================================
  // UÇUŞ
  // =========================================================

  flightTime: z.string(),

  flightCode: z.string(),

  flightDirection: z.string(),

  flightTerminal: z.string(),

  // =========================================================
  // KARŞILAMA / REHBER
  // =========================================================

  greetingStaff: z.string(),

  guideName: z.string(),

  guidePhone: z.string(),

  // =========================================================
  // KOMİSYON
  // =========================================================

  commissionAccount: z.string(),

  commissionPrice: z.string(),

  commissionCurrency: z.string(),

  // =========================================================
  // EK HİZMETLER
  // =========================================================

  extraServices: z.array(
    extraServiceSchema,
  ),
})

export type NewOperationFormData =
  z.infer<
    typeof newOperationSchema
  >