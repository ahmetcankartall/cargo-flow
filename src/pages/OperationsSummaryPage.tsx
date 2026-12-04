import { useState } from 'react'

import OperationsSummaryFilters from '../features/operations/components/OperationsSummaryFilters'
import OperationsSummaryOverview from '../features/operations/components/OperationsSummaryOverview'
import OperationsSummaryTable from '../features/operations/components/OperationsSummaryTable'
import { useOperations } from '../features/operations/api/operationQueries'
import { useOperationsDemoStore } from '../features/operations/store/useOperationsDemoStore'

import type {
  InvoiceStatus,
  OperationSummary,
} from '../features/operations/types'

export default function OperationsSummaryPage() {
  const [search, setSearch] = useState('')
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )
  const [status, setStatus] = useState<
    'all' | 'invoiced' | 'not_invoiced'
  >('all')

  const {
    data: operations = [],
    isLoading,
    isFetching,
    isError,
    isDemoMode,
    refetch,
  } = useOperations()
  const resetDemoOperations = useOperationsDemoStore(
    (state) => state.resetOperations,
  )

  const summaryData: OperationSummary[] = operations.map((operation) => {
    const price = operation.price ?? 0
    const subcontractorAmount = operation.subcontractorPrice
      ? Number(operation.subcontractorPrice)
      : 0
    const invoiceStatus: InvoiceStatus = 'not_invoiced'

    return {
      id: operation.id,
      date: operation.date,
      customerName: operation.customerName,
      passengerCount: operation.passengerCount,
      status: operation.status,
      operationAmount: price,
      extraServiceAmount: 0,
      subcontractorAmount,
      cashAmount: operation.paymentType === 'Peşin' ? price : 0,
      invoiceAmount: operation.paymentType === 'Cari' ? price : 0,
      currency: operation.priceCurrency,
      invoiceStatus,
    }
  })

  const periodData = summaryData.filter((item) => {
    const date = new Date(`${item.date.slice(0, 10)}T00:00:00`)
    const matchesMonth =
      !Number.isNaN(date.getTime()) &&
      date.getFullYear() === month.getFullYear() &&
      date.getMonth() === month.getMonth()
    const matchesStatus =
      status === 'all' || item.invoiceStatus === status

    return matchesMonth && matchesStatus
  })

  const normalizedSearch = search.trim().toLocaleLowerCase('tr-TR')
  const filteredData = periodData.filter((item) =>
    item.customerName.toLocaleLowerCase('tr-TR').includes(normalizedSearch),
  )

  const handleExportExcel = () => {
    const headers = [
      'Müşteri',
      'Tarih',
      'Operasyon Tutarı',
      'Ek Hizmet',
      'Taşeron',
      'Cari / Peşin',
      'Fatura / Proforma',
      'Para Birimi',
    ]
    const rows = filteredData.map((item) => [
      item.customerName,
      item.date,
      String(item.operationAmount),
      String(item.extraServiceAmount),
      String(item.subcontractorAmount),
      String(item.cashAmount + item.invoiceAmount),
      '0',
      item.currency,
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
    link.download = 'operasyon-ozeti.csv'
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <div className="operations-summary-print min-h-full">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <h1 className="px-6 py-5 text-lg font-semibold text-slate-700">
            Operasyon Özeti
          </h1>
          <OperationsSummaryFilters
            isRefreshing={isFetching}
            month={month}
            onMonthChange={setMonth}
            onRefresh={() => {
              void refetch()
            }}
            onStatusChange={setStatus}
            onExportExcel={handleExportExcel}
            onExportPdf={() => window.print()}
            status={status}
          />
        </section>

        {isLoading && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Operasyon özeti yükleniyor...
          </div>
        )}

        {isDemoMode && (
          <div
            className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
            role="status"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Demo modu açık. Değişiklikler bu tarayıcıda saklanır; gerçek
                veritabanına gönderilmez.
              </span>
              <button
                className="shrink-0 rounded-md border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100"
                onClick={() => {
                  resetDemoOperations()
                  void refetch()
                }}
                type="button"
              >
                Demo verilerini sıfırla
              </button>
            </div>
          </div>
        )}

        {isError && (
          <div
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            Operasyon özeti yüklenemedi. Lütfen tekrar deneyin.
          </div>
        )}

        {!isLoading && (
          <>
            <OperationsSummaryOverview data={periodData} />
            <OperationsSummaryTable
              data={filteredData}
              onSearchChange={setSearch}
              search={search}
            />
          </>
        )}
      </div>
    </div>
  )
}
