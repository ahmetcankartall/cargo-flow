import { z } from 'zod'

const optionalNonNegativeAmount = z.string().refine(
  (value) =>
    value.trim() === '' ||
    (Number.isFinite(Number(value)) && Number(value) >= 0),
  'Tutar sıfır veya daha büyük olmalıdır.',
)

const passengerSchema = z.object({
  firstName: z.string().trim().min(1, 'Yolcu adı girilmelidir.'),
  lastName: z.string().trim().min(1, 'Yolcu soyadı girilmelidir.'),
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
  serviceName: z.string().trim().min(1, 'Hizmet adı girilmelidir.'),
  price: optionalNonNegativeAmount,
  currency: z.string(),
  supplier: z.string(),
  costPrice: optionalNonNegativeAmount,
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

  subcontractorPrice: optionalNonNegativeAmount,

  currency: z.string(),

  // =========================================================
  // FİYAT
  // =========================================================

  price: optionalNonNegativeAmount,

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

  commissionPrice: optionalNonNegativeAmount,

  commissionCurrency: z.string(),

  // =========================================================
  // EK HİZMETLER
  // =========================================================

  extraServices: z.array(
    extraServiceSchema,
  ),
}).superRefine((data, context) => {
  if (
    data.startDate &&
    data.endDate &&
    data.endDate < data.startDate
  ) {
    context.addIssue({
      code: 'custom',
      message: 'Bitiş tarihi başlangıç tarihinden önce olamaz.',
      path: ['endDate'],
    })
  }

  if (
    data.startDate &&
    data.endDate &&
    data.startTime &&
    data.endTime &&
    data.endDate === data.startDate &&
    data.endTime < data.startTime
  ) {
    context.addIssue({
      code: 'custom',
      message: 'Bitiş saati başlangıç saatinden önce olamaz.',
      path: ['endTime'],
    })
  }
})

export type NewOperationFormData =
  z.infer<
    typeof newOperationSchema
  >