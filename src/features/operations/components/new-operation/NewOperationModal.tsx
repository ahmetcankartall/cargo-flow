import { useEffect, useState } from 'react'
import {
  FormProvider,
  useForm,
} from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import TransferInformation from './TransferInformation'
import OperationRoute from './OperationRoute'
import OperationVehicle from './OperationVehicle'
import OperationPricing from './OperationPricing'
import OperationPassengers from './OperationPassengers'
import OperationExtraServices from './OperationExtraServices'
import OperationNotes from './OperationNotes'
import OperationFlight from './OperationFlight'
import OperationGuide from './OperationGuide'
import OperationCommission from './OperationCommission'

import {
  newOperationSchema,
  type NewOperationFormData,
} from './newOperationSchema'

interface Props {
  onClose: () => void
  onSave: (
    data: NewOperationFormData,
  ) => void | Promise<void>
  mode?: 'create' | 'edit'
  initialData?: NewOperationFormData
}

const defaultValues: NewOperationFormData = {
  // =====================================================
  // OPERASYON
  // =====================================================

  customer: '',
  operationType: '',
  operationName: '',
  reference: '',
  operationCode: '',
  operationGroup: '',

  // =====================================================
  // ROTA / TARİH
  // =====================================================

  startDate: '',
  startTime: '',
  startLocation: '',
  stop: '',
  endLocation: '',
  endDate: '',
  endTime: '',

  // =====================================================
  // YOLCULAR
  // =====================================================

  passengers: [],

  // =====================================================
  // ARAÇ / TAŞERON
  // =====================================================

  mode: 'vehicle',

  vehicleType: '',
  vehicleId: '',
  vehiclePlate: '',

  // =====================================================
  // SÜRÜCÜ
  // =====================================================

  driverId: '',
  driverName: '',
  driverPayment: '',
  driverPhone: '',

  // =====================================================
  // TAŞERON
  // =====================================================

  subcontractorId: '',
  subcontractorPrice: '',
  currency: 'TRY',

  // =====================================================
  // FİYAT
  // =====================================================

  price: '',
  priceCurrency: 'TRY',
  paymentType: 'Cari',

  // =====================================================
  // EK HİZMETLER
  // =====================================================

  extraServices: [],

  // =====================================================
  // NOTLAR
  // =====================================================

  description: '',
  driverNote: '',
  meetingPoint: '',

  // =====================================================
  // UÇUŞ
  // =====================================================

  flightTime: '',
  flightCode: '',
  flightDirection: '',
  flightTerminal: '',

  // =====================================================
  // REHBER / KARŞILAMA
  // =====================================================

  greetingStaff: '',
  guideName: '',
  guidePhone: '',

  // =====================================================
  // KOMİSYON
  // =====================================================

  commissionAccount: '',
  commissionPrice: '',
  commissionCurrency: 'TRY',
}

export default function NewOperationModal({
  onClose,
  onSave,
  mode = 'create',
  initialData,
}: Props) {
  const [saveError, setSaveError] = useState<string | null>(null)
  const methods = useForm<NewOperationFormData>({
    resolver: zodResolver(
      newOperationSchema,
    ),
    defaultValues,
  })

  const {
    handleSubmit,
    reset,
    formState: {
      errors,
      isSubmitting,
    },
  } = methods

  // =====================================================
  // EDIT / CREATE VERİSİNİ FORMA YÜKLE
  // =====================================================

  useEffect(() => {
    if (
      mode === 'edit' &&
      initialData
    ) {
      reset(initialData)
      return
    }

    if (mode === 'create') {
      reset(defaultValues)
    }
  }, [
    mode,
    initialData,
    reset,
  ])

  // =====================================================
  // SUBMIT
  // =====================================================

  const onSubmit = async (
    data: NewOperationFormData,
  ) => {
    setSaveError(null)

    try {
      await onSave(data)
      onClose()
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : 'Operasyon kaydedilemedi. Lütfen tekrar deneyin.',
      )
    }
  }

  const isEditMode =
    mode === 'edit'

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      >
        <div
          aria-labelledby="operation-modal-title"
          aria-modal="true"
          className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-xl"
          role="dialog"
        >

          {/* =====================================================
              BAŞLIK
          ===================================================== */}

          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900" id="operation-modal-title">
                {isEditMode
                  ? 'Operasyonu Düzenle'
                  : 'Yeni Operasyon'}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {isEditMode
                  ? 'Operasyon bilgilerini güncelle'
                  : 'Yeni operasyon oluştur'}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg px-3 py-2 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Kapat
            </button>
          </div>

          {/* =====================================================
              FORM İÇERİKLERİ
          ===================================================== */}

          <div className="space-y-6 p-6">

            <TransferInformation />

            <OperationRoute />

            <OperationPassengers />

            <OperationVehicle />

            <OperationPricing />

            <OperationExtraServices />

            <OperationNotes />

            <OperationFlight />

            <OperationGuide />

            <OperationCommission />

            {/* =================================================
                VALIDATION
            ================================================= */}

            {Object.keys(errors).length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-medium text-red-700">
                  Lütfen zorunlu alanları kontrol edin.
                </p>
              </div>
            )}

            {saveError && (
              <div
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                role="alert"
              >
                {saveError}
              </div>
            )}

            {/* =================================================
                ALT BUTONLAR
            ================================================= */}

            <div className="flex justify-end gap-3 border-t border-slate-200 pt-6">

              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Vazgeç
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting && (
                  <span className="animate-spin">
                    ⏳
                  </span>
                )}

                {isEditMode
                  ? 'Değişiklikleri Kaydet'
                  : 'Operasyonu Kaydet'}
              </button>

            </div>
          </div>
        </div>
      </form>
    </FormProvider>
  )
}