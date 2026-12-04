# CargoFlow - Teknoloji Yığını (Tech Stack)

## Temel Bilgiler

**CargoFlow**, bir **personel servis taşımacılığı ve lojistik yönetim platformu**'dur. Projenin teknoloji yığını, kısıtlamaları ve hedef mimari aşağıdadır:

### Mevcut Teknolojiler (Frontend)

#### Frontend Framework
- **React 19**: Modern React uygulaması
- **TypeScript**: Tip güvenli kod yazımı için (ESLint ile entegre)
- **Vite 8.2.2**: Build tool ve development server

#### State Management
- **Zustand 5.0.15**: Global client state yönetimi için (simple, lightweight)
  - Kullanım: `create`, `middleware` desteği (persist, devtools)
  - **ÖNEMLİ**: Zustand sadece **client-side mutations** ve UI state yönetimi için kullanılır

#### Data Fetching & Caching
- **TanStack Query 5.102.8**: Server state management, caching, async queries
  - ✅ React Query ile API response cache'i (server state)
  - ✅ Zustand ile client-side form state'leri (client state)
  - ❌ Mevcut uygulamada karıştırılmamalıdır

#### Routing
- **React Router DOM 7.18.3**: Client-side routing

#### Form Management & Validation
- **React Hook Form 7.87.0**: Form yönetimi
- **Zod 4.6.1**: Schema validation (client-side ve TypeScript types için)

#### UI Framework & Styling
- **Tailwind CSS 4.3.3**: Utility-first CSS framework
- **Lucide React 1.41.0**: Icon kütüphanesi

#### Charts & Data Visualization
- **Recharts 3.10.1**: Chart komponentleri

#### HTTP Client
- **Axios 1.20.0**: API request'ler için (gelecekte backend ile)

### Kısıtlamalar ve Durum

#### ⚠️ Backend Durumu Belirsiz
- **Backend yok mu var mı bilinmiyor** - Mevcut kaynak kodlarda backend varlığı doğrulanmamıştır
- ✅ Tüm API çağrıları şu anda **mock data veya placeholder** kullanıyor olabilir
- ❌ Gerçek backend endpoint'lerine bağlanma henüz yapılmamış olabilir
- ⏳ **GÖREV**: Backend durumu `progress.md` dosyasında takip edilmeli

#### ✅ Mock Data Kullanımı
- `features/transportRequests/mockData.ts` - Taşıma talepleri için örnek veri seti
- Bu veriler backend hazır olduğunda gerçek API'ye taşınmalı

### Hedef Mimari

CargoFlow'nun **gelecek hedef mimarisi**:

```
Frontend (React + TypeScript) ← REST/GraphQL API → Backend (Java Spring Boot) → PostgreSQL
```

#### Mevcut ve Gelecek:
- ✅ **Mevcut**: Sadece React frontend (Tüm dosyalar `src/` klasöründe)
- ⏳ **Gelecek**: Java Spring Boot backend + PostgreSQL veritabanı
- 🎯 **Hedef**: Frontend'i koruyarak geliştirme, backend ile entegrasyon

### Proje Yapısı

```
cargo-flow/
├── public/              # Statik dosyalar (favicon, icons)
├── src/                 # Kaynak kodlar (Mevcut frontend)
│   ├── components/      # Reusable component'ler
│   │   ├── Navbar/
│   │   └── Sidebar/
│   ├── features/        # Feature-based modüller
│   │   ├── customers/
│   │   ├── dashboard/
│   │   ├── operations/
│   │   ├── subcontractors/
│   │   └── transportRequests/
│   ├── layouts/         # Layout component'leri (DashboardLayout)
│   ├── lib/             # Utility fonksiyonlar (api.ts - HTTP client)
│   ├── pages/           # Page component'ler
│   ├── App.tsx          # Ana uygulama
│   └── main.tsx         # Entry point
├── index.html           # HTML entry point
├── vite.config.ts       # Vite config
├── tsconfig*.json       # TypeScript configs
└── eslint.config.js     # ESLint konfigürasyonu

memory-bank/             # Cline hafıza sistemi (Bu klasör)
├── 00-tech-stack.md
├── 01-project-architecture.md
├── 02-ui-components.md
├── 03-state-management.md
└── 04-data-models.md
└── 05-api-structure.md

.clinerules/             # Kurallar
└── memory-bank.md       # Memory bank kullanım kılavuzu
```

### Değişkenler ve Tanımlar

- **Proje Adı**: CargoFlow
- **Ana İş Alanı**: Personel Servis Taşımacılığı (Staff Transport)
- **Versiyon**: 0.0.0 (development - Backend bağlantısı henüz tamamlanmamış)
- **Hedef Mimari**: React + TypeScript + Java Spring Boot + PostgreSQL
- **Mevcut Durum**: Frontend geliştirilmiş, backend henüz entegre edilmemiş veya ayrı proje olarak mevcut olabilir

### Important Notes for Cline

1. ✅ **Backend Belirsiz**: Gerçek backend var mı yok mu kesin değil - mock data vs gerçek API'yi ayırt et
2. ✅ **State Management**: Zustand = client state, TanStack Query = server state (bunları karıştırmama)
3. ✅ **Frontend Korunmalı**: Mevcut React kodlarını dokunmadan, backend hazır olduğunda entegre et
4. ✅ **Progress Tracking**: Tüm işler `progress.md` dosyasında takip edilmeli
5. ✅ **Memory Bank Güncellemesi**: Her önemli görev sonrası hafıza dosyalarını güncelle