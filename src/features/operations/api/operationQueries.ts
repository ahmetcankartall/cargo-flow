import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import axios from 'axios'

import api from '../../../lib/api'
import { useOperationsDemoStore } from '../store/useOperationsDemoStore'

import {
  createDemoOperationFromPayload,
  DEMO_CUSTOMERS,
  DEMO_DRIVERS,
  DEMO_LOCATIONS,
  DEMO_SUBCONTRACTORS,
  DEMO_VEHICLES,
} from '../mockData'
import type {
  ApiOperation,
  ApiOperationDetail,
  CurrentOperation,
  OperationLookups,
  UpdateOperationPayload,
} from '../types'

import type { NewOperationFormData } from '../components/new-operation/newOperationSchema'

interface ApiResponse<T> {
  success: boolean
  data: T
}

const operationsSnapshotKey = ['operations', 'server-snapshot'] as const
const operationsLookupsKey = ['operations', 'lookups'] as const

class InvalidApiResponseError extends Error {}

let operationsApiFailed = false
let operationsLookupsApiFailed = false

function recordApiAvailability(
  endpoint: 'operations' | 'lookups',
  available: boolean,
) {
  if (endpoint === 'operations') {
    operationsApiFailed = !available
  } else {
    operationsLookupsApiFailed = !available
  }

  useOperationsDemoStore.getState().setDemoMode(
    operationsApiFailed || operationsLookupsApiFailed,
  )
}

function isRecoverableApiError(error: unknown) {
  if (error instanceof InvalidApiResponseError) {
    return true
  }

  return axios.isAxiosError(error)
    && (!error.response || error.response.status >= 500)
}

function requireApiData<T>(response: ApiResponse<T>): T {
  if (!response?.success || response.data == null) {
    throw new InvalidApiResponseError('The API returned an invalid response.')
  }

  return response.data
}

function toOperationDetail(operation: ApiOperation): ApiOperationDetail {
  return {
    ...operation,
    passengers: operation.passengers ?? [],
    extraServicesDetails: operation.extraServicesDetails ?? [],
  }
}

function getOfflineOperations(queryClient: ReturnType<typeof useQueryClient>) {
  const snapshot = queryClient.getQueryData<ApiOperationDetail[]>(operationsSnapshotKey)

  return snapshot?.length
    ? snapshot
    : useOperationsDemoStore.getState().operations
}

const apiToUiStatus: Record<string, string> = {
  REQUESTED: 'Talep',
  RESERVED: 'Rezervasyon',
  PLANNED: 'Planlandı',
  WAITING: 'Bekliyor',
  IN_PROGRESS: 'Devam Ediyor',
  COMPLETED: 'Tamamlandı',
  CANCELLED: 'İptal',
  NO_SHOW: 'No Show',
}

const uiToApiStatus: Record<string, string> = Object.fromEntries(
  Object.entries(apiToUiStatus).map(([apiStatus, uiStatus]) => [
    uiStatus,
    apiStatus,
  ]),
)

function mapStatusToApi(status?: string) {
  return status ? uiToApiStatus[status] ?? status : undefined
}

