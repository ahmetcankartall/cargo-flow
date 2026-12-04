import {
  ArrowLeftRight,
  BriefcaseBusiness,
  CircleX,
  UserRoundX,
  UsersRound,
  WalletCards,
} from 'lucide-react'
import type { OperationSummary } from '../types'

interface Props {
  data: OperationSummary[]
}

const money = (value: number) =>
  new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  }).format(value)

export default function OperationsSummaryOverview({ data }: Props) {
  const totals = data.reduce(
    (result, item) => {
      result.operation += item.operationAmount
      result.extraService += item.extraServiceAmount
      result.subcontractor += item.subcontractorAmount
      result.cash += item.cashAmount
      result.invoice += item.invoiceAmount
      result.passengers += item.passengerCount
      result.cancelled += item.status === 'İptal' ? 1 : 0
      result.noShow += item.status === 'No Show' ? 1 : 0
      return result
    },
    {
      operation: 0,
      extraService: 0,
      subcontractor: 0,
      cash: 0,
      invoice: 0,
      passengers: 0,
      cancelled: 0,
      noShow: 0,
    },
  )

  const totalRevenue = totals.operation + totals.extraService
  const cards = [
    {
      label: 'Toplam Ciro',
      value: money(totalRevenue),
      icon: WalletCards,
      color: 'blue',
    },
    {
      label: 'Operasyon',
      value: String(data.length),
      icon: ArrowLeftRight,
      color: 'green',
    },
    {
      label: 'Yolcu',
      value: String(totals.passengers),
      icon: UsersRound,
      color: 'teal',
    },
    {
      label: 'Taşeron',
      value: money(totals.subcontractor),
      icon: BriefcaseBusiness,
      color: 'orange',
    },
    {
      label: 'İptal Edilen',
      value: String(totals.cancelled),
      icon: CircleX,
      color: 'red',
    },
    {
      label: 'Noshow',
      value: String(totals.noShow),
      icon: UserRoundX,
      color: 'slate',
    },
  ]

  const breakdown = [
    {
      label: 'Operasyon',
      values: [{ value: money(totals.operation), color: 'text-slate-900' }],
    },
    {
      label: 'Ek Hizmet',
      values: [{ value: money(totals.extraService), color: 'text-green-700' }],
    },
    {
      label: 'Taşeron',
      values: [{ value: money(totals.subcontractor), color: 'text-orange-600' }],
    },
    {
      label: 'Cari / Peşin',
      values: [
        { value: money(totals.invoice), color: 'text-indigo-500' },
        { value: money(totals.cash), color: 'text-green-700' },
      ],
    },
    {
      label: 'Fatura / Proforma',
      values: [
        { value: money(0), color: 'text-blue-600' },
        { value: money(0), color: 'text-fuchsia-600' },
      ],
    },
  ]

  return (
    <section aria-label="Operasyon özeti" className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div
            className={`rounded-xl border border-slate-200 p-4 ${
              color === 'blue'
                ? 'bg-blue-50/70'
                : color === 'green'
                  ? 'bg-green-50/70'
                  : color === 'teal'
                    ? 'bg-teal-50/70'
                    : color === 'orange'
                      ? 'bg-orange-50/70'
                      : color === 'red'
                        ? 'bg-rose-50/70'
                        : 'bg-slate-100'
            }`}
            key={label}
          >
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-white/70">
              <Icon
                className={`h-5 w-5 ${
                  color === 'blue'
                    ? 'text-blue-600'
                    : color === 'green'
                      ? 'text-green-700'
                      : color === 'teal'
                        ? 'text-teal-700'
                        : color === 'orange'
                          ? 'text-orange-600'
                          : color === 'red'
                            ? 'text-rose-500'
                            : 'text-slate-500'
                }`}
              />
            </div>
            <p
              className={`text-xl font-bold ${
                color === 'blue'
                  ? 'text-blue-700'
                  : color === 'green'
                    ? 'text-green-700'
                    : color === 'teal'
                      ? 'text-teal-700'
                      : color === 'orange'
                        ? 'text-orange-600'
                        : color === 'red'
                          ? 'text-rose-600'
                          : 'text-slate-500'
              }`}
            >
              {value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-blue-200 bg-blue-50/60 px-5 py-3 text-sm">
        <span className="text-slate-500">Dövize Göre</span>
        <span className="font-medium text-slate-500">TRY</span>
        <span className="font-bold text-slate-700">{money(totalRevenue)}</span>
      </div>

      <div className="flex flex-wrap divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-5 py-3 sm:divide-x sm:divide-y-0">
        {breakdown.map(({ label, values }) => (
          <div className="min-w-[110px] flex-1 py-2 sm:px-5 sm:first:pl-0" key={label}>
            <p className="mb-1 text-xs text-slate-400">{label}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {values.map(({ value, color }, index) => (
                <span
                  className={`text-sm font-bold ${color}`}
                  key={`${label}-${index}`}
                >
                  {value}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
