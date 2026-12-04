import { useMemo, useState, type FormEvent } from 'react'
import {
  ChevronDown,
  Edit,
  ListFilter,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'

import {
  mockPriceLists,
  type PriceList,
  type PriceListStatus,
  type PriceListType,
} from '../features/priceLists/mockData'

type PriceListFormData = {
  status: PriceListStatus
  listType: PriceListType | ''
  listName: string
  companyList: string
  startDate: string
  endDate: string
  price: string
  description: string
}

type PriceListFormErrors = Partial<
  Record<
    'listName' | 'listType' | 'companyList' | 'startDate' | 'endDate' | 'price',
    string
  >
>

type PriceListData = Omit<PriceList, 'id'>
type TypeFilter = PriceListType | 'Tümü'

const PRICE_LIST_TYPES: PriceListType[] = [
  'Genel',
  'Tedarikçi',
  'Müşteri',
  'İç Kullanım',
]

const PRICE_LIST_STATUSES: PriceListStatus[] = ['Aktif', 'Pasif']
const TYPE_FILTERS: TypeFilter[] = ['Tümü', ...PRICE_LIST_TYPES]

const EMPTY_FORM: PriceListFormData = {
  status: 'Aktif',
  listType: '',
  listName: '',
  companyList: '',
  startDate: '',
  endDate: '',
  price: '',
  description: '',
}

const TABLE_HEADERS = [
  'DURUM',
  'LİSTE TÜRÜ',
  'LİSTE ADI',
  'FİYATLAR',
  'BAŞ. TARİHİ',
  'BİT. TARİHİ',
  'FİRMA LİSTESİ',
  'AÇIKLAMA',
  'İŞLEMLER',
]

interface PriceListModalProps {
  initialData: PriceList | null
  onClose: () => void
  onSave: (data: PriceListData) => void
}

function PriceListModal({
  initialData,
  onClose,
  onSave,
}: PriceListModalProps) {
  const [formData, setFormData] = useState<PriceListFormData>(() =>
    initialData
      ? {
          status: initialData.status,
          listType: initialData.listType,
          listName: initialData.listName,
          companyList: initialData.companyList ?? '',
          startDate: initialData.startDate,
          endDate: initialData.endDate,
          price: initialData.prices.join(','),
          description: initialData.description ?? '',
        }
      : EMPTY_FORM,
  )
  const [errors, setErrors] = useState<PriceListFormErrors>({})

  const updateField = <K extends keyof PriceListFormData>(
    field: K,
    value: PriceListFormData[K],
  ) => {
    const updatedForm = { ...formData, [field]: value }
    setFormData(updatedForm)
    setErrors((current) => {
      const nextErrors = { ...current }
      delete nextErrors[field as keyof PriceListFormErrors]

      if (field === 'startDate' || field === 'endDate') {
        if (
          updatedForm.startDate &&
          updatedForm.endDate &&
          updatedForm.endDate < updatedForm.startDate
        ) {
          nextErrors.endDate = 'Bitiş tarihi başlangıçtan önce olamaz.'
        } else {
          delete nextErrors.endDate
        }
      }

      return nextErrors
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: PriceListFormErrors = {}
    if (!formData.listName.trim()) {
      nextErrors.listName = 'Bu alan zorunludur.'
    }
    if (!formData.listType) {
      nextErrors.listType = 'Bu alan zorunludur.'
    }
    if (!formData.companyList.trim()) {
      nextErrors.companyList = 'Bu alan zorunludur.'
    }
    if (!formData.startDate) {
      nextErrors.startDate = 'Bu alan zorunludur.'
    }

    const validPriceFormat = /^\d+(,\d+)*$/.test(formData.price.trim())
    if (!formData.price.trim()) {
      nextErrors.price = 'En az bir fiyat girilmesi zorunludur.'
    } else if (!validPriceFormat) {
      nextErrors.price = 'Sayıları virgülle ayırarak girin.'
    }

    if (
      formData.startDate &&
      formData.endDate &&
      formData.endDate < formData.startDate
    ) {
      nextErrors.endDate = 'Bitiş tarihi başlangıçtan önce olamaz.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    const listType = PRICE_LIST_TYPES.find(
      (type) => type === formData.listType,
    )
    if (!listType) {
      setErrors({ listType: 'Bu alan zorunludur.' })
      return
    }

    const prices = formData.price.split(',').map(Number)
    onSave({
      status: formData.status,
      listType,
      listName: formData.listName.trim(),
      companyList: formData.companyList.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      prices,
      description: formData.description.trim(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <section
        aria-labelledby="price-list-modal-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#333a56] bg-[#252a41] shadow-2xl"
        role="dialog"
      >
        <div className="flex items-center justify-between border-b border-[#333a56] px-6 py-4">
          <div>
            <h2
              className="text-lg font-semibold text-white"
              id="price-list-modal-title"
            >
              {initialData ? 'Fiyat Listesini Düzenle' : 'Yeni Fiyat Listesi'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Fiyat listesi bilgilerini girin.
            </p>
          </div>
          <button
            aria-label="Modalı kapat"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-[#1e2235] hover:text-white"
            onClick={onClose}
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit}>
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm text-slate-300">
              <span>Liste Adı</span>
              <input
                autoComplete="off"
                aria-describedby={errors.listName ? 'list-name-error' : undefined}
                aria-invalid={Boolean(errors.listName)}
                className={`h-10 w-full rounded-lg border bg-[#1e2235] px-3 text-white outline-none transition placeholder:text-slate-500 ${
                  errors.listName
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-[#333a56] focus:border-slate-500'
                }`}
                name="listName"
                onChange={(event) => updateField('listName', event.target.value)}
                value={formData.listName}
              />
              {errors.listName && (
                <span className="block text-xs text-red-400" id="list-name-error">
                  {errors.listName}
                </span>
              )}
            </label>

            <label className="space-y-1.5 text-sm text-slate-300">
              <span>Liste Türü</span>
              <select
                aria-describedby={errors.listType ? 'list-type-error' : undefined}
                aria-invalid={Boolean(errors.listType)}
                className={`h-10 w-full rounded-lg border bg-[#1e2235] px-3 text-white outline-none ${
                  errors.listType
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-[#333a56] focus:border-slate-500'
                }`}
                name="listType"
                onChange={(event) => {
                  const listType = PRICE_LIST_TYPES.find(
                    (type) => type === event.target.value,
                  )
                  updateField('listType', listType ?? '')
                }}
                value={formData.listType}
              >
                <option value="">Liste türü seçin</option>
                {PRICE_LIST_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.listType && (
                <span className="block text-xs text-red-400" id="list-type-error">
                  {errors.listType}
                </span>
              )}
            </label>

            <label className="space-y-1.5 text-sm text-slate-300">
              <span>Firma</span>
              <input
                aria-describedby={errors.companyList ? 'company-error' : undefined}
                aria-invalid={Boolean(errors.companyList)}
                autoComplete="organization"
                className={`h-10 w-full rounded-lg border bg-[#1e2235] px-3 text-white outline-none transition placeholder:text-slate-500 ${
                  errors.companyList
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-[#333a56] focus:border-slate-500'
                }`}
                name="companyList"
                onChange={(event) =>
                  updateField('companyList', event.target.value)
                }
                value={formData.companyList}
              />
              {errors.companyList && (
                <span className="block text-xs text-red-400" id="company-error">
                  {errors.companyList}
                </span>
              )}
            </label>

            <label className="space-y-1.5 text-sm text-slate-300">
              <span>Fiyatlar (₺)</span>
              <input
                aria-label="Fiyatlar"
                aria-describedby={errors.price ? 'prices-error' : undefined}
                aria-invalid={Boolean(errors.price)}
                className={`h-10 w-full rounded-lg border bg-[#1e2235] px-3 text-white outline-none transition placeholder:text-slate-500 ${
                  errors.price
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-[#333a56] focus:border-slate-500'
                }`}
                name="price"
                onChange={(event) =>
                  updateField(
                    'price',
                    event.target.value.replace(/[^0-9,]/g, ''),
                  )
                }
                placeholder="Örn. 1250, 1750, 2400"
                type="text"
                value={formData.price}
              />
              {errors.price && (
                <span className="block text-xs text-red-400" id="prices-error">
                  {errors.price}
                </span>
              )}
            </label>

            <label className="space-y-1.5 text-sm text-slate-300">
              <span>Başlangıç Tarihi</span>
              <input
                aria-describedby={errors.startDate ? 'start-date-error' : undefined}
                aria-invalid={Boolean(errors.startDate)}
                className={`h-10 w-full rounded-lg border bg-[#1e2235] px-3 text-white outline-none ${
                  errors.startDate
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-[#333a56] focus:border-slate-500'
                }`}
                name="startDate"
                onChange={(event) =>
                  updateField('startDate', event.target.value)
                }
                type="date"
                value={formData.startDate}
              />
              {errors.startDate && (
                <span className="block text-xs text-red-400" id="start-date-error">
                  {errors.startDate}
                </span>
              )}
            </label>

            <label className="space-y-1.5 text-sm text-slate-300">
              <span>Bitiş Tarihi</span>
              <input
                aria-describedby={errors.endDate ? 'end-date-error' : undefined}
                aria-invalid={Boolean(errors.endDate)}
                className={`h-10 w-full rounded-lg border bg-[#1e2235] px-3 text-white outline-none ${
                  errors.endDate
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-[#333a56] focus:border-slate-500'
                }`}
                name="endDate"
                onChange={(event) =>
                  updateField('endDate', event.target.value)
                }
                type="date"
                value={formData.endDate}
              />
              {errors.endDate && (
                <span className="block text-xs text-red-400" id="end-date-error">
                  {errors.endDate}
                </span>
              )}
            </label>

            <label className="space-y-1.5 text-sm text-slate-300">
              <span>Durum</span>
              <select
                className="h-10 w-full rounded-lg border border-[#333a56] bg-[#1e2235] px-3 text-white outline-none focus:border-slate-500"
                name="status"
                onChange={(event) => {
                  const status = PRICE_LIST_STATUSES.find(
                    (option) => option === event.target.value,
                  )
                  if (status) {
                    updateField('status', status)
                  }
                }}
                value={formData.status}
              >
                <option value="Aktif">Aktif</option>
                <option value="Pasif">Pasif</option>
              </select>
            </label>

            <label className="space-y-1.5 text-sm text-slate-300 sm:col-span-2">
              <span>Açıklama</span>
              <textarea
                className="min-h-24 w-full resize-y rounded-lg border border-[#333a56] bg-[#1e2235] px-3 py-2 text-white outline-none transition placeholder:text-slate-500 focus:border-slate-500"
                name="description"
                onChange={(event) =>
                  updateField('description', event.target.value)
                }
                rows={3}
                value={formData.description}
              />
            </label>

          </div>

          <div className="flex justify-end gap-3 border-t border-[#333a56] px-6 py-4">
            <button
              className="rounded-lg border border-[#333a56] bg-[#1e2235] px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-[#2d3450] hover:text-white"
              onClick={onClose}
              type="button"
            >
              İptal
            </button>
            <button
              className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
              type="submit"
            >
              Kaydet
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
  }).format(price)
}

export default function PriceListsPage() {
  const [priceLists, setPriceLists] = useState<PriceList[]>(() =>
    mockPriceLists.map((item) => ({ ...item, prices: [...item.prices] })),
  )
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('Tümü')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingPriceList, setEditingPriceList] = useState<PriceList | null>(
    null,
  )

  const filteredPriceLists = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('tr-TR')

    return priceLists.filter((item) => {
      const matchesSearch = [
        item.listName,
        item.listType,
        item.companyList ?? '',
        item.description ?? '',
        item.status,
      ].some((value) =>
        value.toLocaleLowerCase('tr-TR').includes(normalizedSearch),
      )
      const matchesType =
        typeFilter === 'Tümü' || item.listType === typeFilter

      return matchesSearch && matchesType
    })
  }, [priceLists, search, typeFilter])

  const openCreateModal = () => {
    setEditingPriceList(null)
    setIsModalOpen(true)
  }

  const openEditModal = (priceList: PriceList) => {
    setEditingPriceList(priceList)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingPriceList(null)
  }

  const savePriceList = (data: PriceListData) => {
    if (editingPriceList) {
      setPriceLists((current) =>
        current.map((item) =>
          item.id === editingPriceList.id
            ? { ...data, id: editingPriceList.id }
            : item,
        ),
      )
    } else {
      setPriceLists((current) => [
        ...current,
        { ...data, id: crypto.randomUUID() },
      ])
    }

    closeModal()
  }

  const deletePriceList = (id: string, listName: string) => {
    if (!window.confirm(`"${listName}" fiyat listesini silmek istiyor musunuz?`)) {
      return
    }

    setPriceLists((current) => current.filter((item) => item.id !== id))
  }

  return (
    <div className="min-h-screen bg-[#1e2235] p-4 text-slate-200 sm:p-6">
      <section className="mx-auto max-w-7xl rounded-xl border border-[#333a56] bg-[#252a41] p-4 shadow-xl sm:p-6">
        <header className="border-b border-[#333a56] pb-5">
          <h1 className="text-2xl font-bold text-white">Fiyat Listeleri</h1>
        </header>
        <div className="my-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative block w-full sm:w-72">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={17}
              />
              <input
                aria-label="Fiyat listelerinde ara"
                className="h-10 w-full rounded-lg border border-[#333a56] bg-[#1e2235] pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-slate-500"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Ara"
                type="search"
                value={search}
              />
            </label>

            <div className="relative">
              <button
                aria-expanded={isFilterOpen}
                aria-haspopup="menu"
                className="flex h-10 items-center gap-2 rounded-lg border border-[#333a56] bg-[#1e2235] px-4 text-sm font-medium text-slate-200 transition hover:bg-[#2d3450]"
                onClick={() => setIsFilterOpen((open) => !open)}
                type="button"
              >
                <ListFilter size={16} />
                Operasyon Türü
                <ChevronDown
                  className={`transition-transform ${isFilterOpen ? 'rotate-180' : ''}`}
                  size={15}
                />
              </button>

              {isFilterOpen && (
                <div
                  className="absolute left-0 z-20 mt-2 min-w-48 rounded-lg border border-[#333a56] bg-[#252a41] p-1 shadow-xl"
                  role="menu"
                >
                  {TYPE_FILTERS.map((type) => (
                    <button
                      aria-checked={typeFilter === type}
                      className={`block w-full rounded-md px-3 py-2 text-left text-sm transition ${
                        typeFilter === type
                          ? 'bg-[#333a56] text-white'
                          : 'text-slate-300 hover:bg-[#1e2235] hover:text-white'
                      }`}
                      key={type}
                      onClick={() => {
                        setTypeFilter(type)
                        setIsFilterOpen(false)
                      }}
                      role="menuitemradio"
                      type="button"
                    >
                      {type}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-black px-4 text-sm font-medium text-white transition hover:bg-slate-800"
            onClick={openCreateModal}
            type="button"
          >
            <Plus size={17} />
            Yeni Fiyat Listesi Ekle
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#333a56] text-xs font-semibold uppercase tracking-wider text-slate-400">
                {TABLE_HEADERS.map((header) => (
                  <th className="px-4 py-3" key={header}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#333a56]">
              {filteredPriceLists.length === 0 ? (
                <tr>
                  <td
                    className="px-4 py-12 text-center text-sm text-slate-400"
                    colSpan={TABLE_HEADERS.length}
                  >
                    {priceLists.length === 0
                      ? 'Henüz fiyat listesi eklenmedi.'
                      : 'Aramanızla eşleşen fiyat listesi bulunamadı.'}
                  </td>
                </tr>
              ) : (
                filteredPriceLists.map((item) => (
                  <tr
                    className="text-sm text-slate-300 transition-colors hover:bg-[#2b304b]"
                    key={item.id}
                  >
                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          item.status === 'Aktif'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-slate-500/20 text-slate-400'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">{item.listType}</td>
                    <td className="px-4 py-4 font-medium text-white">
                      {item.listName}
                    </td>
                    <td className="px-4 py-4">
                      {item.prices.length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {item.prices.map((price, index) => (
                            <span
                              className="whitespace-nowrap rounded-md bg-[#1e2235] px-2 py-1 text-xs text-slate-300"
                              key={`${item.id}-${index}`}
                            >
                              {formatPrice(price)}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      {item.startDate || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      {item.endDate || '—'}
                    </td>
                    <td className="px-4 py-4">{item.companyList || '—'}</td>
                    <td className="max-w-56 px-4 py-4 text-slate-400">
                      {item.description || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          aria-label={`${item.listName} fiyat listesini düzenle`}
                          className="rounded-md p-2 text-slate-400 transition hover:bg-slate-700/60 hover:text-white"
                          onClick={() => openEditModal(item)}
                          title="Düzenle"
                          type="button"
                        >
                          <Edit size={17} />
                        </button>
                        <button
                          aria-label={`${item.listName} fiyat listesini sil`}
                          className="rounded-md p-2 text-slate-400 transition hover:bg-red-500/15 hover:text-red-300"
                          onClick={() => deletePriceList(item.id, item.listName)}
                          title="Sil"
                          type="button"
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

        <footer className="mt-4 text-xs text-slate-500">
          {filteredPriceLists.length} / {priceLists.length} kayıt
        </footer>
      </section>

      {isModalOpen && (
        <PriceListModal
          initialData={editingPriceList}
          onClose={closeModal}
          onSave={savePriceList}
        />
      )}
    </div>
  )
}