function parseOptionalAmount(value: string) {
  const normalized = value.trim()

  if (!normalized) {
    return null
  }

  const amount = Number(normalized)
  return Number.isFinite(amount) ? amount : null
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
      data.startLocation,

    stop:
      data.stop || null,

    endLocationId:
      data.endLocation,

    endDate:
      data.endDate,

    endTime:
      data.endTime,

    mode:
      data.mode,

    vehicleId:
      data.vehicleId || null,

    driverId:
      data.driverId || null,

    subcontractorId:
      data.mode === 'subcontractor'
        ? data.subcontractorId || null
        : null,

    subcontractorPrice:
      data.mode === 'subcontractor'
        ? parseOptionalAmount(data.subcontractorPrice)
        : null,

    subcontractorCurrency:
      data.mode === 'subcontractor'
        ? data.currency
        : null,

    price:
      parseOptionalAmount(data.price),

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
      parseOptionalAmount(data.commissionPrice),

    commissionCurrency:
      data.commissionCurrency || null,

    status:
      mapStatusToApi(status),

    passengers:
      data.passengers,

    extraServices:
      data.extraServices.map(
        (service) => ({
          serviceName:
            service.serviceName,

          price:
            parseOptionalAmount(service.price),

          currency:
            service.currency,

          supplier:
            service.supplier,

          costPrice:
            parseOptionalAmount(service.costPrice),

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
      operation.vehicleType ?? '',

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
      apiToUiStatus[operation.status] ?? operation.status,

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
      operation.vehicleType ?? null,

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

async function fetchOperations(
  queryClient: ReturnType<typeof useQueryClient>,
): Promise<CurrentOperation[]> {
  try {
    const response = await api.get<ApiResponse<ApiOperation[]>>('/operations')
    const data = requireApiData(response.data)
    if (!Array.isArray(data)) {
      throw new InvalidApiResponseError('The operations response is not a list.')
    }

    const operations = data.map(toOperationDetail)
    queryClient.setQueryData(operationsSnapshotKey, operations)
    recordApiAvailability('operations', true)
    return operations.map(mapOperation)
  } catch (error) {
    if (!isRecoverableApiError(error)) {
      throw error
    }

    recordApiAvailability('operations', false)
    return getOfflineOperations(queryClient).map(mapOperation)
  }
}

export function useOperations() {
  const queryClient = useQueryClient()
  useOperationsLookups()
  const query = useQuery({
    queryKey: ['operations'],
    queryFn: () => fetchOperations(queryClient),
    retry: false,
  })

  const isDemoMode = useOperationsDemoStore(
    (state) => state.isDemoMode,
  )

  return {
    ...query,
    isDemoMode,
  }
}

function demoLookups(): OperationLookups {
  return {
    customers: DEMO_CUSTOMERS.map(({ id, name, code }) => ({ id, name, code })),
    vehicles: DEMO_VEHICLES.map((vehicle) => ({
      ...vehicle,
      groupName: null,
      brand: null,
      model: null,
      year: null,
      seatCount: null,
    })),
    drivers: DEMO_DRIVERS.map(({ id, firstName, lastName }) => ({
      id,
      firstName,
      lastName,
    })),
    subcontractors: DEMO_SUBCONTRACTORS.map(({ id, name }) => ({ id, name })),
    locations: DEMO_LOCATIONS.map((location) => ({
      id: location.id,
      code: location.id,
      name: location.name,
      city: location.city,
      district: location.district,
      address: location.address,
      type: location.type,
      latitude: null,
      longitude: null,
    })),
  }
}

async function fetchOperationsLookups(): Promise<OperationLookups> {
  try {
    const response = await api.get<ApiResponse<OperationLookups>>(
      '/operations/lookups',
    )
    const data = requireApiData(response.data)
    if (!isOperationLookups(data)) {
      throw new InvalidApiResponseError('The operations lookups response is invalid.')
    }

    recordApiAvailability('lookups', true)
    return data
  } catch (error) {
    if (!isRecoverableApiError(error)) {
      throw error
    }

    recordApiAvailability('lookups', false)
    return demoLookups()
  }
}

function isOperationLookups(value: OperationLookups): boolean {
  return Boolean(
    value
    && Array.isArray(value.customers)
    && Array.isArray(value.vehicles)
    && Array.isArray(value.drivers)
    && Array.isArray(value.subcontractors)
    && Array.isArray(value.locations),
  )
}

export function useOperationsLookups() {
  return useQuery({
    queryKey: operationsLookupsKey,
    queryFn: fetchOperationsLookups,
    retry: false,
  })
}

// =========================================================
// OPERASYON OLUŞTUR
// =========================================================

async function createOperation(
  payload: UpdateOperationPayload,
  queryClient: ReturnType<typeof useQueryClient>,
) {
  const demoStore = useOperationsDemoStore.getState()

  if (demoStore.isDemoMode) {
    addFallbackOperation(demoStore.createOperation(payload), queryClient)
    return { success: true, demo: true }
  }

  try {
    const response = await api.post<ApiResponse<ApiOperationDetail>>(
      '/operations',
      payload,
    )
    addSnapshotOperation(toOperationDetail(requireApiData(response.data)), queryClient)
    return response.data
  } catch (error) {
    if (!isRecoverableApiError(error)) {
      throw error
    }

    recordApiAvailability('operations', false)
    addFallbackOperation(
      useOperationsDemoStore.getState().createOperation(payload),
      queryClient,
    )
    return { success: true, demo: true }
  }
}

export function useCreateOperation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateOperationPayload) =>
      createOperation(payload, queryClient),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ['operations'],
      }),
  })
}

// =========================================================
// TEK OPERASYON
// =========================================================

