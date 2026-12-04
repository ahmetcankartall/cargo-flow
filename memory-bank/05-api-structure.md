# CargoFlow - API Yapısı ve Konfigürasyon

## Genel Bakış

CargoFlow'da **Axios 1.x** kullanarak HTTP request'leri yapılıyor. Bu dosya mevcut API yapılandırması, endpoint pattern'ları ve konfigürasyon hakkında bilgi içeriyor.

## Mevcut API Setup

### API Client Location

```
src/lib/api.ts  # Axios instance ve default config
```

### Default Axios Config Pattern

```typescript
import axios from 'axios';

// Axios instance oluşturma
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
  timeout: 15000, // 15 saniye timeout
  headers: {
    'Content-Type': 'application/json',
    // Authorization header (opsiyonel)
  },
});

// Request interceptor (loading state, error handling)
api.interceptors.request.use(
  config => {
    // Token ekleme veya başlık ayarları
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor (status codes, caching hints)
api.interceptors.response.use(
  response => response.data,
  error => {
    // Error handling
    if (error.response?.status === 401) {
      // Re-authentication
    }
    return Promise.reject(error);
  }
);

export default api;
```

## API Endpoint Pattern'lar

### CRUD Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/customers` | Tüm müşterileri listeleme |
| GET | `/customers/:id` | Belirli müşteri detayı |
| POST | `/customers` | Yeni müşteri ekleme |
| PUT/PATCH | `/customers/:id` | Müşteri güncelleme |
| DELETE | `/customers/:id` | Müşteri silme |

### Operation Endpoints

- `GET /operations/current` - Aktif işlemler (current operations)
- `GET /operations/summary` - İşlem özetleri
- `POST /operations` - Yeni işlem oluşturma

### Transport Request Endpoints

- List, detail, create operations

## Query Functions Pattern

```typescript
// features/*/api/*.ts dosyalarında pattern'ı:

import api from '@/lib/api'; // veya ../api

export const customerQueries = {
  getAll: () => api.get('/customers'),
  getById: (id: string) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.patch(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};
```

## TanStack Query Integration Pattern

TanStack Query ile cache ve async loading yönetimi:

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';

// Read query pattern
export const useCustomers = () => {
  return useQuery({
    queryKey: ['customers'],
    queryFn: customerQueries.getAll,
  });
};

// Mutation pattern
export const useCreateCustomer = () => {
  return useMutation({
    mutationFn: customerQueries.create,
  });
};
```

## Mock Mode (Backend Yokken)

Şu anda backend yok, bu yüzden API çağrıları **mock data** kullanabilir:

```typescript
// Mock response pattern
const mockCustomers = [/* ... */];

export const customerQueries = {
  getAll: async () => mockCustomers, // Async function olarak dönen mock
};
```

## Environment Variables Pattern

`.env` dosyasında (gitignore'de):
```
VITE_API_BASE_URL=http://localhost:3001/api
VITE_API_KEY=your-api-key-here
VITE_APP_NAME=CargoFlow
```

vite.config.ts'de env yükleme:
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
// api.ts içinde veya ayrı interceptors dosyasında
export const handleApiError = (error: AxiosError) => {
  const status = error.response?.status;
  
  switch (status) {
    case 401:
      // Auth hatası - login sayfasına yönlendir
    case 403:
      // Yetkisiz erişim
    case 404:
      // Not found - NotFoundPage'a yönlendir
    case 500:
      // Server error - global error handler
    default:
      // Default error handling
  }
};
```

## Future API Extensions (Backend Hazır olduğunda)

- Gerçek backend endpoint'lerine bağlanma
- GraphQL veya REST API desteği
- WebSocket/Real-time sync için subscription (opsiyonel)