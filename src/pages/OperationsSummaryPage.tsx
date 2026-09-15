import {
  FileSpreadsheet,
  FileText,
} from 'lucide-react'
import { useState } from 'react'

import OperationsSummaryFilters from '../features/operations/components/OperationsSummaryFilters'
import OperationsSummaryOverview from '../features/operations/components/OperationsSummaryOverview'
import OperationsSummaryTable from '../features/operations/components/OperationsSummaryTable'

import {
  useOperations,
} from '../features/operations/api/operationQueries'

import type {
  InvoiceStatus,
  OperationSummary,
} from '../features/operations/types'

export default function OperationsSummaryPage() {
  const [search, setSearch] =
    useState('')

  const [status, setStatus] =
    useState<
      'all' | 'invoiced' | 'not_invoiced'
    >('all')

  const {
    data: operations = [],
    isLoading,
    isError,
  } = useOperations()

  // =========================================================
  // OPERASYONLARI SUMMARY FORMATINA ÇEVİR
  // =========================================================

  const summaryData: OperationSummary[] =
    operations.map((operation) => {
      const price =
        operation.price ?? 0

      const subcontractorAmount =
        operation.subcontractorPrice
          ? Number(
              operation.subcontractorPrice,
            )
          : 0

      const operationAmount =
        price

      const extraServiceAmount = 0

      const cashAmount =
        operation.paymentType ===
        'Peşin'
          ? price
          : 0

      const invoiceAmount =
        operation.paymentType ===
        'Cari'
          ? price
          : 0

      /*
       * Backend'de henüz invoice_status
       * alanı bulunmuyor.
       *
       * Şimdilik tüm operasyonları
       * faturalandırılmamış kabul ediyoruz.
       *
       * Faturalandırma modülünü yaptığımızda
       * bu alan doğrudan API'den gelecek.
       */
      const invoiceStatus: InvoiceStatus =
        'not_invoiced'

      return {
        id: operation.id,

        customerName:
          operation.customerName,

        operationAmount,

        extraServiceAmount,

        subcontractorAmount,

        cashAmount,

        invoiceAmount,

        currency:
          operation.priceCurrency,

        invoiceStatus,
      }
    })

  // =========================================================
  // FİLTRE
  // =========================================================

  const filteredData =
    summaryData.filter((item) => {
      const normalizedSearch =
        search.toLocaleLowerCase(
          'tr-TR',
        )

      const normalizedCustomer =
        item.customerName.toLocaleLowerCase(
          'tr-TR',
        )

      const matchesSearch =
        normalizedCustomer.includes(
          normalizedSearch,
        )

      const matchesStatus =
        status === 'all' ||
        item.invoiceStatus === status

      return (
        matchesSearch &&
        matchesStatus
      )
    })

  return (
    <div className="min-h-full bg-slate-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px]">

        {/* ===================================================
            BAŞLIK
        =================================================== */}

        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Operasyon Özeti
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Operasyon hareketlerinin ve faturaların genel durumu
            </p>
          </div>

          {/* =================================================
              EXPORT BUTONLARI
          ================================================= */}

          <div className="flex gap-2">

            <button
              type="button"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <FileSpreadsheet
                size={17}
              />

              XLS
            </button>

            <button
              type="button"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <FileText
                size={17}
              />

              PDF
            </button>

          </div>
        </div>

        {/* ===================================================
            FİLTRELER
        =================================================== */}

        <div className="mb-6">
          <OperationsSummaryFilters
            status={status}
            onStatusChange={
              setStatus
            }
          />
        </div>

        {/* ===================================================
            LOADING
        =================================================== */}

        {isLoading && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Operasyon özeti yükleniyor...
          </div>
        )}

        {/* ===================================================
            ERROR
        =================================================== */}

        {isError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-sm font-medium text-red-700">
              Operasyon özeti alınamadı.
            </p>

            <p className="mt-1 text-xs text-red-500">
              Backend bağlantısını kontrol edin.
            </p>
          </div>
        )}

        {/* ===================================================
            OVERVIEW
        =================================================== */}

        {!isLoading &&
          !isError && (
            <div className="mb-6">
              <OperationsSummaryOverview
                data={filteredData}
              />
            </div>
          )}

        {/* ===================================================
            TABLE
        =================================================== */}

        {!isLoading &&
          !isError && (
            <OperationsSummaryTable
              data={filteredData}
              search={search}
              onSearchChange={
                setSearch
              }
            />
          )}

      </div>
    </div>
  )
}