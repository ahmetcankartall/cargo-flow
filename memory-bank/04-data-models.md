# CargoFlow - Veri Modelleri ve Schema'lar

## Genel Bakış

CargoFlow'da **Zod 4.x** kullanarak schema validation yapılıyor. Bu dosya proje içinde kullanılan veri modelleri, data types ve schema pattern'ları hakkında bilgi içeriyor.

## Mevcut Domain Yapısı

### Top-Level Entities

| Entity | Açıklama |
|--------|----------|
| Customer | Müşteri bilgileri |
| Operation | İşlem (uçak seferi) |
| TransportRequest | Taşıma talebi |
| Subcontractor | Alt ihaleci |
| Vehicle | Araç |
| Driver | Şoför |

### Composite Entities (Operation Internal)

Bir **Operation** şunları içerebilir:
- Guide (Rota talimatları)
- Flight (Uçuş detayları)
- Route (Gidiş-dönüş rotaları)
- Passengers (Yolcu bilgileri)
- Vehicle (Seçilen araç)
- Pricing (Fiyatlandırma)
- Notes (Notlar)
- TransferInformation (Transfer detayları)
- Commission (Komisyon bilgisi)

## Schema Organization Pattern

```
src/features/
├── customers/api/customerQueries.ts
├── operations/types.tsx
├── operations/api/operationQueries.ts
└── transportRequests/
    ├── schemas/transportRequestSchema.ts
    ├── store/useTransportRequestStore.ts
    └── mockData.ts
```

## Schema Definition Pattern

Zod schema pattern'ı:
```typescript
import { z } from 'zod';

export const schema = z.object({
  id: z.string(),
  name: z.string(),
  // ... alanlar
});

export type Type = z.infer<typeof schema>;
```

## Mock Data Location

- `features/transportRequests/mockData.ts` - Taşıma talepleri için mock veri

## Validation Best Practices

1. ✅ Named exports kullan
2. ✅ Type inference (`z.infer`)
3. ✅ Refinement ile custom validation
4. ✅ Nested schemas için ayrı dosyalar

## Future Extensions (Backend API Hazır olduğunda)

- Backend'den gelen response schema'ları
- Real-time data synchronization
- Multi-entity relationships