import { useState } from 'react'
import { Edit, Plus, Search, Trash2, X } from 'lucide-react'
import { useLocations } from '../features/locations/api/locationQueries'

type Location = {
  id: string
  code: string
  name: string
  city: string
  district: string
  latitude: string
  longitude: string
}
type LocationFormData = Omit<Location, 'id'>

interface LocationFormModalProps {
  initialData: Location | null
  onClose: () => void
  onSave: (data: LocationFormData) => void
}

const EMPTY_FORM: LocationFormData = {
  code: '',
  name: '',
  city: '',
  district: '',
  latitude: '',
  longitude: '',
}

const FORM_FIELDS: { name: keyof LocationFormData; label: string }[] = [
  { name: 'code', label: 'Kısa Kod' },
  { name: 'name', label: 'Yer Adı' },
  { name: 'city', label: 'İl' },
  { name: 'district', label: 'İlçe' },
  { name: 'latitude', label: 'Enlem' },
  { name: 'longitude', label: 'Boylam' },
]

function LocationFormModal({
  initialData,
  onClose,
  onSave,
}: LocationFormModalProps) {
  const [formData, setFormData] = useState<LocationFormData>(() =>
    initialData
      ? {
          code: initialData.code,
          name: initialData.name,
          city: initialData.city,
          district: initialData.district,
          latitude: initialData.latitude,
          longitude: initialData.longitude,
        }
      : EMPTY_FORM,
  )

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({ ...formData, code: formData.code.toUpperCase() })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        aria-labelledby="location-modal-title"
        aria-modal="true"
        className="w-full max-w-2xl rounded-xl bg-white shadow-xl"
        role="dialog"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            className="text-lg font-semibold text-slate-900"
            id="location-modal-title"
          >
            {initialData ? 'Yeri Düzenle' : 'Yeni Yer Ekle'}
          </h2>
          <button
            aria-label="Modalı kapat"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            onClick={onClose}
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
            {FORM_FIELDS.map(({ name, label }) => (
              <label
                className="space-y-1.5 text-sm font-medium text-slate-700"
                key={name}
              >
                <span>{label}</span>
                <input
                  autoComplete="off"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  name={name}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      [name]: event.target.value,
                    }))
                  }
                  value={formData[name]}
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
            <button
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              onClick={onClose}
              type="button"
            >
              İptal
            </button>
            <button
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
              type="submit"
            >
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function LocationsPage() {
  const {
    data: apiLocations = [],
    isLoading,
    isError,
    error,
  } = useLocations()
  const [localLocations, setLocalLocations] = useState<Location[] | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLocation, setEditingLocation] = useState<Location | null>(null)
  const serverLocations = apiLocations.map((location) => ({
    id: location.id,
    code: location.code,
    name: location.name,
    city: location.city ?? '',
    district: location.district ?? '',
    latitude: location.latitude?.toString() ?? '',
    longitude: location.longitude?.toString() ?? '',
  }))
  const locations = localLocations ?? serverLocations

  const normalizedSearch = searchTerm.trim().toLocaleLowerCase('tr-TR')
  const filteredLocations = locations.filter((location) =>
    [location.code, location.name, location.city, location.district].some(
      (value) => value.toLocaleLowerCase('tr-TR').includes(normalizedSearch),
    ),
  )

  const openCreateModal = () => {
    setEditingLocation(null)
    setIsModalOpen(true)
  }

  const openEditModal = (location: Location) => {
    setEditingLocation(location)
    setIsModalOpen(true)
  }

  const handleDelete = (id: Location['id']) => {
    if (!window.confirm('Bu kaydı silmek istediğinize emin misiniz?')) {
      return
    }

    setLocalLocations((current) =>
      (current ?? serverLocations).filter((location) => location.id !== id),
    )
  }

  const handleSave = (data: LocationFormData) => {
    if (editingLocation) {
      setLocalLocations((current) =>
        (current ?? serverLocations).map((location) =>
          location.id === editingLocation.id
            ? { ...data, id: editingLocation.id }
            : location,
        ),
      )
    } else {
      setLocalLocations((current) => [
        ...(current ?? serverLocations),
        { ...data, id: crypto.randomUUID() },
      ])
    }

    setIsModalOpen(false)
    setEditingLocation(null)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingLocation(null)
  }

  return (
    <div className="min-h-full bg-slate-50 p-6">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-5">
          <h1 className="mb-4 text-xl font-semibold text-slate-900">Yerler</h1>
          {isError && (
            <p className="mb-4 text-sm text-red-700" role="alert">
              Yerler alınamadı: {error instanceof Error ? error.message : 'Bilinmeyen hata'}
            </p>
          )}

          <div className="flex items-center gap-3">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                aria-label="Yerlerde ara"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Kısa kod, yer adı, il veya ilçe ara..."
                type="search"
                value={searchTerm}
              />
            </div>
            <button
              aria-label="Yeni yer ekle"
              className="shrink-0 rounded-full bg-black p-3 text-white transition-colors hover:bg-slate-800"
              onClick={openCreateModal}
              title="Yeni yer ekle"
              type="button"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Kısa Kod
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Yer Adı
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                  İl
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                  İlçe
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Enlem
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Boylam
                </th>
                <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-700">
                  İşlemler
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredLocations.map((location) => (
                <tr
                  className="transition-colors hover:bg-slate-50/70"
                  key={location.id}
                >
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-500">
                    {location.code}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                    {location.name}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                    {location.city}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                    {location.district}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 font-mono text-sm text-slate-500">
                    {location.latitude}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 font-mono text-sm text-slate-500">
                    {location.longitude}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        aria-label={`${location.name} kaydını düzenle`}
                        className="rounded p-1 text-slate-600 transition-all hover:bg-blue-50 hover:text-blue-600"
                        onClick={() => openEditModal(location)}
                        title="Düzenle"
                        type="button"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        aria-label={`${location.name} kaydını sil`}
                        className="rounded p-1 text-red-500 transition-all hover:bg-red-50 hover:text-red-700"
                        onClick={() => handleDelete(location.id)}
                        title="Sil"
                        type="button"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredLocations.length === 0 && (
                <tr>
                  <td
                    className="px-6 py-10 text-center text-sm text-slate-500"
                    colSpan={7}
                  >
                    {isError
                      ? 'Yerler alınamadı.'
                      : searchTerm
                      ? 'Aramanızla eşleşen yer bulunamadı.'
                      : isLoading
                        ? 'Yerler yükleniyor...'
                        : 'Henüz kayıtlı yer bulunmuyor.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <LocationFormModal
          initialData={editingLocation}
          onClose={handleCloseModal}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
