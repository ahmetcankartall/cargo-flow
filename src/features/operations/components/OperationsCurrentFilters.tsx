import { CalendarDays, RefreshCw, Search } from 'lucide-react'

interface OperationsCurrentFiltersProps {
  startDate: string
  endDate: string
  status: string
  search: string
  isRefreshing: boolean
  onStartDateChange: (value: string) => void
  onEndDateChange: (value: string) => void
  onStatusChange: (value: string) => void
  onSearchChange: (value: string) => void
  onRefresh: () => void
}

export default function OperationsCurrentFilters({
  startDate,
  endDate,
  status,
  search,
  isRefreshing,
  onStartDateChange,
  onEndDateChange,
  onStatusChange,
  onSearchChange,
  onRefresh,
}: OperationsCurrentFiltersProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_minmax(145px,1fr)_minmax(145px,1fr)_minmax(170px,1fr)_auto]">
        <label className="relative block">
          <span className="sr-only">Operasyonlarda ara</span>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            aria-label="Operasyonlarda ara"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-blue-500"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Müşteri, yolcu, operasyon ara..."
            type="search"
            value={search}
          />
        </label>

        <label className="relative">
          <span className="sr-only">Başlangıç tarihi</span>
          <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            aria-label="Başlangıç tarihi"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            max={endDate || undefined}
            onChange={(event) => onStartDateChange(event.target.value)}
            type="date"
            value={startDate}
          />
        </label>

        <label className="relative">
          <span className="sr-only">Bitiş tarihi</span>
          <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            aria-label="Bitiş tarihi"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            min={startDate || undefined}
            onChange={(event) => onEndDateChange(event.target.value)}
            type="date"
            value={endDate}
          />
        </label>

        <label>
          <span className="sr-only">Operasyon durumu</span>
          <select
            aria-label="Operasyon durumu"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            onChange={(event) => onStatusChange(event.target.value)}
            value={status}
          >
            <option value="all">Tüm Durumlar</option>
            <option value="Talep">Talep</option>
            <option value="Rezervasyon">Rezervasyon</option>
            <option value="Planlandı">Planlandı</option>
            <option value="Bekliyor">Bekliyor</option>
            <option value="Devam Ediyor">Devam Ediyor</option>
            <option value="Tamamlandı">Tamamlandı</option>
            <option value="İptal">İptal</option>
            <option value="No Show">No Show</option>
          </select>
        </label>

        <button
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-wait disabled:opacity-70"
          disabled={isRefreshing}
          onClick={onRefresh}
          type="button"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
          />
          Yenile
        </button>
      </div>
    </div>
  )
}
