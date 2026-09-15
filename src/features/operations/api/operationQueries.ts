import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import api from '../../../lib/api'

import type { CurrentOperation } from '../types'

import type { NewOperationFormData } from '../components/new-operation/newOperationSchema'

// =========================================================
// API TYPES
// =========================================================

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

  customerId?: string
  customerName: string

  operationType: string
  operationName: string

  reference: string | null
  operationCode: string | null
  operationGroup: string | null

  date: string
  time: string

  startLocationId?: string | null
  startLocation: string | null

  stop: string | null

  endLocationId?: string | null
  endLocation: string | null

  endDate: string
  endTime: string

  mode: string

  vehicleId: string | null
  vehiclePlate: string | null

  driverId: string | null
  driverName: string | null

  subcontractorId?: string | null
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

  passengers?: ApiPassenger[]
  extraServicesDetails?: ApiExtraService[]

  createdAt: string
  updatedAt: string
}

// =========================================================
// API DETAIL TYPE
// =========================================================

/*
  Liste endpointinde bazı ID alanları gelmeyebilir.

  Detay endpointinde ise edit işlemi için bunların
  tamamına ihtiyacımız var.

  Bu yüzden detay için ayrı bir type kullanıyoruz.
*/

export interface ApiOperationDetail
  extends ApiOperation {
  customerId: string

  startLocationId: string | null

  endLocationId: string | null

  subcontractorId: string | null

  passengers: ApiPassenger[]

  extraServicesDetails: ApiExtraService[]
}

// =========================================================
// API RESPONSES
// =========================================================

interface OperationsResponse {
  success: boolean
  data: ApiOperation[]
}

interface OperationDetailResponse {
  success: boolean
  data: ApiOperationDetail
}

// =========================================================
// UPDATE PAYLOAD
// =========================================================

export interface UpdateOperationPayload {
  customerId: string

  operationType: string
  operationName: string

  reference?: string
  operationCode?: string
  operationGroup?: string

  startDate: string
  startTime: string

  startLocationId?: string | null

  stop?: string | null

  endLocationId?: string | null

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

  passengers?: {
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
  }[]

  extraServices?: {
    serviceName: string
    price?: number | null
    currency?: string
    supplier?: string
    costPrice?: number | null
    costCurrency?: string
  }[]
}

// =========================================================
// FORM DATA -> API PAYLOAD
// =========================================================

export function mapFormDataToOperationPayload(
  data: NewOperationFormData,
  status?: string,
): UpdateOperationPayload {
  return {
    customerId: data.customer,

    operationType:
      data.operationType,

    operationName:
      data.operationName,

    reference:
      data.reference,

    operationCode:
      data.operationCode,

    operationGroup:
      data.operationGroup,

    startDate:
      data.startDate,

    startTime:
      data.startTime,

    startLocationId:
      data.startLocation || null,

    stop:
      data.stop || null,

    endLocationId:
      data.endLocation || null,

    endDate:
      data.endDate,

    endTime:
      data.endTime,

    mode:
      data.mode,

    vehicleId:
      data.mode === 'vehicle'
        ? data.vehicleId || null
        : null,

    driverId:
      data.driverId || null,

    subcontractorId:
      data.mode === 'subcontractor'
        ? data.subcontractorId || null
        : null,

    subcontractorPrice:
      data.mode === 'subcontractor'
        ? Number(data.subcontractorPrice) || null
        : null,

    subcontractorCurrency:
      data.mode === 'subcontractor'
        ? data.currency
        : null,

    price:
      Number(data.price) || null,

    priceCurrency:
      data.priceCurrency,

    paymentType:
      data.paymentType,

    description:
      data.description,

    driverNote:
      data.driverNote,

    meetingPoint:
      data.meetingPoint,

    flightTime:
      data.flightTime || null,

    flightCode:
      data.flightCode,

    flightDirection:
      data.flightDirection || null,

    flightTerminal:
      data.flightTerminal,

    greetingStaff:
      data.greetingStaff,

    guideName:
      data.guideName,

    guidePhone:
      data.guidePhone,

    commissionAccountName:
      data.commissionAccount,

    commissionPrice:
      Number(data.commissionPrice) || null,

    commissionCurrency:
      data.commissionCurrency || null,

    status,

    passengers:
      data.passengers,

    extraServices:
      data.extraServices.map(
        (service) => ({
          serviceName:
            service.serviceName,

          price:
            Number(service.price) || null,

          currency:
            service.currency,

          supplier:
            service.supplier,

          costPrice:
            Number(service.costPrice) || null,

          costCurrency:
            service.costCurrency,
        }),
      ),
  }
}

