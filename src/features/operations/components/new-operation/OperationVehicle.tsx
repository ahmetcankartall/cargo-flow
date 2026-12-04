import { useEffect } from 'react'
import { useFormContext } from 'react-hook-form'

import type {
  NewOperationFormData,
} from './newOperationSchema'

import type { OperationLookups } from '../../types'
import { useOperationsLookups } from '../../api/operationQueries'

const EMPTY_LOOKUPS: Pick<
  OperationLookups,
  'vehicles' | 'drivers' | 'subcontractors'
> = {
  vehicles: [],
  drivers: [],
  subcontractors: [],
}

export default function OperationVehicle() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } =
    useFormContext<NewOperationFormData>()

  const mode = watch('mode')
  const {
    data: lookups,
    isLoading: lookupsLoading,
    isError: lookupsError,
  } = useOperationsLookups()

  const selectedVehicleId =
    watch('vehicleId')

  const selectedDriverId =
    watch('driverId')

  const selectedSubcontractorId =
    watch('subcontractorId')

  const selectedVehiclePlate =
    watch('vehiclePlate')

  const vehicles = lookups?.vehicles ?? EMPTY_LOOKUPS.vehicles
  const drivers = lookups?.drivers ?? EMPTY_LOOKUPS.drivers
  const subcontractors = lookups?.subcontractors ?? EMPTY_LOOKUPS.subcontractors
  const vehicleOptions = vehicles
  const driverOptions = drivers
  const subcontractorOptions = subcontractors
  const vehiclesLoading = lookupsLoading
  const driversLoading = lookupsLoading
  const subcontractorsLoading = lookupsLoading
  const vehiclesError = lookupsError
  const driversError = lookupsError
  const subcontractorsError = lookupsError

  // =====================================================
  // ARAÇ SEÇİMİ
  // =====================================================

  useEffect(() => {
    /*
     * Sadece Araç veya Taşeron modunda
     * araç bilgilerini koruyoruz.
     *
     * Böylece Taşeron seçildiğinde
     * araç plakası silinmiyor.
     */
    if (
      mode !== 'vehicle' &&
      mode !== 'subcontractor'
    ) {
      setValue(
        'vehicleId',
        '',
        {
          shouldDirty: false,
        },
      )

      setValue(
        'vehiclePlate',
        '',
        {
          shouldDirty: false,
        },
      )

      setValue(
        'vehicleType',
        '',
        {
          shouldDirty: false,
        },
      )

      return
    }

    /*
     * Henüz araç seçilmediyse alanları
     * gereksiz yere doldurmuyoruz.
     */
    if (!selectedVehicleId) {
      return
    }

    /*
     * Araç listesi henüz gelmediyse
     * mevcut form değerini silme.
     */
    if (!vehicles.length) {
      return
    }

    const selectedVehicle =
      vehicles.find(
        (vehicle) =>
          vehicle.id ===
          selectedVehicleId,
      )

    /*
     * ID listede bulunamadıysa
     * mevcut form değerini silme.
     */
    if (!selectedVehicle) {
      console.warn(
        'Formdaki vehicleId araç listesinde bulunamadı:',
        selectedVehicleId,
      )

      return
    }

    setValue(
      'vehicleId',
      selectedVehicle.id,
      {
        shouldDirty: false,
      },
    )

    setValue(
      'vehiclePlate',
      selectedVehicle.plate,
      {
        shouldDirty: false,
      },
    )

    setValue(
      'vehicleType',
      selectedVehicle.vehicleType,
      {
        shouldDirty: false,
      },
    )
  }, [
    mode,
    selectedVehicleId,
    vehicles,
    setValue,
  ])

  // =====================================================
  // SÜRÜCÜ SEÇİMİ
  // =====================================================

  useEffect(() => {
    if (!selectedDriverId) {
      return
    }

    /*
     * Sürücü listesi henüz gelmediyse
     * mevcut form değerini silme.
     */
    if (!drivers.length) {
      return
    }

    const selectedDriver =
      drivers.find(
        (driver) =>
          driver.id ===
          selectedDriverId,
      )

    if (!selectedDriver) {
      console.warn(
        'Formdaki driverId sürücü listesinde bulunamadı:',
        selectedDriverId,
      )

      return
    }

    setValue(
      'driverId',
      selectedDriver.id,
      {
        shouldDirty: false,
      },
    )

    setValue(
      'driverName',
      `${selectedDriver.firstName} ${selectedDriver.lastName}`,
      {
        shouldDirty: false,
      },
    )
  }, [
    selectedDriverId,
    drivers,
    setValue,
  ])

  // =====================================================
  // TAŞERON SEÇİMİ
  // =====================================================

  useEffect(() => {
    /*
     * Taşeron modu değilse hiçbir şey yapma.
     */
    if (mode !== 'subcontractor') {
      return
    }

    /*
     * Edit sırasında subcontractorId
     * henüz forma gelmediyse bekle.
     */
    if (!selectedSubcontractorId) {
      return
    }

    /*
     * Taşeron listesi henüz yüklenmediyse
     * mevcut form değerini silme.
     */
    if (!subcontractors.length) {
      return
    }

    const selectedSubcontractor =
      subcontractors.find(
        (subcontractor) =>
          subcontractor.id ===
          selectedSubcontractorId,
      )

    if (!selectedSubcontractor) {
      console.warn(
        'Formdaki subcontractorId taşeron listesinde bulunamadı:',
        selectedSubcontractorId,
      )

      return
    }

    setValue(
      'subcontractorId',
      selectedSubcontractor.id,
      {
        shouldDirty: false,
      },
    )
  }, [
    mode,
    selectedSubcontractorId,
    subcontractors,
    setValue,
  ])

  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold text-slate-900">
        Araç / Sürücü
      </h3>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">

        {/* =====================================================
            MOD
        ===================================================== */}

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Taşıma Tipi
          </label>

          <select
            {...register('mode')}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-slate-400"
          >
            <option value="vehicle">
              Araç
            </option>

            <option value="subcontractor">
              Taşeron
            </option>
          </select>
        </div>

        {/* =====================================================
            ARAÇ MODU
        ===================================================== */}

        {mode === 'vehicle' && (
          <>
            <div className="grid gap-4 md:grid-cols-3">

              {/* Araç */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Araç
                </label>

                <select
                  {...register(
                    'vehicleId',
                  )}
                  disabled={
                    vehiclesLoading ||
                    vehiclesError
                  }
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100"
                >
                  <option value="">
                    {vehiclesLoading
                      ? 'Araçlar yükleniyor...'
                      : vehiclesError
                        ? 'Araç listesi alınamadı'
                        : 'Araç seç'}
                  </option>

                  {vehicleOptions.map(
                    (vehicle) => (
                      <option
                        key={vehicle.id}
                        value={vehicle.id}
                      >
                        {vehicle.plate} -{' '}
                        {
                          vehicle.vehicleType
                        }
                      </option>
                    ),
                  )}
                </select>

                {vehiclesError && (
                  <p className="mt-1 text-xs text-red-500" role="alert">
                    Araç listesi alınamadı. Formu kapatıp tekrar açarak yeniden deneyin.
                  </p>
                )}

                {errors.vehicleId && (
                  <p className="mt-1 text-xs text-red-500">
                    {
                      errors.vehicleId
                        .message
                    }
                  </p>
                )}
              </div>

              {/* Plaka */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Araç Plakası
                </label>

                <input
                  type="text"
                  {...register(
                    'vehiclePlate',
                  )}
                  value={
                    selectedVehiclePlate ??
                    ''
                  }
                  readOnly
                  placeholder="Araç plakası"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 text-sm text-slate-700 outline-none"
                />
              </div>

              {/* Araç Tipi */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Araç Tipi
                </label>

                <input
                  type="text"
                  {...register(
                    'vehicleType',
                  )}
                  readOnly
                  placeholder="Araç tipi"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 text-sm text-slate-700 outline-none"
                />
              </div>
            </div>
          </>
        )}

        {/* =====================================================
            SÜRÜCÜ
            Araç + Taşeron modunda görünür
        ===================================================== */}

        {(mode === 'vehicle' ||
          mode === 'subcontractor') && (
          <div className="grid gap-4 md:grid-cols-2">

            {/* Sürücü */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Sürücü
              </label>

              <select
                {...register(
                  'driverId',
                )}
                disabled={
                  driversLoading ||
                  driversError
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100"
              >
                <option value="">
                  {driversLoading
                    ? 'Sürücüler yükleniyor...'
                    : driversError
                      ? 'Sürücü listesi alınamadı'
                      : 'Sürücü seç'}
                </option>

                {driverOptions.map(
                  (driver) => (
                    <option
                      key={driver.id}
                      value={driver.id}
                    >
                      {
                        driver.firstName
                      }{' '}
                      {
                        driver.lastName
                      }
                    </option>
                  ),
                )}
              </select>

              {driversError && (
                <p className="mt-1 text-xs text-red-500" role="alert">
                  Sürücü listesi alınamadı. Formu kapatıp tekrar açarak yeniden deneyin.
                </p>
              )}

              {errors.driverId && (
                <p className="mt-1 text-xs text-red-500">
                  {
                    errors.driverId
                      .message
                  }
                </p>
              )}
            </div>

            {/* Sürücü Adı */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Sürücü Adı
              </label>

              <input
                type="text"
                {...register(
                  'driverName',
                )}
                readOnly
                placeholder="Sürücü"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 text-sm text-slate-700 outline-none"
              />
            </div>
          </div>
        )}

        {/* =====================================================
            TAŞERON MODU
        ===================================================== */}

        {mode === 'subcontractor' && (
          <div className="grid gap-4 md:grid-cols-2">

            {/* Araç Plakası */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Araç Plakası
              </label>

              <input
                type="text"
                {...register(
                  'vehiclePlate',
                )}
                value={
                  selectedVehiclePlate ??
                  ''
                }
                readOnly
                placeholder="Araç plakası"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 text-sm text-slate-700 outline-none"
              />
            </div>

            {/* Taşeron */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Taşeron
              </label>

              <select
                {...register(
                  'subcontractorId',
                )}
                disabled={
                  subcontractorsLoading ||
                  subcontractorsError
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100"
              >
                <option value="">
                  {subcontractorsLoading
                    ? 'Taşeronlar yükleniyor...'
                    : subcontractorsError
                      ? 'Taşeron listesi alınamadı'
                      : 'Taşeron seç'}
                </option>

                {subcontractorOptions.map(
                  (
                    subcontractor,
                  ) => (
                    <option
                      key={
                        subcontractor.id
                      }
                      value={
                        subcontractor.id
                      }
                    >
                      {
                        subcontractor.name
                      }
                    </option>
                  ),
                )}
              </select>

              {subcontractorsError && (
              <p className="mt-1 text-xs text-red-500" role="alert">
                Taşeron listesi alınamadı. Formu kapatıp tekrar açarak yeniden deneyin.
              </p>
              )}

              {errors.subcontractorId && (
                <p className="mt-1 text-xs text-red-500">
                  {
                    errors
                      .subcontractorId
                      .message
                  }
                </p>
              )}
            </div>

            {/* Taşeron Fiyatı */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Taşeron Fiyatı
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                {...register(
                  'subcontractorPrice',
                )}
                placeholder="0"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-slate-400"
              />
              {errors.subcontractorPrice && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.subcontractorPrice.message}
                </p>
              )}
            </div>

            {/* Para Birimi */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Para Birimi
              </label>

              <select
                {...register('currency')}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-slate-400"
              >
                <option value="TRY">
                  TRY
                </option>

                <option value="USD">
                  USD
                </option>

                <option value="EUR">
                  EUR
                </option>
              </select>
            </div>
          </div>
        )}

      </div>
    </section>
  )
}