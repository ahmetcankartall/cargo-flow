import { useDrivers } from '../features/drivers/api/driverQueries'

function DriversPage() {
  const { data: drivers = [], isLoading, isError, error } = useDrivers()

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <section className="mx-auto max-w-7xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Sürücüler</h1>
        {isError && (
          <p className="mb-4 text-sm text-red-700" role="alert">
            Sürücüler alınamadı:{' '}
            {error instanceof Error ? error.message : 'Bilinmeyen hata'}
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Ad</th>
                <th className="px-4 py-3">Soyad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {drivers.map((driver) => (
                <tr className="text-sm text-slate-700" key={driver.id}>
                  <td className="px-4 py-4">{driver.firstName}</td>
                  <td className="px-4 py-4">{driver.lastName}</td>
                </tr>
              ))}
              {drivers.length === 0 && !isError && (
                <tr>
                  <td className="px-4 py-8 text-center text-sm text-slate-500" colSpan={2}>
                    {isLoading ? 'Sürücüler yükleniyor...' : 'Henüz kayıtlı sürücü bulunmuyor.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default DriversPage