import {
  CalendarDays,
  MapPin,
} from 'lucide-react'
import {
  useEffect,
  useState,
} from 'react'
import { useFormContext } from 'react-hook-form'

import type {
  NewOperationFormData,
} from './newOperationSchema'

import api from '../../../../lib/api'

interface Location {
  id: string
  name: string
  address: string | null
  city: string | null
  district: string | null
  type: string | null
}

interface LocationsResponse {
  success: boolean
  data: Location[]
}

export default function OperationRoute() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<NewOperationFormData>()

  const [locations, setLocations] =
    useState<Location[]>([])

  const [isLocationsLoading, setIsLocationsLoading] =
    useState(false)

  const [isLocationsError, setIsLocationsError] =
    useState(false)

  /*
   * Formdaki seçili lokasyon ID'leri
   */
  const selectedStartLocationId =
    watch('startLocation')

  const selectedEndLocationId =
    watch('endLocation')

  /*
   * Lokasyonları API'den çek
   */
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        setIsLocationsLoading(true)
        setIsLocationsError(false)

        const response =
          await api.get<LocationsResponse>(
            '/locations',
          )

        if (response.data.success) {
          setLocations(
            response.data.data,
          )
        } else {
          setIsLocationsError(true)
        }
      } catch (error) {
        console.error(
          'Lokasyonlar alınamadı:',
          error,
        )

        setIsLocationsError(true)
      } finally {
        setIsLocationsLoading(false)
      }
    }

    fetchLocations()
  }, [])

  /*
   * EDIT modunda formdaki lokasyon ID'leri,
   * lokasyon listesi API'den geldikten sonra
   * tekrar forma uygulanıyor.
   *
   * Örnek:
   *
   * startLocation = "uuid-123"
   *
   * /locations henüz gelmediyse select bunu
   * gösterecek option'a sahip değil.
   *
   * Lokasyonlar geldikten sonra burada
   * setValue() ile select tekrar senkronize ediliyor.
   */
  useEffect(() => {
    if (!locations.length) {
      return
    }

    if (selectedStartLocationId) {
      const startLocationExists =
        locations.some(
          (location) =>
            location.id ===
            selectedStartLocationId,
        )

      if (startLocationExists) {
        setValue(
          'startLocation',
          selectedStartLocationId,
          {
            shouldDirty: false,
          },
        )
      }
    }

    if (selectedEndLocationId) {
      const endLocationExists =
        locations.some(
          (location) =>
            location.id ===
            selectedEndLocationId,
        )

      if (endLocationExists) {
        setValue(
          'endLocation',
          selectedEndLocationId,
          {
            shouldDirty: false,
          },
        )
      }
    }
  }, [
    locations,
    selectedStartLocationId,
    selectedEndLocationId,
    setValue,
  ])

  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold text-slate-900">
        Rota
      </h3>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">

        {/* =====================================================
            BAŞLANGIÇ
        ===================================================== */}

        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Başlangıç
          </h4>

          <div className="grid gap-4 md:grid-cols-3">

            {/* Tarih */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Tarih
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="date"
                  {...register('startDate')}
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-3 text-sm outline-none transition ${
                    errors.startDate
                      ? 'border-red-300 focus:border-red-400'
                      : 'border-slate-200 focus:border-slate-400'
                  }`}
                />
              </div>

              {errors.startDate && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.startDate.message}
                </p>
              )}
            </div>

            {/* Saat */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Saat
              </label>

              <input
                type="time"
                {...register('startTime')}
                className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition ${
                  errors.startTime
                    ? 'border-red-300 focus:border-red-400'
                    : 'border-slate-200 focus:border-slate-400'
                }`}
              />

              {errors.startTime && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.startTime.message}
                </p>
              )}
            </div>

            {/* Başlangıç Yeri */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Başlangıç Yeri
              </label>

              <div className="relative">
                <MapPin
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                />

                <select
                  {...register(
                    'startLocation',
                  )}
                  disabled={
                    isLocationsLoading ||
                    isLocationsError
                  }
                  className={`h-11 w-full appearance-none rounded-xl border bg-white pl-10 pr-3 text-sm outline-none transition ${
                    errors.startLocation
                      ? 'border-red-300 focus:border-red-400'
                      : 'border-slate-200 focus:border-slate-400'
                  } ${
                    isLocationsLoading ||
                    isLocationsError
                      ? 'cursor-not-allowed bg-slate-100'
                      : ''
                  }`}
                >
                  <option value="">
                    {isLocationsLoading
                      ? 'Lokasyonlar yükleniyor...'
                      : isLocationsError
                        ? 'Lokasyonlar alınamadı'
                        : 'Yer seç'}
                  </option>

                  {locations.map(
                    (location) => (
                      <option
                        key={location.id}
                        value={location.id}
                      >
                        {location.name}
                        {location.city
                          ? ` - ${location.city}`
                          : ''}
                      </option>
                    ),
                  )}
                </select>
              </div>

              {errors.startLocation && (
                <p className="mt-1 text-xs text-red-500">
                  {
                    errors
                      .startLocation
                      .message
                  }
                </p>
              )}
            </div>
          </div>
        </div>

        {/* =====================================================
            DURAK
        ===================================================== */}

        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Durak
          </h4>

          <input
            type="text"
            {...register('stop')}
            placeholder="Durak"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400"
          />
        </div>

        {/* =====================================================
            BİTİŞ
        ===================================================== */}

        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Bitiş
          </h4>

          <div className="grid gap-4 md:grid-cols-3">

            {/* Bitiş Yeri */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Bitiş Yeri
              </label>

              <div className="relative">
                <MapPin
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                />

                <select
                  {...register(
                    'endLocation',
                  )}
                  disabled={
                    isLocationsLoading ||
                    isLocationsError
                  }
                  className={`h-11 w-full appearance-none rounded-xl border bg-white pl-10 pr-3 text-sm outline-none transition ${
                    errors.endLocation
                      ? 'border-red-300 focus:border-red-400'
                      : 'border-slate-200 focus:border-slate-400'
                  } ${
                    isLocationsLoading ||
                    isLocationsError
                      ? 'cursor-not-allowed bg-slate-100'
                      : ''
                  }`}
                >
                  <option value="">
                    {isLocationsLoading
                      ? 'Lokasyonlar yükleniyor...'
                      : isLocationsError
                        ? 'Lokasyonlar alınamadı'
                        : 'Yer seç'}
                  </option>

                  {locations.map(
                    (location) => (
                      <option
                        key={location.id}
                        value={location.id}
                      >
                        {location.name}
                        {location.city
                          ? ` - ${location.city}`
                          : ''}
                      </option>
                    ),
                  )}
                </select>
              </div>

              {errors.endLocation && (
                <p className="mt-1 text-xs text-red-500">
                  {
                    errors
                      .endLocation
                      .message
                  }
                </p>
              )}
            </div>

            {/* Bitiş Tarihi */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Bitiş Tarihi
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="date"
                  {...register('endDate')}
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-3 text-sm outline-none transition ${
                    errors.endDate
                      ? 'border-red-300 focus:border-red-400'
                      : 'border-slate-200 focus:border-slate-400'
                  }`}
                />
              </div>

              {errors.endDate && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.endDate.message}
                </p>
              )}
            </div>

            {/* Bitiş Saati */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Bitiş Saati
              </label>

              <input
                type="time"
                {...register('endTime')}
                className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition ${
                  errors.endTime
                    ? 'border-red-300 focus:border-red-400'
                    : 'border-slate-200 focus:border-slate-400'
                }`}
              />

              {errors.endTime && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.endTime.message}
                </p>
              )}
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}