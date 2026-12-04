import {
  Edit,
  Eye,
  Trash2,
} from 'lucide-react'

import type { CurrentOperation } from '../types'

interface Props {
  data: CurrentOperation[]
  onView: (operation: CurrentOperation) => void
  onEdit: (operation: CurrentOperation) => void
  onDelete: (operation: CurrentOperation) => void
}

export default function OperationsTable({
  data,
  onView,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                DURUM
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                TARİH
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                SAAT
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                MÜŞTERİ
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                OPERASYON
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                TÜR
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                YOLCU
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                ARAÇ
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                SÜRÜCÜ
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                FİYAT
              </th>

              <th className="w-32 px-2 py-3 text-center text-xs font-semibold text-slate-500">
                #
              </th>
            </tr>
          </thead>

          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className="px-4 py-10 text-center text-sm text-slate-400"
                >
                  Gösterilecek operasyon bulunamadı.
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                >
                  {/* DURUM */}
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        item.status === 'İptal'
                          ? 'bg-red-50 text-red-700'
                          : item.status === 'No Show'
                            ? 'bg-rose-50 text-rose-700'
                            : item.status === 'Tamamlandı'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.status === 'Devam Ediyor'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  {/* TARİH */}
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {item.date}
                  </td>

                  {/* SAAT */}
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {item.time}
                  </td>

                  {/* MÜŞTERİ */}
                  <td className="px-4 py-4 text-sm font-medium text-slate-900">
                    {item.customerName}
                  </td>

                  {/* OPERASYON */}
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {item.operationName}
                  </td>

                  {/* TÜR */}
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {item.operationType}
                  </td>

                  {/* YOLCU */}
                  <td className="px-4 py-4 text-sm font-medium text-slate-700">
                    {item.passengerCount}
                  </td>

                  {/* ARAÇ */}
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {item.vehiclePlate || '-'}
                  </td>

                  {/* SÜRÜCÜ */}
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {item.driverName || '-'}
                  </td>

                  {/* FİYAT */}
                  <td className="px-4 py-4 text-sm font-medium text-slate-900">
                    {item.price === null ||
                    item.price === undefined
                      ? '-'
                      : `${Number(
                          item.price,
                        ).toLocaleString(
                          'tr-TR',
                        )} ${
                          item.priceCurrency ||
                          'TRY'
                        }`}
                  </td>

                  {/* AKSİYONLAR */}
                  <td className="px-2 py-4">
                    <div className="flex items-center justify-center gap-1">
                      {/* DETAY */}
                      <button
                        type="button"
                        onClick={() =>
                          onView(item)
                        }
                        title="Operasyon detayını görüntüle"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Eye size={17} />
                      </button>

                      {/* DÜZENLE */}
                      <button
                        type="button"
                        onClick={() =>
                          onEdit(item)
                        }
                        title="Operasyonu düzenle"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Edit size={17} />
                      </button>

                      {/* SİL */}
                      <button
                        type="button"
                        onClick={() =>
                          onDelete(item)
                        }
                        title="Operasyonu sil"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}