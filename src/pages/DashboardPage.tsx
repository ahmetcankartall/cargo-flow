import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CarFront, Clock3, Truck, WalletCards } from 'lucide-react'

const weeklyOperations = [
  { day: 'Pazartesi', count: 18 },
  { day: 'Salı', count: 24 },
  { day: 'Çarşamba', count: 21 },
  { day: 'Perşembe', count: 29 },
  { day: 'Cuma', count: 32 },
  { day: 'Cumartesi', count: 14 },
  { day: 'Pazar', count: 9 },
]

const operationStatuses = [
  { status: 'Planlandı', count: 38, color: '#2563eb' },
  { status: 'Devam Ediyor', count: 24, color: '#f59e0b' },
  { status: 'Tamamlandı', count: 52, color: '#10b981' },
  { status: 'İptal', count: 10, color: '#ef4444' },
]

const stats = [
  {
    title: 'Toplam Operasyon',
    value: '124',
    icon: Truck,
    iconClass: 'bg-blue-50 text-blue-700',
    description: 'Bu haftaki operasyonlar',
  },
  {
    title: 'Aktif Araçlar',
    value: '42',
    icon: CarFront,
    iconClass: 'bg-emerald-50 text-emerald-700',
    description: 'Şu anda hizmette',
  },
  {
    title: 'Bekleyen İşler',
    value: '18',
    icon: Clock3,
    iconClass: 'bg-amber-50 text-amber-700',
    description: 'Planlama bekliyor',
  },
  {
    title: 'Tahmini Gelir',
    value: '₺284.500',
    icon: WalletCards,
    iconClass: 'bg-violet-50 text-violet-700',
    description: 'Bu haftanın tahmini',
  },
]

function DashboardPage() {
  return (
    <div className="min-h-full space-y-6 bg-slate-50 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Operasyon Özeti
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Günlük transfer ve operasyon istatistikleri
        </p>
      </header>

      <section
        aria-label="Operasyon göstergeleri"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <article
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              key={stat.title}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                    {stat.value}
                  </p>
                </div>
                <span className={`rounded-lg p-2.5 ${stat.iconClass}`}>
                  <Icon aria-hidden="true" size={21} strokeWidth={1.9} />
                </span>
              </div>
              <p className="mt-3 text-xs text-slate-500">{stat.description}</p>
            </article>
          )
        })}
      </section>

      <section
        aria-label="Operasyon grafikleri"
        className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2"
      >
        <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Haftalık Operasyon Yoğunluğu
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Günlere göre operasyon sayısı
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyOperations}
                margin={{ top: 8, right: 8, left: -18, bottom: 4 }}
              >
                <CartesianGrid
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  axisLine={false}
                  dataKey="day"
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(day: string) => day.slice(0, 3)}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: '#eff6ff' }}
                  contentStyle={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.75rem',
                    boxShadow: '0 4px 12px rgb(15 23 42 / 0.08)',
                  }}
                  formatter={(value) => [value, 'Operasyon']}
                />
                <Bar
                  dataKey="count"
                  fill="#2563eb"
                  maxBarSize={42}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Operasyon Durum Dağılımı
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Mevcut operasyonların durum özeti
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={operationStatuses}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={96}
                  paddingAngle={3}
                  stroke="none"
                >
                  {operationStatuses.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.75rem',
                    boxShadow: '0 4px 12px rgb(15 23 42 / 0.08)',
                  }}
                  formatter={(value, name) => [value, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul
            aria-label="Operasyon durumları lejantı"
            className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2"
          >
            {operationStatuses.map((entry) => (
              <li
                className="flex items-center gap-2 text-sm text-slate-600"
                key={entry.status}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span>{entry.status}</span>
                <span className="font-semibold text-slate-900">
                  {entry.count}
                </span>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  )
}

export default DashboardPage
