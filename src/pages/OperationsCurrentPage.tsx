import OperationsCurrentFilters from '../features/operations/components/OperationsCurrentFilters'
import OperationsCurrentSummary from '../features/operations/components/OperationsCurrentSummary'
import OperationsCurrentTable from '../features/operations/components/OperationsCurrentTable'

import { useOperations } from '../features/operations/api/operationQueries'

export default function OperationsCurrentPage() {
  const {
    data: operations = [],
    isLoading,
    isError,
  } = useOperations()

  const summary = {
    passengers: operations.reduce(
      (total, item) =>
        total + item.passengerCount,
      0,
    ),

    cancelled: operations.filter(
      (item) =>
        item.status === 'İptal',
    ).length,

    requests: 0,

    reservations: 0,

    operations: operations.length,

    completed: operations.filter(
      (item) =>
        item.status === 'Tamamlandı',
    ).length,

    types: new Set(
      operations.map(
        (item) =>
          item.operationType,
      ),
    ).size,

    noShow: operations.filter(
      (item) =>
        item.status === 'No Show',
    ).length,
  }

  return (
    <div className="min-h-full bg-slate-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px]">

        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Transfer Operasyonları Güncel Görünüm
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Günlük transfer operasyonlarının genel durumu
          </p>
        </div>

        <div className="mb-6">
          <OperationsCurrentFilters />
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
              Backend bağlantısını kontrol edin.
            </p>
          </div>
        )}

        {!isLoading &&
          !isError && (
            <OperationsCurrentTable
              data={operations}
            />
          )}

      </div>
    </div>
  )
}