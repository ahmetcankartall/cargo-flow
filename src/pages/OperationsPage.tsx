import { useState } from 'react'
import {
  Download,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react'

import type { CurrentOperation } from '../features/operations/types'
import type { NewOperationFormData } from '../features/operations/components/new-operation/newOperationSchema'
import {
  mapFormDataToOperationPayload,
  mapOperationDetailToFormData,
  useCreateOperation,
  useDeleteOperation,
  useOperation,
  useOperations,
  useUpdateOperation,
} from '../features/operations/api/operationQueries'
import OperationDetailModal from '../features/operations/components/OperationDetailModal'
import OperationsTable from '../features/operations/components/OperationsTable'
import NewOperationModal from '../features/operations/components/new-operation/NewOperationModal'
import { useOperationsDemoStore } from '../features/operations/store/useOperationsDemoStore'

const OPERATION_STATUSES = [
  'Talep',
  'Rezervasyon',
  'Planlandı',
  'Bekliyor',
  'Devam Ediyor',
  'Tamamlandı',
  'İptal',
  'No Show',
]

function matchesSearch(operation: CurrentOperation, search: string) {
  const searchFields = [
    operation.customerName,
    operation.operationName,
    operation.operationType,
    operation.reference ?? '',
    operation.mainPassenger,
    operation.driverName ?? '',
    operation.vehiclePlate ?? '',
  ]

  return searchFields.some((value) =>
    value.toLocaleLowerCase('tr-TR').includes(search),
  )
}

function formatApiError(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export default function OperationsPage() {
  const [selectedOperation, setSelectedOperation] =
    useState<CurrentOperation | null>(null)
  const [isNewOperationOpen, setIsNewOperationOpen] = useState(false)
  const [editingOperationId, setEditingOperationId] =
    useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)

  const {
    data: operations = [],
    isLoading,
    isFetching,
    isError,
    isDemoMode,
    error,
    refetch,
  } = useOperations()
  const resetDemoOperations = useOperationsDemoStore(
    (state) => state.resetOperations,
  )
  const {
    data: operationDetail,
    isLoading: isOperationDetailLoading,
    isError: isOperationDetailError,
    error: operationDetailError,
  } = useOperation(editingOperationId)

  const createOperationMutation = useCreateOperation()
  const updateOperationMutation = useUpdateOperation()
  const deleteOperationMutation = useDeleteOperation()

  const normalizedSearch = search.trim().toLocaleLowerCase('tr-TR')
  const filteredOperations = operations.filter((operation) => {
    const operationDate = operation.date.slice(0, 10)
    const matchesStatus = status === 'all' || operation.status === status
    const matchesStart = !startDate || operationDate >= startDate
    const matchesEnd = !endDate || operationDate <= endDate

    return (
      matchesStatus &&
      matchesStart &&
      matchesEnd &&
      matchesSearch(operation, normalizedSearch)
    )
  })

  const handleSaveOperation = async (data: NewOperationFormData) => {
    const payload = mapFormDataToOperationPayload(data, 'Planlandı')
    await createOperationMutation.mutateAsync(payload)
  }

  const handleUpdateOperation = async (data: NewOperationFormData) => {
    if (!editingOperationId || !operationDetail) {
      throw new Error('Düzenlenecek operasyon bilgisi bulunamadı.')
    }

    await updateOperationMutation.mutateAsync({
      id: editingOperationId,
      payload: mapFormDataToOperationPayload(
        data,
        operationDetail.status,
      ),
    })
  }

  const handleDeleteOperation = async (operation: CurrentOperation) => {
    const confirmed = window.confirm(
      `"${operation.operationName}" operasyonunu silmek istediğinize emin misiniz?`,
    )

    if (!confirmed) {
      return
    }

    setActionError(null)

    try {
      await deleteOperationMutation.mutateAsync(operation.id)
    } catch (deleteError) {
      setActionError(
        formatApiError(
          deleteError,
          'Operasyon silinemedi. Lütfen tekrar deneyin.',
        ),
      )
    }
  }

  const handleExport = () => {
    const headers = [
      'Durum',
      'Tarih',
      'Saat',
      'Müşteri',
      'Operasyon',
      'Tür',
      'Yolcu',
      'Araç',
      'Sürücü',
      'Fiyat',
      'Para Birimi',
    ]
    const rows = filteredOperations.map((operation) => [
      operation.status,
      operation.date,
      operation.time,
      operation.customerName,
      operation.operationName,
      operation.operationType,
      String(operation.passengerCount),
      operation.vehiclePlate ?? '',
      operation.driverName ?? '',
      String(operation.price ?? ''),
      operation.priceCurrency,
    ])
    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${value.replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\r\n')
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], {
        type: 'text/csv;charset=utf-8',
      }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'operasyonlar.csv'
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <div className="min-h-full bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-[1600px] space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Operasyonlar
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Transfer operasyonlarını arayın, yönetin ve güncel tutun.
            </p>
          </div>
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-slate-700"
            onClick={() => setIsNewOperationOpen(true)}
            type="button"
          >
            <Plus className="h-4 w-4" />
            Yeni Operasyon
          </button>
        </div>

        {isDemoMode && (
          <div className="flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Demo modu açık. Değişiklikler bu tarayıcıda saklanır; gerçek
              veritabanına gönderilmez.
            </p>
            <button
              className="shrink-0 rounded-md border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-amber-100"
              onClick={() => {
                resetDemoOperations()
                void refetch()
              }}
              type="button"
            >
              Demo verilerini sıfırla
            </button>
          </div>
        )}

        <section
          aria-label="Operasyon filtreleri"
          className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_minmax(150px,1fr)_minmax(145px,1fr)_minmax(145px,1fr)_auto]"
        >
          <label className="relative block">
            <span className="sr-only">Operasyonlarda ara</span>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Operasyonlarda ara"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-blue-500"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Müşteri, yolcu, operasyon ara..."
              type="search"
              value={search}
            />
          </label>

          <label>
            <span className="sr-only">Operasyon durumu</span>
            <select
              aria-label="Operasyon durumu"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500"
              onChange={(event) => setStatus(event.target.value)}
              value={status}
            >
              <option value="all">Tüm Durumlar</option>
              {OPERATION_STATUSES.map((operationStatus) => (
                <option key={operationStatus} value={operationStatus}>
                  {operationStatus}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Başlangıç tarihi</span>
            <input
              aria-label="Başlangıç tarihi"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500"
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
              type="date"
              value={startDate}
            />
          </label>

          <label>
            <span className="sr-only">Bitiş tarihi</span>
            <input
              aria-label="Bitiş tarihi"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500"
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
              type="date"
              value={endDate}
            />
          </label>

          <div className="flex items-center justify-between gap-2 md:col-span-2 xl:col-span-1">
            <button
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              disabled={isFetching}
              onClick={() => {
                void refetch()
              }}
              type="button"
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
              />
              Yenile
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={filteredOperations.length === 0}
              onClick={handleExport}
              type="button"
            >
              <Download className="h-4 w-4" />
              CSV
            </button>
          </div>
        </section>

        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>{filteredOperations.length} operasyon</span>
          {isFetching && (
            <span aria-live="polite">Güncelleniyor...</span>
          )}
        </div>

        {actionError && (
          <div
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {actionError}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Operasyonlar yükleniyor...
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <p className="text-sm font-medium text-red-700">
              Operasyonlar alınamadı.
            </p>
            <p className="mt-1 text-sm text-red-600">
              {formatApiError(error, 'Backend bağlantısını kontrol edin.')}
            </p>
            <button
              className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
              onClick={() => {
                void refetch()
              }}
              type="button"
            >
              Tekrar dene
            </button>
          </div>
        ) : (
          <OperationsTable
            data={filteredOperations}
            onDelete={handleDeleteOperation}
            onEdit={(operation) => {
              setActionError(null)
              setEditingOperationId(operation.id)
            }}
            onView={setSelectedOperation}
          />
        )}

        {selectedOperation && (
          <OperationDetailModal
            onClose={() => setSelectedOperation(null)}
            operation={selectedOperation}
          />
        )}

        {isNewOperationOpen && (
          <NewOperationModal
            onClose={() => setIsNewOperationOpen(false)}
            onSave={handleSaveOperation}
          />
        )}

        {editingOperationId && isOperationDetailLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
            <div
              aria-live="polite"
              className="rounded-xl bg-white px-6 py-4 text-sm text-slate-700 shadow-xl"
              role="status"
            >
              Operasyon bilgileri yükleniyor...
            </div>
          </div>
        )}

        {editingOperationId && isOperationDetailError && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
            <div
              aria-labelledby="operation-edit-error-title"
              aria-modal="true"
              className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
              role="alertdialog"
            >
              <h2
                className="font-semibold text-red-700"
                id="operation-edit-error-title"
              >
                Operasyon bilgileri alınamadı
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {formatApiError(
                  operationDetailError,
                  'Lütfen tekrar deneyin.',
                )}
              </p>
              <button
                className="mt-5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => setEditingOperationId(null)}
                type="button"
              >
                Kapat
              </button>
            </div>
          </div>
        )}

        {editingOperationId && operationDetail && (
          <NewOperationModal
            initialData={mapOperationDetailToFormData(operationDetail)}
            mode="edit"
            onClose={() => setEditingOperationId(null)}
            onSave={handleUpdateOperation}
          />
        )}
      </div>
    </div>
  )
}
