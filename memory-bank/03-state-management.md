# CargoFlow - State Management (Zustand)

## Genel Bakış

CargoFlow, **Zustand 5.x** kullanarak global state yönetimi yapıyor. Bu dosya Zustand kullanım pattern'ları ve mevcut store yapılandırmaları hakkında bilgi içeriyor.

## Mevcut Store Yapısı

### Feature-Based Store Pattern

Her feature için ayrı bir store mantığı var:

```
features/transportRequests/store/
└── useTransportRequestStore.ts
```

**Pattern:**
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TransportRequestState {
  // state özellikleri
  transportRequests: TransportRequest[];
  
  // actions
  addTransportRequest: (data: NewTransportRequest) => void;
  removeTransportRequest: (id: string) => void;
}

export const useTransportRequestStore = create<TransportRequestState>()(
  persist(
    (set, get) => ({
      transportRequests: [],
      addTransportRequest: (data) => set({ transportRequests: [...get().transportRequests, data ] }),
      removeTransportRequest: (id) => set({ 
        transportRequests: get().transportRequests.filter(tr => tr.id !== id)
      }),
    }),
    { name: 'transport-requests-storage' } // localStorage key
  )
);
```

### Store Middleware Pattern'ları

Zustand middleware'leri şu şekilde kullanılıyor:

#### 1. Persist Middleware (localStorage)
```typescript
import { persist } from 'zustand/middleware';

export const useFeatureStore = create<State>()(
  persist(
    initialStateAndReducer,
    { name: 'storage-key-name', storage: localStorage }
  )
);
```

#### 2. DevTools (Development)
```typescript
// vite.config.ts veya build process'inde devtools middleware kullanımı
import createDevtools from 'zustand/devtools';

export const useFeatureStore = create<State>()(
  devtool((set, get) => ({...})),
  { name: 'cargo-flow-store' }
);
```

#### 3. Immer Middleware (Opsiyonel - immutable updates için)
```typescript
import { subscribeWithSelector } from 'zustand/middleware'; // veya immer

export const useFeatureStore = create<State>()(
  subscribeWithSelector((set) => ({...}))
);
```

## Zustand Hook Kullanımı

### State Access Pattern

```tsx
// useState yerine zustand hook kullanımı
import { useTransportRequestStore } from '../store/useTransportRequestStore';

function MyComponent() {
  // Individual state access
  const transportRequests = useTransportRequestStore(state => state.transportRequests);
  
  // Derived state (computed)
  const activeRequests = useTransportRequestStore(state => 
    state.transportRequests.filter(tr => tr.status === 'active')
  );
  
  // Actions dispatch
  const addRequest = useTransportRequestStore(state => state.addTransportRequest);
  
  return (
    <div>
      {activeRequests.map(request => (/* ... */))}
      <button onClick={() => addRequest(data)}>Add</button>
    </div>
  );
}
```

### Multiple Stores Pattern

Farklı features için farklı stores oluşturulabilir:

```typescript
// Customers store
export const useCustomerStore = create<...>()(...)

// Dashboard store
export const useDashboardStore = create<...>()(...)

// Operations store
export const useOperationsStore = create<...>()(...)
```

## Schema & Validation Pattern

Zustand stores ile birlikte **Zod** validation kullanılıyor:

```typescript
import { z } from 'zod';

// Schema definition
const TransportRequestSchema = z.object({
  flightNumber: z.string(),
  passengers: z.number().min(1),
  // ...
});

type TransportRequest = z.infer<typeof TransportRequestSchema>;

// Store içinde kullanımı
export const useTransportRequestStore = create()((set) => ({
  transportRequests: [] as TransportRequest[],
  addTransportRequest: (data) => set({
    transportRequests: [...get().transportRequests, data] as TransportRequest[]
  }),
}));
```

## Store Synchronization (Opsiyonel - Multi-Tab)

Eğer multiple tabs ile çalışılıyorsa:

```typescript
import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({...}),
      { name: 'cargo-flow-app-store', storage: window.localStorage }
    )
  )
);
```

## Reset & Clear Pattern

Store'ı sıfırlama veya temizleme için:

```typescript
// Store içinde reset action ekleme
export const useTransportRequestStore = create()((set, get) => ({
  // ... existing state
  reset: () => set({ transportRequests: [] }),
}));

// Kullanımı
<button onClick={() => useTransportRequestStore.getState().reset()}>Reset</button>
```

## Zustand Best Practices CargoFlow'da

1. ✅ **Feature-Based Stores**: Her feature için ayrı store dosyaları
2. ✅ **Persist Middleware**: LocalStorage'ye kalıcı kayıt (opsiyonel)
3. ✅ **Devtools**: Development'da debugging için (production'da kapatılır)
4. ✅ **Type Safety**: TypeScript ile tam tip güvenliği
5. ✅ **Schema-First**: Zod schema'lar ile validation

## Store Organization Structure

```
src/features/
├── customers/api/
│   └── customerQueries.ts
├── dashboard/
│   └── components/
├── operations/api/
│   └── operationQueries.ts
├── subcontractors/api/
│   └── subcontractorQueries.ts
└── transportRequests/
    ├── api/
    │   └── transportRequestQueries.ts
    ├── store/
    │   └── useTransportRequestStore.ts
    ├── schemas/
    │   └── transportRequestSchema.ts
    └── components/
```

## Migration Notes (Gelecek İçin)

- Backend API hazır olduğunda, Zustand stores backend'den veri çekmek için **TanStack Query** ile birlikte kullanılacak
- Store state'lerinin çoğu muhtemelen **server state** (API responses) yerine **client-side mutations** içerecek