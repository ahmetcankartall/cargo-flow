import { BarChart3, Search } from 'lucide-react'
import type { OperationSummary } from '../types'

interface Props {
  data: OperationSummary[]
  search: string
  onSearchChange: (value: string) => void
}

const money = (value: number) =>
  new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  }).format(value)

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase('tr-TR')
}

export default function OperationsSummaryTable({
  data,
  search,
  onSearchChange,
}: Props) {
  const customers = Array.from(
    data.reduce((result, item) => {
      const current = result.get(item.customerName) ?? {
        customerName: item.customerName,
        operations: 0,
        passengers: 0,
        operationAmount: 0,
        extraServiceAmount: 0,
        subcontractorAmount: 0,
        cashAmount: 0,
        invoiceAmount: 0,
      }

      current.operations += 1
      current.passengers += item.passengerCount
      current.operationAmount += item.operationAmount
      current.extraServiceAmount += item.extraServiceAmount
      current.subcontractorAmount += item.subcontractorAmount
      current.cashAmount += item.cashAmount
      current.invoiceAmount += item.invoiceAmount
      result.set(item.customerName, current)
      return result
    }, new Map<string, {
      customerName: string
      operations: number
      passengers: number
      operationAmount: number
      extraServiceAmount: number
      subcontractorAmount: number
      cashAmount: number
      invoiceAmount: number
    }>()),
    ([, customer]) => customer,
  )

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            aria-label="Müşteri ara"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-slate-400"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Müşteri Ara"
            type="search"
            value={search}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                <span className="flex items-center gap-3">
                  Müşteri
                  <span className="rounded bg-slate-200/70 px-2 py-1 text-[10px]">
                    {customers.length}
                  </span>
                </span>
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
                Operasyon / Yolcu
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                Operasyon · Ek Hizmet · Taşeron
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
                Cari / Peşin
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
                Fatura / Proforma
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Toplam
              </th>
              <th className="w-16 px-3 py-3" />
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td
                  className="px-6 py-12 text-center text-sm text-slate-500"
                  colSpan={7}
                >
                  Gösterilecek kayıt bulunamadı.
                </td>
              </tr>
            ) : (
              customers.map((customer) => {
                const total =
                  customer.operationAmount + customer.extraServiceAmount

                return (
                  <tr
                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50"
                    key={customer.customerName}
                  >
                    <td className="max-w-56 px-4 py-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 text-xs font-semibold text-white">
                          {initials(customer.customerName)}
                        </span>
                        <span
                          className="truncate text-sm font-medium text-slate-600"
                          title={customer.customerName}
                        >
                          {customer.customerName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-5 text-center text-sm font-medium text-slate-600">
                      {customer.operations} / {customer.passengers}
                    </td>
                    <td className="px-4 py-5">
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                        <div>
                          <p className="mb-1 text-slate-400">Operasyon</p>
                          <p className="font-bold text-slate-900">
                            {money(customer.operationAmount)}
                          </p>
                          <span className="mt-1 inline-block rounded-full bg-blue-50 px-2 py-1 font-semibold text-blue-600">
                            TRY {customer.operationAmount.toLocaleString('tr-TR', {
                              minimumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                        <div>
                          <p className="mb-1 text-slate-400">Taşeron</p>
                          <p className="font-bold text-orange-600">
                            {money(customer.subcontractorAmount)}
                          </p>
                          <span className="mt-1 inline-block rounded-full bg-orange-50 px-2 py-1 font-semibold text-orange-600">
                            TRY {customer.subcontractorAmount.toLocaleString('tr-TR', {
                              minimumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-5 text-center text-sm font-semibold text-indigo-500">
                      {money(customer.invoiceAmount)}
                    </td>
                    <td className="px-4 py-5 text-center text-sm font-semibold text-blue-600">
                      {money(customer.cashAmount)}
                    </td>
                    <td className="px-4 py-5 text-right text-sm font-bold text-slate-900">
                      {money(total)}
                    </td>
                    <td className="px-3 py-5 text-center">
                      <span
                        aria-label="Müşteri özeti"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-slate-800"
                        title="Müşteri özeti"
                      >
                        <BarChart3 className="h-4 w-4" />
                      </span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
