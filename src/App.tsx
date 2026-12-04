import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import DashboardLayout from './layouts/DashboardLayout'

const LoginPage = lazy(() => import('./pages/LoginPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const TransportRequestsPage = lazy(
  () => import('./pages/TransportRequestsPage'),
)
const TransportRequestDetailPage = lazy(
  () => import('./pages/TransportRequestDetailPage'),
)
const ShipmentsPage = lazy(() => import('./pages/ShipmentsPage'))
const VehiclesPage = lazy(() => import('./pages/VehiclesPage'))
const DriversPage = lazy(() => import('./pages/DriversPage'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))
const PriceListsPage = lazy(() => import('./pages/PriceListsPage'))
const LocationsPage = lazy(() => import('./pages/LocationsPage'))
const CurrentAccountStatus = lazy(
  () => import('./pages/CurrentAccountStatus'),
)
const OperationsSummaryPage = lazy(
  () => import('./pages/OperationsSummaryPage'),
)
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const OperationsCurrentPage = lazy(
  () => import('./pages/OperationsCurrentPage'),
)
const OperationsPage = lazy(() => import('./pages/OperationsPage'))

function PageLoadingFallback() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-slate-50"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-700 shadow-sm">
        <span
          aria-hidden="true"
          className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-slate-800"
        />
        Yükleniyor...
      </div>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route
            path="/operations/summary"
            element={<OperationsSummaryPage />}
          />
<Route
  path="/operations/current"
  element={<OperationsCurrentPage />}
/>
<Route path="/operations" element={<OperationsPage />} />
          <Route
            path="/transport-requests"
            element={<TransportRequestsPage />}
          />
          <Route path="/current-accounts" element={<CurrentAccountStatus />} />
          <Route
            path="/transport-requests/:id"
            element={<TransportRequestDetailPage />}
          />

          <Route path="/shipments" element={<ShipmentsPage />} />
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/drivers" element={<DriversPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/price-lists" element={<PriceListsPage />} />
          <Route path="/locations" element={<LocationsPage />} />

          {/* Cari İşlemler alt route'ları */}
          <Route path="/current-accounts/proforma" element={<CurrentAccountStatus />} />
          <Route path="/current-accounts/sales" element={<CurrentAccountStatus />} />
          <Route path="/current-accounts/expenses" element={<CurrentAccountStatus />} />
          <Route path="/current-accounts/collections" element={<CurrentAccountStatus />} />

          {/* Hesaplar alt route'ları */}
          <Route path="/accounts/customers" element={<VehiclesPage />} />
          <Route path="/accounts/subcontractors" element={<VehiclesPage />} />
          <Route path="/accounts/suppliers" element={<VehiclesPage />} />
          <Route path="/accounts/cash-registers" element={<VehiclesPage />} />
          <Route path="/accounts/banks" element={<VehiclesPage />} />
          <Route path="/accounts/employees" element={<VehiclesPage />} />

          {/* Araçlar alt route'ları */}
          <Route path="/vehicles/reminders" element={<VehiclesPage />} />
          <Route path="/vehicles/deductions" element={<VehiclesPage />} />
          <Route path="/vehicles/rental-contracts" element={<VehiclesPage />} />

          {/* Sürücüler alt route'ları */}
          <Route path="/drivers/vehicle-assignments" element={<DriversPage />} />
          <Route path="/drivers/history" element={<DriversPage />} />

          {/* Ayarlar route'ları */}
          <Route path="/account" element={<DashboardPage />} />
          <Route path="/users" element={<DashboardPage />} />
          <Route path="/sms-settings" element={<DashboardPage />} />
          <Route path="/integrations" element={<DashboardPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App