// =========================================================
// API DETAIL -> FORM DATA
// =========================================================

export function mapOperationDetailToFormData(
  operation: ApiOperationDetail,
): NewOperationFormData {
  return {
    customer:
      operation.customerId,

    operationType:
      operation.operationType,

    operationName:
      operation.operationName,

    reference:
      operation.reference ?? '',

    operationCode:
      operation.operationCode ?? '',

    operationGroup:
      operation.operationGroup ?? '',

    startDate:
      operation.date,

    startTime:
      operation.time,

    startLocation:
      operation.startLocationId ?? '',

    stop:
      operation.stop ?? '',

    endLocation:
      operation.endLocationId ?? '',

    endDate:
      operation.endDate,

    endTime:
      operation.endTime,

    passengers:
      operation.passengers.map(
        (passenger) => ({
          firstName:
            passenger.firstName,

          lastName:
            passenger.lastName,

          phone:
            passenger.phone ?? '',

          gender:
            passenger.gender ?? '',

          nationality:
            passenger.nationality ?? '',

          identityNumber:
            passenger.identityNumber ?? '',

          voucherType:
            passenger.voucherType ?? '',

          passengerType:
            passenger.passengerType ?? 'adult',

          description:
            passenger.description ?? '',

          stationNo:
            passenger.stationNo ?? '',
        }),
      ),

    mode:
      operation.mode === 'subcontractor'
        ? 'subcontractor'
        : 'vehicle',

    vehicleType:
      '',

    vehicleId:
      operation.vehicleId ?? '',

    vehiclePlate:
      operation.vehiclePlate ?? '',

    driverId:
      operation.driverId ?? '',

    driverName:
      operation.driverName ?? '',

    driverPayment:
      '',

    driverPhone:
      '',

    subcontractorId:
      operation.subcontractorId ?? '',

    subcontractorPrice:
      operation.subcontractorPrice ?? '',

    currency:
      operation.subcontractorCurrency ??
      operation.priceCurrency ??
      'TRY',

    price:
      operation.price ?? '',

    priceCurrency:
      operation.priceCurrency,

    paymentType:
      operation.paymentType ?? 'Cari',

    description:
      operation.description ?? '',

    driverNote:
      operation.driverNote ?? '',

    meetingPoint:
      operation.meetingPoint ?? '',

    flightTime:
      operation.flightTime ?? '',

    flightCode:
      operation.flightCode ?? '',

    flightDirection:
      operation.flightDirection ?? '',

    flightTerminal:
      operation.flightTerminal ?? '',

    greetingStaff:
      operation.greetingStaff ?? '',

    guideName:
      operation.guideName ?? '',

    guidePhone:
      operation.guidePhone ?? '',

    commissionAccount:
      operation.commissionAccountName ?? '',

    commissionPrice:
      operation.commissionPrice ?? '',

    commissionCurrency:
      operation.commissionCurrency ?? 'TRY',

    extraServices:
      operation.extraServicesDetails.map(
        (service) => ({
          serviceName:
            service.serviceName,

          price:
            service.price === null
              ? ''
              : String(service.price),

          currency:
            service.currency ?? 'TRY',

          supplier:
            service.supplier ?? '',

          costPrice:
            service.costPrice === null
              ? ''
              : String(service.costPrice),

          costCurrency:
            service.costCurrency ?? 'TRY',
        }),
      ),
  }
}

// =========================================================
// API OPERATION -> UI OPERATION
// =========================================================

