# CargoFlow - Proje Mimarisi ve Hedefler

## Genel BakÄ±ÅŸ

**CargoFlow**, bir **personel servis taÅŸÄ±macÄ±lÄ±ÄŸÄ± ve lojistik yÃ¶netim platformu**'dur. Åu anda sadece frontend tarafÄ± geliÅŸtiriliyor, backend durumu belirsiz (mock data veya gerÃ§ek API kullanÄ±lÄ±yor olabilir).

### âš ï¸ Ã–NEMLÄ°: Backend Durumu Belirsiz
- GerÃ§ek backend mevcut mu yoksa sadece mock data mÄ± kullanÄ±ldÄ±ÄŸÄ±nÄ± **doÄŸrulamadan "backend yok" veya "backend var" demeyin**
- Mevcut API Ã§aÄŸrÄ±larÄ± hem mock data hem de placeholder'lar iÃ§erebilir
- Backend entegrasyonu iÃ§in Java Spring Boot + PostgreSQL hedefleniyor

## Mevcut Sayfalar (Pages)

Åu anki projede aÅŸaÄŸÄ±daki sayfalar mevcut:

| Sayfa | AÃ§Ä±klama |
|-------|-----------|
| `LoginPage.tsx` | GiriÅŸ sayfasÄ± |
| `DashboardPage.tsx` | Ana dashboard |
| `ShipmentsPage.tsx` | Seviye takibi |
| `OperationsCurrentPage.tsx` | Mevcut iÅŸlemler |
| `OperationsSummaryPage.tsx` | Ä°ÅŸlem Ã¶zetleri |
| `OperationsPage.tsx` | TÃ¼m iÅŸlemler listesi |
| `TransportRequestsPage.tsx` | TaÅŸÄ±ma talepleri |
| `TransportRequestDetailPage.tsx` | TaÅŸÄ±ma detay |
| `VehiclesPage.tsx` | AraÃ§ yÃ¶netimi |
| `DriversPage.tsx` | ÅofÃ¶r yÃ¶netimi |
| `CurrentAccountStatus.tsx` | Hesap durumu |
| `ReportsPage.tsx` | Raporlar |
| `NotFoundPage.tsx` | 404 sayfasÄ± |

## UI Component YapÄ±sÄ±

### Layout BileÅŸenleri
- `DashboardLayout.tsx` - Ana dashboard layout'u

### Navbar Component
- `Navbar.tsx` - Ana navigasyon bar
- `NavbarAction.tsx` - Navbar aksiyon butonlarÄ±
- `NavbarMenuItem.tsx` - MenÃ¼ Ã¶ÄŸeleri
- `navbarConfig.ts` - Navbar konfigÃ¼rasyonu

### Sidebar Component
- `Sidebar.tsx` - Yan panel
- `SidebarMenuItem.tsx` - Sidebar menÃ¼ Ã¶ÄŸeleri
- `SidebarSubMenu.tsx` - Alt menÃ¼ler
- `sidebarConfig.ts` - Sidebar konfigÃ¼rasyonu

## Feature YapÄ±sÄ±

Proje **feature-based** mimari kullanÄ±yor:

### 1. Customers (MÃ¼ÅŸteriler)
- API queries (`customerQueries.ts`)
- State management (Zustand store ile client-side data)

### 2. Dashboard
- Åartname grafikleri:
  - `ShipmentChart.tsx`
  - `ShipmentStatusChart.tsx`
