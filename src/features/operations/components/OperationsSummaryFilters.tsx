import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  RefreshCw,
} from 'lucide-react'

interface OperationsSummaryFiltersProps {
  month: Date
  status: 'all' | 'invoiced' | 'not_invoiced'
  isRefreshing: boolean
  onMonthChange: (month: Date) => void
  onStatusChange: (
    value: 'all' | 'invoiced' | 'not_invoiced',
  ) => void
  onRefresh: () => void
  onExportPdf: () => void
  onExportExcel: () => void
}

function formatMonthRange(month: Date) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
  const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const firstDayLabel = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
  }).format(firstDay)
  const lastDayLabel = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(lastDay)

  return `${firstDayLabel}–${lastDayLabel}`
}

export default function OperationsSummaryFilters({
  month,
  status,
  isRefreshing,
  onMonthChange,
  onStatusChange,
  onRefresh,
  onExportPdf,
  onExportExcel,
}: OperationsSummaryFiltersProps) {
  const changeMonth = (amount: number) => {
    onMonthChange(
      new Date(month.getFullYear(), month.getMonth() + amount, 1),
    )
  }

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 sm:flex-row sm:items-center">
      <div className="flex items-center gap-2">
        <button
          aria-label="Önceki ay"
          className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100"
          onClick={() => changeMonth(-1)}
          type="button"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="flex h-10 min-w-56 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600">
          <CalendarDays className="h-4 w-4 text-slate-500" />
          <span>{formatMonthRange(month)}</span>
        </div>
        <button
          aria-label="Sonraki ay"
          className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100"
          onClick={() => changeMonth(1)}
          type="button"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 items-center gap-3">
        <select
          aria-label="Fatura durumu"
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition focus:border-slate-400 sm:w-48"
          onChange={(event) =>
            onStatusChange(
              event.target.value as
                | 'all'
                | 'invoiced'
                | 'not_invoiced',
            )
          }
          value={status}
        >
          <option value="all">Tümü</option>
          <option value="invoiced">Faturalanmış</option>
          <option value="not_invoiced">Faturalanmamış</option>
        </select>

        <button
          aria-label="Özeti yenile"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-500 text-white transition hover:bg-slate-600"
          onClick={onRefresh}
          type="button"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
          />
        </button>
      </div>

      <div className="flex items-center justify-end gap-2 sm:ml-auto">
        <button
          aria-label="PDF olarak dışa aktar"
          className="print-hidden flex h-9 w-9 flex-col items-center justify-center rounded-full bg-rose-500 text-white transition hover:bg-rose-600"
          onClick={onExportPdf}
          title="PDF"
          type="button"
        >
          <FileText className="h-4 w-4" />
          <span className="text-[7px] font-bold leading-none">PDF</span>
        </button>
        <button
          aria-label="Excel olarak dışa aktar"
          className="print-hidden flex h-9 w-9 flex-col items-center justify-center rounded-full bg-emerald-500 text-white transition hover:bg-emerald-600"
          onClick={onExportExcel}
          title="Excel ile açılabilir CSV"
          type="button"
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span className="text-[7px] font-bold leading-none">XLS</span>
        </button>
      </div>
    </div>
  )
}