export function mapOperation(
  operation: ApiOperation,
): CurrentOperation {
  return {
    id:
      operation.id,

    status:
      operation.status,

    date:
      operation.date,

    time:
      operation.time,

    customerName:
      operation.customerName,

    operationType:
      operation.operationType,

    operationName:
      operation.operationName,

    passengerCount:
      operation.passengerCount,

    mainPassenger:
      operation.mainPassenger,

    operationSerialNo:
      operation.reference ?? '',

    operationCode:
      operation.operationCode ?? '',

    operationGroup:
      operation.operationGroup ?? '',

    reference:
      operation.reference,

    startLocation:
      operation.startLocation,

    stop:
      operation.stop,

    endLocation:
      operation.endLocation,

    endCity:
      '',

    endDate:
      operation.endDate,

    endTime:
      operation.endTime,

    mode:
      operation.mode,

    vehicleType:
      null,

    vehicleId:
      operation.vehicleId,

    vehiclePlate:
      operation.vehiclePlate,

    driverId:
      operation.driverId,

    driverName:
      operation.driverName,

    driverNote:
      operation.driverNote,

    subcontractor:
      operation.subcontractor,

    subcontractorPrice:
      operation.subcontractorPrice,

    subcontractorCurrency:
      operation.subcontractorCurrency,

    flightCode:
      operation.flightCode,

    flightLocation:
      null,

    flightTime:
      operation.flightTime,

    flightDirection:
      operation.flightDirection,

    flightTerminal:
      operation.flightTerminal,

    guide:
      operation.guideName,

    guideName:
      operation.guideName,

    guidePhone:
      operation.guidePhone,

    greetingStaff:
      operation.greetingStaff,

    meetingPoint:
      operation.meetingPoint,

    description:
      operation.description,

    notifications:
      null,

    extraServices:
      operation.extraServices,

    price:
      operation.price === null
        ? null
        : Number(operation.price),

    priceCurrency:
      operation.priceCurrency,

    paymentType:
      operation.paymentType,

    commissionAccountName:
      operation.commissionAccountName,

    commissionPrice:
      operation.commissionPrice,

    commissionCurrency:
      operation.commissionCurrency,

    createdAt:
      operation.createdAt,

    updatedAt:
      operation.updatedAt,
  }
}

// =========================================================
// TÜM OPERASYONLAR
// =========================================================

async function fetchOperations(): Promise<
  CurrentOperation[]
> {
  const response =
    await api.get<OperationsResponse>(
      '/operations',
    )

  return response.data.data.map(
    mapOperation,
  )
}

export function useOperations() {
  return useQuery({
    queryKey: ['operations'],
    queryFn: fetchOperations,
  })
}

// =========================================================
// TEK OPERASYON
// =========================================================

async function fetchOperationById(
  id: string,
): Promise<ApiOperationDetail> {
  const response =
    await api.get<OperationDetailResponse>(
      `/operations/${id}`,
    )

  return response.data.data
}

export function useOperation(
  id: string | null,
) {
  return useQuery({
    queryKey: [
      'operations',
      id,
    ],

    queryFn: () => {
      if (!id) {
        throw new Error(
          'Operasyon ID bulunamadı.',
        )
      }

      return fetchOperationById(id)
    },

    enabled:
      Boolean(id),
  })
}

// =========================================================
// OPERASYON GÜNCELLE
// =========================================================

async function updateOperation(
  id: string,
  payload: UpdateOperationPayload,
) {
  const response =
    await api.put(
      `/operations/${id}`,
      payload,
    )

  return response.data
}

export function useUpdateOperation() {
  const queryClient =
    useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateOperationPayload
    }) =>
      updateOperation(
        id,
        payload,
      ),

    onSuccess: (
      _data,
      variables,
    ) => {
      queryClient.invalidateQueries({
        queryKey: [
          'operations',
        ],
      })

      queryClient.invalidateQueries({
        queryKey: [
          'operations',
          variables.id,
        ],
      })
    },
  })
}


// =========================================================
// OPERASYON SİL
// =========================================================

async function deleteOperation(
  id: string,
): Promise<void> {
  await api.delete(
    `/operations/${id}`,
  )
}

export function useDeleteOperation() {
  const queryClient =
    useQueryClient()

  return useMutation({
    mutationFn: (
      id: string,
    ) =>
      deleteOperation(id),

    onSuccess: (
      _data,
      id,
    ) => {
      // Operasyon listesini yenile
      queryClient.invalidateQueries({
        queryKey: [
          'operations',
        ],
      })

      // Silinen operasyonun detay cache'ini temizle
      queryClient.removeQueries({
        queryKey: [
          'operations',
          id,
        ],
      })
    },
  })
}