- React Query ile server state yÃ¶netimi (API verileri cache'lenmiÅŸ olabilir)

### 3. Operations (Ä°ÅŸlemler)
- **Types** (`types.ts`)
- **API** (`operationQueries.ts`) - TanStack Query hook'larÄ±
- **Components**:
  - `OperationsCurrentTable.tsx` - Mevcut iÅŸlemler tablosu
  - `OperationsSummaryOverview.tsx` - Genel bakÄ±ÅŸ
  - `OperationsSummaryTable.tsx` - DetaylÄ± Ã¶zet
  - `OperationsFilters*` (filter bileÅŸenleri)
  - `OperationsTable.tsx` - Ana tablo
- **New Operation** (Yeni iÅŸlem oluÅŸturma):
  - `NewOperationModal.tsx`
  - Sub-components:
    - `OperationGuide.tsx`
    - `OperationFlight.tsx`
    - `OperationPassengers.tsx`
    - `OperationVehicle.tsx`
    - `OperationRoute.tsx`
    - `OperationPricing.tsx`
    - `OperationExtraServices.tsx`
    - `OperationNotes.tsx`
    - `TransferInformation.tsx`
    - `OperationCommission.tsx`
- Zustand store ile form state yÃ¶netimi

### 4. Subcontractors (Alt Ä°haleciler)
- API queries (`subcontractorQueries.ts`)

### 5. TransportRequests (TaÅŸÄ±ma Talepleri)
- **Types** (`types.ts`)
- **Schemas** (`transportRequestSchema.ts`)
- **Components**:
  - `TransportRequestForm.tsx`
  - `TransportRequestList.tsx`
- **Store** (`useTransportRequestStore.ts`) - Zustand ile client state

## Mock Data ve API Pattern'lar

### Mock Data (Backend Yok veya Belirsizken)
```typescript
// features/transportRequests/mockData.ts - Ã–rnek veri seti
export const mockTransportRequests = [/* ... */];
```

### GerÃ§ek API (Backend HazÄ±r OlduÄŸunda)
```typescript
import { useQuery } from '@tanstack/react-query';

export const useGetTransportRequests = () => {
  return useQuery({
    queryKey: ['transportRequests'],
    queryFn: api.get('/transportRequests').then(res => res.data),
  });
};
```

**Ã–NEMLÄ°**: Mock data ile gerÃ§ek API'yi ayÄ±rt et ve karÄ±ÅŸtÄ±rmama!

## State Management Pattern'lar (React Query + Zustand)

### Server State = TanStack Query âœ…
- API response cache'i
- Refetch stratejileri (stale-time, background refetch)
- Mutation optimistik gÃ¼ncellemeleri
- **KullanÄ±m**: Dashboard verileri, liste sayfalarÄ±

### Client State = Zustand âœ…
- Form state'leri
- UI component state'leri
- LocalStorage persist
- **KullanÄ±m**: TransportRequest form state'i, modal aÃ§Ä±lÄ±ÅŸ durumlarÄ±

**âŒ KARMAÅIKLIÄI Ã–NLEYÄ°N**: Server state ve client state karÄ±ÅŸtÄ±rÄ±lmamalÄ±!

## Store & State Pattern'lar

Proje, **Zustand store** pattern'Ä±nÄ± kullanÄ±yor:
- Feature-based store dosyalarÄ± (Ã¶rn: `useTransportRequestStore.ts`)
- React Query ile birlikte server data + Zustand client mutations

## API Structure

- `src/lib/api.ts` - HTTP client ve API endpoint konfigÃ¼rasyonu
- Axios interceptors: Request/response handling, error handling
- Gelecekte backend hazÄ±r olduÄŸunda gerÃ§ek endpoint'ler kullanÄ±lacak

## KonfigÃ¼rasyon DosyalarÄ±

```
tsconfig.json              # Root TypeScript config
tsconfig.node.json         # Vite/node types iÃ§in
tsconfig.app.json          # App TypeScript config
vite.config.ts             # Vite configuration
eslint.config.js           # ESLint kurallarÄ±
package.json               # Paket listesi ve scripts
.env                       # Environment variables (gitignore'de)
.gitignore                 # Git ignore rules
```

## GeliÅŸtirme Hedefleri (To-Do)

### Backend HazÄ±rsa:
- â³ Mock data'larÄ± gerÃ§ek API'ye taÅŸÄ±ma
- TanStack Query ile server state entegrasyonu
- Axios interceptor'lara real auth headers ekleme

### Åimdilik (Backend Belirsiz):
- âœ… Mevcut frontend'i koruyarak geliÅŸtirme
- âš ï¸ Mock data kullanma ama gerÃ§ek API Ã§aÄŸrÄ±larÄ±na hazÄ±r ol
- ğŸ“ Progress tracking iÃ§in `progress.md` dosyasÄ±nÄ± gÃ¼ncelle
- ğŸ”§ UI/UX iyileÅŸtirmeleri (mock data ile bile)

## Important Migration Notes

1. âœ… **Backend VarlÄ±ÄŸÄ±nÄ± DoÄŸrulama**: "HenÃ¼z backend yok" demek yerine, mevcut kodun mock mu yoksa gerÃ§ek API mi kullandÄ±ÄŸÄ±nÄ± kontrol et
2. âœ… **State Separation**: TanStack Query (server) ve Zustand (client) kullanÄ±mÄ±nÄ± aÃ§Ä±kÃ§a belirt
3. âœ… **Progress Tracking**: `progress.md` dosyasÄ±nÄ± her iÅŸ bitiminde gÃ¼ncelle
4. âœ… **Memory Bank Update**: Her Ã¶nemli deÄŸiÅŸiklik sonrasÄ± memory bank dosyalarÄ±nÄ± gÃ¼ncelle

## Environment Variables Pattern

`.env` dosyasÄ±nda:
```bash
VITE_API_BASE_URL=http://localhost:3001/api  # Backend hazÄ±r olduÄŸunda gÃ¼ncellenir
VITE_API_KEY=your-api-key-here
VITE_APP_NAME=CargoFlow
```

vite.config.ts'de env yÃ¼kleme:
```typescript
import { fileURLToPath } from 'node:url';
import { resolve } from 'path';

const path = fileURLToPath(import.meta.url);

export default defineConfig({
  define: {
    __APP_NAME__: JSON.stringify(process.env.VITE_APP_NAME || 'CargoFlow')
  },
});
```

## API Error Handling Pattern

Axios interceptor ile global error handling:
```typescript
// api.ts iÃ§inde veya ayrÄ± interceptors dosyasÄ±nda
export const handleApiError = (error: AxiosError) => {
  const status = error.response?.status;
  
  switch (status) {
    case 401:
      // Auth hatasÄ± - login sayfasÄ±na yÃ¶nlendir
    case 403:
      // Yetkisiz eriÅŸim
    case 404:
      // Not found - NotFoundPage'a yÃ¶nlendir
    case 500:
      // Server error - global error handler
    default:
      // Default error handling
  }
};
```

