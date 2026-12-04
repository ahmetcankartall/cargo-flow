import { useFormContext } from 'react-hook-form'

import type { NewOperationFormData } from './newOperationSchema'

import { useOperationsLookups } from '../../api/operationQueries'

export default function TransferInformation() {
  const {
    register,
    formState: { errors },
  } = useFormContext<NewOperationFormData>()

  const {
    data: lookups,
    isLoading: isCustomersLoading,
    isError: isCustomersError,
  } = useOperationsLookups()
  const customerOptions = lookups?.customers ?? []

  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold text-slate-900">
        Transfer Bilgileri
      </h3>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2 lg:grid-cols-3">

        {/* Müşteri */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Müşteri
          </label>

          <select
            {...register('customer')}
            disabled={
              (isCustomersLoading || isCustomersError)
            }
            className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition ${
              errors.customer
                ? 'border-red-300 focus:border-red-400'
                : 'border-slate-200 focus:border-slate-400'
            } ${
              isCustomersLoading
                ? 'cursor-not-allowed bg-slate-100'
                : ''
            }`}
          >
            <option value="">
              {isCustomersLoading
                ? 'Müşteriler yükleniyor...'
                : isCustomersError
                  ? 'Müşteriler yüklenemedi'
                  : 'Müşteri seç'}
            </option>

            {customerOptions.map((customer) => (
              <option
                key={customer.id}
                value={customer.id}
              >
                {customer.name}
                {customer.code
                  ? ` (${customer.code})`
                  : ''}
              </option>
            ))}
          </select>

          {errors.customer && (
            <p className="mt-1 text-xs text-red-500">
              {errors.customer.message}
            </p>
          )}

          {isCustomersError && (
            <p className="mt-1 text-xs text-red-500">
              Müşteri listesi alınamadı.
            </p>
          )}
        </div>

        {/* OP Türü */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            OP Türü
          </label>

          <select
            {...register('operationType')}
            className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition ${
              errors.operationType
                ? 'border-red-300 focus:border-red-400'
                : 'border-slate-200 focus:border-slate-400'
            }`}
          >
            <option value="">
              OP türü seç
            </option>

            <option value="Transfer">
              Transfer
            </option>

            <option value="Tur">
              Tur
            </option>

            <option value="Günlük Kiralama">
              Günlük Kiralama
            </option>
          </select>

          {errors.operationType && (
            <p className="mt-1 text-xs text-red-500">
              {errors.operationType.message}
            </p>
          )}
        </div>

        {/* OP Adı */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            OP Adı
          </label>

          <input
            type="text"
            {...register('operationName')}
            placeholder="Operasyon adı"
            className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 ${
              errors.operationName
                ? 'border-red-300 focus:border-red-400'
                : 'border-slate-200 focus:border-slate-400'
            }`}
          />

          {errors.operationName && (
            <p className="mt-1 text-xs text-red-500">
              {errors.operationName.message}
            </p>
          )}
        </div>

        {/* Referans */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Referans
          </label>

          <input
            type="text"
            {...register('reference')}
            placeholder="Referans numarası"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400"
          />
        </div>

        {/* OP Kodu */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            OP Kodu
          </label>

          <input
            type="text"
            {...register('operationCode')}
            placeholder="OP kodu"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400"
          />
        </div>

        {/* OP Grubu */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            OP Grubu
          </label>

          <select
            {...register('operationGroup')}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-slate-400"
          >
            <option value="">
              OP grubu seç
            </option>

            <option value="Havalimanı Transfer">
              Havalimanı Transfer
            </option>

            <option value="Şehir İçi Transfer">
              Şehir İçi Transfer
            </option>

            <option value="Şehirler Arası Transfer">
              Şehirler Arası Transfer
            </option>

            <option value="VIP Transfer">
              VIP Transfer
            </option>
          </select>
        </div>
      </div>
    </section>
  )
}