async function fetchOperationById(
  id: string,
  queryClient: ReturnType<typeof useQueryClient>,
): Promise<ApiOperationDetail> {
  const demoStore = useOperationsDemoStore.getState()

  if (demoStore.isDemoMode) {
    const offlineOperation = getOfflineOperations(queryClient).find(
      (operation) => operation.id === id,
    )

    if (!offlineOperation) {
      throw new Error('Demo operasyon detayı bulunamadı.')
    }

    return offlineOperation
  }

  try {
    const response = await api.get<ApiResponse<ApiOperationDetail>>(
      `/operations/${id}`,
    )
    const operation = toOperationDetail(requireApiData(response.data))
    addSnapshotOperation(operation, queryClient)
    return operation
  } catch (error) {
    if (!isRecoverableApiError(error)) {
      throw error
    }

    recordApiAvailability('operations', false)
    const offlineOperation = getOfflineOperations(queryClient).find(
      (operation) => operation.id === id,
    )
    if (offlineOperation) {
      return offlineOperation
    }
    throw error
  }
}

export function useOperation(
  id: string | null,
) {
  const queryClient = useQueryClient()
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

      return fetchOperationById(id, queryClient)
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
  queryClient: ReturnType<typeof useQueryClient>,
) {
  const demoStore = useOperationsDemoStore.getState()

  if (demoStore.isDemoMode) {
    updateFallbackOperation(id, payload, queryClient)
    return { success: true, demo: true }
  }

  try {
    const response = await api.put<ApiResponse<ApiOperationDetail>>(
      `/operations/${id}`,
      payload,
    )
    addSnapshotOperation(toOperationDetail(requireApiData(response.data)), queryClient)
    return response.data
  } catch (error) {
    if (!isRecoverableApiError(error)) {
      throw error
    }

    recordApiAvailability('operations', false)
    updateFallbackOperation(id, payload, queryClient)
    return { success: true, demo: true }
  }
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
    }) => updateOperation(id, payload, queryClient),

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
  queryClient: ReturnType<typeof useQueryClient>,
): Promise<void> {
  const demoStore = useOperationsDemoStore.getState()

  if (demoStore.isDemoMode) {
    removeSnapshotOperation(id, queryClient)
    demoStore.deleteOperation(id)
    return
  }

  try {
    const response = await api.delete<ApiResponse<null>>(`/operations/${id}`)
    if (!response.data?.success) {
      throw new InvalidApiResponseError('The API did not confirm the deletion.')
    }
    removeSnapshotOperation(id, queryClient)
  } catch (error) {
    if (!isRecoverableApiError(error)) {
      throw error
    }

    recordApiAvailability('operations', false)
    removeSnapshotOperation(id, queryClient)
    useOperationsDemoStore.getState().deleteOperation(id)
  }
}

export function useDeleteOperation() {
  const queryClient =
    useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteOperation(id, queryClient),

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

function addSnapshotOperation(
  operation: ApiOperationDetail,
  queryClient: ReturnType<typeof useQueryClient>,
) {
  const snapshot = queryClient.getQueryData<ApiOperationDetail[]>(operationsSnapshotKey) ?? []
  queryClient.setQueryData(
    operationsSnapshotKey,
    [operation, ...snapshot.filter((item) => item.id !== operation.id)],
  )
}

function addFallbackOperation(
  operation: ApiOperationDetail,
  queryClient: ReturnType<typeof useQueryClient>,
) {
  const snapshot = queryClient.getQueryData<ApiOperationDetail[]>(operationsSnapshotKey)
  if (snapshot?.length) {
    addSnapshotOperation(operation, queryClient)
  }
}

function updateFallbackOperation(
  id: string,
  payload: UpdateOperationPayload,
  queryClient: ReturnType<typeof useQueryClient>,
) {
  const snapshot = queryClient.getQueryData<ApiOperationDetail[]>(operationsSnapshotKey)
  const current = snapshot?.find((operation) => operation.id === id)

  if (current && snapshot) {
    const updated = createDemoOperationFromPayload(id, payload, current)
    queryClient.setQueryData(
      operationsSnapshotKey,
      snapshot.map((operation) => operation.id === id ? updated : operation),
    )
    queryClient.setQueryData(['operations', id], updated)
    return
  }

  useOperationsDemoStore.getState().updateOperation(id, payload)
}

function removeSnapshotOperation(
  id: string,
  queryClient: ReturnType<typeof useQueryClient>,
) {
  const snapshot = queryClient.getQueryData<ApiOperationDetail[]>(operationsSnapshotKey)
  if (snapshot) {
    queryClient.setQueryData(
      operationsSnapshotKey,
      snapshot.filter((operation) => operation.id !== id),
    )
  }
}