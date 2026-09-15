import { Loader2 } from 'lucide-react'


import type { CurrentOperation } from '../types'

import {
  mapOperation,
  useOperation,
} from '../api/operationQueries'

interface Props {
  operation: CurrentOperation
  onClose: () => void
}

function displayValue(
  value: string | number | null | undefined,
) {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return '-'
  }

  return value
}

function formatPrice(
  price: string | number | null,
  currency: string,
) {
  if (
    price === null ||
    price === ''
  ) {
    return '-'
  }

  return `${Number(price).toLocaleString(
    'tr-TR',
  )} ${currency}`
}

function formatDirection(
  direction: string | null,
) {
  if (
    direction === null ||
    direction === ''
  ) {
    return '-'
  }

  if (
    direction === 'arrival'
  ) {
    return 'Varış'
  }

  if (
    direction === 'departure'
  ) {
    return 'Gidiş'
  }

  return direction
}

function OperationContent({
  operation,
}: {
  operation: CurrentOperation
}) {
  return (
    <div className="space-y-6 p-6">

      {/* =====================================================
          GENEL BİLGİLER
      ===================================================== */}

      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          Genel Bilgiler
        </h3>

        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <p className="text-xs text-slate-400">
              Durum
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.status,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Tarih
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.date,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Saat
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.time,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Müşteri
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.customerName,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Operasyon Türü
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.operationType,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Operasyon Adı
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.operationName,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Referans
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.reference,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Yolcu Sayısı
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {operation.passengerCount}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Ana Yolcu
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.mainPassenger,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              OP Kodu
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.operationCode,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              OP Grubu
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.operationGroup,
              )}
            </p>
          </div>

        </div>
      </section>

      {/* =====================================================
          GÜZERGÂH
      ===================================================== */}

      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          Güzergâh
        </h3>

        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-3">

          <div>
            <p className="text-xs text-slate-400">
              Başlangıç Yeri
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.startLocation,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Durak
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.stop,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Bitiş Yeri
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.endLocation,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Bitiş Tarihi
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.endDate,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Bitiş Saati
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.endTime,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Kaynak
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {operation.mode ===
              'vehicle'
                ? 'Araç'
                : 'Taşeron'}
            </p>
          </div>

        </div>
      </section>

      {/* =====================================================
          ARAÇ & SÜRÜCÜ
      ===================================================== */}

      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          Araç & Sürücü
        </h3>

        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <p className="text-xs text-slate-400">
              Araç Plaka
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.vehiclePlate,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Araç ID
            </p>

            <p className="mt-1 break-all text-xs font-medium text-slate-600">
              {displayValue(
                operation.vehicleId,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Sürücü
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.driverName,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Sürücü ID
            </p>

            <p className="mt-1 break-all text-xs font-medium text-slate-600">
              {displayValue(
                operation.driverId,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Taşeron
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.subcontractor,
              )}
            </p>
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <p className="text-xs text-slate-400">
              Sürücü Notu
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.driverNote,
              )}
            </p>
          </div>

        </div>
      </section>

      {/* =====================================================
          UÇUŞ
      ===================================================== */}

      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          Uçuş Bilgileri
        </h3>

        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <p className="text-xs text-slate-400">
              Uçuş Kodu
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.flightCode,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Yön
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {formatDirection(
                operation.flightDirection,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Uçuş Saati
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.flightTime,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Terminal
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.flightTerminal,
              )}
            </p>
          </div>

        </div>
      </section>

      {/* =====================================================
          PERSONEL & BULUŞMA
      ===================================================== */}

      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          Personel & Buluşma
        </h3>

        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-3">

          <div>
            <p className="text-xs text-slate-400">
              Rehber
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.guideName,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Rehber Telefon
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.guidePhone,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Karşılama Personeli
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.greetingStaff,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Buluşma Noktası
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.meetingPoint,
              )}
            </p>
          </div>

        </div>
      </section>

      {/* =====================================================
          FİNANS
      ===================================================== */}

      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          Finans
        </h3>

        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <p className="text-xs text-slate-400">
              Fiyat
            </p>

            <p className="mt-1 text-lg font-bold text-slate-900">
              {formatPrice(
                operation.price,
                operation.priceCurrency,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Ödeme Tipi
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.paymentType,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Taşeron Fiyatı
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {formatPrice(
                operation.subcontractorPrice,
                operation.subcontractorCurrency ??
                  'TRY',
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Komisyon
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {formatPrice(
                operation.commissionPrice,
                operation.commissionCurrency ??
                  'TRY',
              )}
            </p>
          </div>

        </div>
      </section>

      {/* =====================================================
          EK BİLGİLER
      ===================================================== */}

      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          Ek Bilgiler
        </h3>

        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">

          <div>
            <p className="text-xs text-slate-400">
              Açıklama
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.description,
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Ek Hizmetler
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
              {displayValue(
                operation.extraServices,
              )}
            </p>
          </div>

        </div>
      </section>
    </div>
  )
}

export default function OperationDetailModal({
  operation,
  onClose,
}: Props) {
  const {
    data,
    isLoading,
    isError,
    error,
  } = useOperation(operation.id)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-xl">

        {/* ===================================================
            BAŞLIK
        =================================================== */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Operasyon Detayı
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {data?.operationName ??
                operation.operationName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Kapat
          </button>

        </div>

        {/* ===================================================
            LOADING
        =================================================== */}

        {isLoading && (
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <Loader2
                size={20}
                className="animate-spin"
              />

              Operasyon detayları yükleniyor...
            </div>
          </div>
        )}

        {/* ===================================================
            ERROR
        =================================================== */}

        {isError && (
          <div className="p-6">
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-medium text-red-700">
                Operasyon detayları alınamadı.
              </p>

              <p className="mt-1 text-xs text-red-600">
                {error instanceof Error
                  ? error.message
                  : 'Bilinmeyen bir hata oluştu.'}
              </p>
            </div>
          </div>
        )}

        {/* ===================================================
            DATA
        =================================================== */}

        {!isLoading &&
  !isError &&
  data && (
    <OperationContent
      operation={mapOperation(data)}
    />
  )}

      </div>
    </div>
  )
}