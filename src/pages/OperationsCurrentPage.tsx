import { useState } from 'react'

import OperationsCurrentFilters from '../features/operations/components/OperationsCurrentFilters'
import OperationsCurrentSummary from '../features/operations/components/OperationsCurrentSummary'
import OperationsCurrentTable from '../features/operations/components/OperationsCurrentTable'

import { useOperations } from '../features/operations/api/operationQueries'
import { useOperationsDemoStore } from '../features/operations/store/useOperationsDemoStore'

export default function OperationsCurrentPage() {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')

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

  const normalizedSearch = search.trim().toLocaleLowerCase('tr-TR')
  const filteredOperations = operations.filter((operation) => {
    const operationDate = operation.date.slice(0, 10)
    const matchesDate =
      (!startDate || operationDate >= startDate) &&
      (!endDate || operationDate <= endDate)
    const matchesStatus = status === 'all' || operation.status === status
    const matchesSearch = [
      operation.customerName,
      operation.operationName,
      operation.operationType,
      operation.mainPassenger,
      operation.reference ?? '',
      operation.driverName ?? '',
      operation.vehiclePlate ?? '',
    ].some((value) =>
      value.toLocaleLowerCase('tr-TR').includes(normalizedSearch),
    )

    return matchesDate && matchesStatus && matchesSearch
  })

  const summary = {
    passengers: filteredOperations.reduce(
      (total, item) =>
        total + item.passengerCount,
      0,
    ),

    cancelled: filteredOperations.filter(
      (item) =>
        item.status === 'İptal',
    ).length,

    requests: filteredOperations.filter(
      (item) => item.status === 'Talep',
    ).length,

    reservations: filteredOperations.filter(
      (item) => item.status === 'Rezervasyon',
    ).length,

    operations: filteredOperations.length,

    completed: filteredOperations.filter(
      (item) =>
        item.status === 'Tamamlandı',
    ).length,

    types: new Set(
      filteredOperations.map(
        (item) =>
          item.operationType,
      ),
    ).size,

    noShow: filteredOperations.filter(
      (item) =>
        item.status === 'No Show',
    ).length,
  }

  return (
    <div className="min-h-full bg-slate-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px]">

        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Güncel Operasyonlar
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Transfer operasyonlarının güncel durumu ve atamaları
          </p>
        </div>

        {isDemoMode && (
          <div className="mb-4 flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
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

        <div className="mb-6">
          <OperationsCurrentFilters
            endDate={endDate}
            isRefreshing={isFetching}
            onEndDateChange={setEndDate}
            onRefresh={() => {
              void refetch()
            }}
            onSearchChange={setSearch}
            onStartDateChange={setStartDate}
            onStatusChange={setStatus}
            search={search}
            startDate={startDate}
            status={status}
          />
        </div>

        <div className="mb-6">
          <OperationsCurrentSummary
            summary={summary}
          />
        </div>

        {isLoading && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Operasyonlar yükleniyor...
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-sm font-medium text-red-700">
              Operasyonlar alınamadı.
            </p>

            <p className="mt-1 text-xs text-red-500">
              {error instanceof Error
                ? error.message
                : 'Backend bağlantısını kontrol edin.'}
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
        )}

        {!isLoading &&
          !isError && (
            <OperationsCurrentTable data={filteredOperations} />
          )}

      </div>
    </div>
  )
}