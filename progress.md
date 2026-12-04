# CargoFlow Progress Tracking Log

## 📅 Son Güncelleme
**Tarih:** 2026-12-04  
**Durum:** Çalışma ağacında değişiklikler mevcut; henüz commit edilmedi.

---

## ✅ Tamamlanan / Üzerinde Çalışılanlar

### [2026-12-04] Operasyon Modülü ve Ekran Güncellemeleri
- Operasyon listeleme API'si ve demo veri modunu bağlama; demo modunda oluşturma, güncelleme ve silme akışları.
- Yeni operasyon formunda tutar, yolcu ve tarih/saat doğrulamaları.
- Operasyon, güncel operasyon ve operasyon özeti ekranlarında tablo, filtre ve özet düzenlemeleri.
- Fiyat listeleri ve yerler sayfalarını yönlendirme ve kenar menüye ekleme.
- Uygulama sayfalarında lazy loading ve yüklenme göstergesi; dashboard güncellemeleri.

**Doğrulama:** `npm run build` ve `npm run lint` başarılı. Tarayıcı smoke testinde `/` → `/dashboard` yönlendirmesi, operasyon demo verilerinin yüklenmesi, `/locations` ve `/price-lists` ekranları doğrulandı. Yeni operasyon formunda boş gönderim zorunlu alan hatalarını gösterdi. Backend çalışmadığından API bağlantı hatası demo moduna geçti; gerçek API CRUD akışı doğrulanmadı.

### [2026-12-04] Backend Keşfi ve Temel Yapı
- Frontend deposunda Java/Maven/Gradle backend bulunmadı; `cargo-flow/` klasörü boş.
- `backend/` altında Java 17, Spring Boot 4.2, Maven Wrapper, PostgreSQL/Flyway ve H2 test profiliyle başlangıç uygulaması oluşturuldu.
- PostgreSQL + backend için Docker Compose, Actuator health endpoint'i, CORS ve standart API başarı/hata yanıtı temeli eklendi.
- Operasyon CRUD ve form lookup endpoint'leri frontend sözleşmesinden çıkarılarak `backend/README.md` içinde eşleştirildi. Operasyon domain endpoint'leri ve DB migration'ları henüz uygulanmadı.
- Frontend dosyaları değiştirilmedi; demo fallback ve kalıcı demo verileri korunuyor.

**Doğrulama:** `backend\mvnw.cmd clean test` başarılı (1 test), `backend\mvnw.cmd package -DskipTests` başarılı ve `docker compose config --quiet` başarılı. Docker Engine çalışmadığı için PostgreSQL ve backend konteynerleri başlatılamadı.

### [2026-12-04] PostgreSQL Bağlantı Ayarları
- Datasource kullanıcı adı ve parolası zorunlu `DB_USERNAME` / `DB_PASSWORD` environment variable'larına bağlandı; boş parola varsayılanı kaldırıldı.
- README'ye `docker compose up -d --build`, health kontrolü ve servisleri durdurma adımları eklendi.
- Yerel geliştirme için güçlü rastgele parola içeren `backend/.env` oluşturuldu; `.gitignore` tarafından izleme dışında tutuluyor.

**Doğrulama:** `backend\mvnw.cmd clean test` ve `docker compose config --quiet` başarılı. Docker Engine başlatıldıktan sonra `docker compose up -d --build` ile PostgreSQL ve backend ayağa kaldırıldı. PostgreSQL `healthy`, `pg_isready` bağlantıyı kabul ediyor, backend `/actuator/health` `UP` dönüyor. Flyway schema history tablosu oluştu; henüz migration dosyası yok.
- Frontend smoke testinde henüz uygulanmamış `/api/operations` endpoint'i 404 döndü; demo modu açık kaldı ve 15 operasyon gösterdi.

### [2026-12-04] Aşama 2 — Veritabanı Mimari Analizi (Onay Bekliyor)

**Kapsam ve sınır:** Bu bölüm frontend type/interface'leri, form şemalarını, mock verileri, lookup/API kodunu ve operasyon liste/detay ekranlarını okuyarak hazırlanmış bir tasarım önerisidir; kesinleşmiş iş kuralları değildir. Backend'de henüz JPA entity/repository veya Flyway migration'ı bulunmuyor. PostgreSQL bağlantısı çalışıyor, ancak şema bu nedenle boş. Bu aşamada Java, SQL, frontend veya Docker yapılandırması değiştirilmedi; yalnızca bu analiz kaydedildi. Referanslar: [operasyon form şeması](src/features/operations/components/new-operation/newOperationSchema.ts), [operasyon API tipleri ve eşlemeleri](src/features/operations/api/operationQueries.ts), [demo verileri](src/features/operations/mockData.ts), [müşteri API tipi](src/features/customers/api/customerQueries.ts), [taşeron API tipi](src/features/subcontractors/api/subcontractorQueries.ts), [yer mock verisi](src/features/locations/mockData.ts), [fiyat listesi tipi](src/features/priceLists/mockData.ts).

#### 1. Frontend'den çıkarılan gerçek veri alanları

| Alan | Frontend'de görülen bilgiler | Zorunluluk / ilişki | Tekrar ve sınırlamalar |
|---|---|---|---|
| **Müşteri** | `id`, `name`, `code`, `phone`, `email`, `taxNumber`, `address`, `notes`, `createdAt`, `updatedAt` | Operasyon formunda müşteri seçimi zorunlu. API tipinde ad string; diğer müşteri alanları nullable. | Operasyon DTO'su hem `customerId` hem `customerName` içeriyor. İsim normalleştirilmiş API gösterim alanı olmalı; müşteri FK'sinin yerine saklanmamalı. |
| **Araç** | Operasyon lookup API'si yalnızca `id`, `plate`, `vehicleType` bekliyor. Statik Araçlar ekranında ayrıca `group`, `brand`, `model`, `year`, `seatCount` gösteriliyor. | Operasyon formunda araç modu varsayılan; araç seçimi şemada zorunlu değil. `vehicleId` opsiyonel payload alanı. | Araç yönetim ekranındaki kayıtlar hard-coded; model/validasyon/API sözleşmesi yok. Plaka ve araç türü operasyon DTO'sunda tekrar yer alıyor. |
| **Sürücü** | Lookup tipi ve demo kaydı `id`, `firstName`, `lastName`. Operasyon formunda seçilen `driverId` ile türetilen `driverName`; ayrıca form şemasında `driverPhone`, `driverPayment` alanları var. | Sürücü formda hem araç hem taşeron modunda gösteriliyor; seçilmesi şemada zorunlu değil. | `driverName` formda/API cevabında gösterim için tekrar ediyor. `driverPhone` ve `driverPayment` mevcut payload'a aktarılmıyor; sürücü ana kaydına ait oldukları doğrulanmış değil. Sürücüler ekranında yalnızca başlık var. |
| **Alt yüklenici** | `id`, `name`, `phone`, `email`, `taxNumber`, `address`, `notes`, zaman damgaları. Operasyon formu `subcontractorId`, `subcontractorPrice`, `currency` kullanıyor. | Taşıma modu `vehicle` veya `subcontractor`; taşeron seçimi ve taşeron fiyatı için alan var ama Zod şeması mod bazında taşeronu zorunlu kılmıyor. | Operasyon cevabında hem `subcontractorId` hem `subcontractor` adı var. Ek hizmetteki `supplier` ise serbest metin; alt yüklenici FK'si değil. |
| **Yer / lokasyon** | Yönetim ekranı/mock: `code`, `name`, `city`, `district`, `latitude`, `longitude`. Operasyon lookup API tipi ayrıca `id`, `address`, `type` bekliyor. | Formda başlangıç ve bitiş yeri zorunlu; durak serbest metin ve opsiyonel. Lokasyon formunda zorunlu validasyon yok. | Operasyonda başlangıç/bitiş için FK ID ve gösterim adı birlikte dönüyor. Yer ekranının mock şekli ile operasyon API şekli aynı değil; koordinatlar string tutuluyor. |
| **Operasyon** | Müşteri/tür/ad; referans/kod/grup; başlangıç-bitiş tarih/saat/yer; durak; taşıma modu; araç/sürücü/taşeron; taşeron ve satış fiyatı/para birimi/ödeme tipi; açıklama/sürücü notu/buluşma; uçuş saati/kodu/yönü/terminal; karşılama personeli/rehber/telefon; komisyon hesabı/tutarı/para birimi; durum; yolcu ve ek hizmet listeleri; `createdAt`, `updatedAt`. | Zod'a göre zorunlu: müşteri, operasyon türü/adı, başlangıç-bitiş tarihi/saati ve iki lokasyon; mod. Tarih/saat sırası kontrolü var. Yolcu dizisi boş olabilir; eklenen her yolcuda ad/soyad, her ek hizmette hizmet adı zorunlu. Tutarlar opsiyonel; girilirse sonlu ve sıfırdan küçük olmamalı. Diğer alanların çoğu boş string kabul ediyor. | `date/time` ile payload'daki `startDate/startTime` aynı kavram. `customerName`, yer adları, `vehiclePlate/type`, `driverName`, taşeron adı FK'lerin yanında cevapta tekrarlanıyor. `passengerCount` ve `mainPassenger` yolcu dizisinden hesaplanıyor; `extraServices` JSON string'i ayrıca `extraServicesDetails` ile yineleniyor. |
| **Yolcu** | Operasyona bağlı `firstName`, `lastName`, `phone`, `gender`, `nationality`, `identityNumber`, `voucherType`, `passengerType`, `description`, `stationNo`. Seçeneklerde gender: male/female; passenger type: adult/child/free; voucher: voucher/online/manual. | Yolcu listesi opsiyonel/boş olabilir. Bir satır eklenirse yalnızca ad ve soyad doğrulanıyor; diğer alanlar opsiyonel. | Operasyon cevabındaki yolcu sayısı ve ana yolcu bilgisi child kayıtlarından türetilebilir. Kimlik/pasaport ve telefon kişisel veridir. |
| **Ek hizmet** | Operasyona bağlı `serviceName`, satış `price`/`currency`, serbest metin `supplier`, `costPrice`/`costCurrency`. | Liste boş olabilir. Her kayıt için hizmet adı ve (boş olabilir) negatif olmayan satış/maliyet tutarı doğrulanıyor; para birimleri ve tedarikçi zorunlu doğrulanmıyor. | API hem JSON string hem detay listesi taşıyor. Satış ve maliyet tutarı farklı para birimi alabilir; bir operasyondan bağımsız katalog/tedarikçi ilişkisi frontend'de yok. |
| **Fiyat listesi** | `id`, `status` (Aktif/Pasif), `listType` (Genel/Tedarikçi/Müşteri/İç Kullanım), `listName`, `prices: number[]`, `startDate`, `endDate`, opsiyonel `companyList`, `description`. Form tek TRY fiyat girişi yapıyor; mock beş fiyat gösterebiliyor. | Formda liste adı, fiyat, başlangıç ve bitiş tarihi HTML ile zorunlu; bitiş başlangıçtan önce olamaz. Diğer alanlar varsayılan/opsiyonel. | Ekran yalnızca local state + mock kullanıyor; API yok. Fiyat dizisindeki her rakamın anlamı, para birimi alanı ve listeyi operasyona bağlayan alan tanımlı değil. `companyList` serbest metin. |

Operasyon formunun Zod şeması `priceCurrency` ve ödeme tipini sabit enum olarak doğrulamıyor; UI seçenekleri TRY/USD/EUR ve Cari/Peşin. API tipinde operasyon satış para birimi TRY/USD/EUR, fakat ek hizmet ve komisyon para birimleri genel string. Durumlar mevcut UI'da Talep, Rezervasyon, Planlandı, Bekliyor, Devam Ediyor, Tamamlandı, İptal ve No Show. Bunları veritabanında CHECK/enum yapmadan önce backend sözleşmesiyle aynılaştırmak gerekir.

Özet ekranı `invoiceStatus` alanını her zaman `not_invoiced` yapıyor; ek hizmet toplamı ve fatura/proforma tutarları da mevcut hesaplamada sıfır. Bu nedenle bunlar bugün gerçek bir fatura/ödeme modeli olarak kabul edilmemeli.

#### 2. Önerilen tablolar

Başlangıçtaki altı ana tablo korunmalı: `customers`, `drivers`, `vehicles`, `subcontractors`, `locations`, `operations`. Operasyondaki çoklu yolcu ve çoklu ek hizmet verisini normalize etmek için `operation_passengers` ve `operation_extra_services`; mevcut fiyat listesi mock'una karşılık `price_lists` ve birden fazla fiyat satırını saklamak için `price_list_items` eklenmesi önerilir. Şimdilik gerçek fatura, ödeme, muhasebe hesabı, araç-sürücü vardiyası veya bağımsız hizmet kataloğu tablosu önermiyorum; frontend bunların kalıcı veri sözleşmesini henüz tanımlamıyor.

#### 3. Önerilen tabloların kolonları

**Ortak kural:** Bütün ana ve çocuk tablolarda `id UUID PRIMARY KEY DEFAULT gen_random_uuid()` önerilir. `created_at TIMESTAMPTZ NOT NULL DEFAULT now()` ve `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()` ortak denetim alanlarıdır; `updated_at` güncellemesi uygulama katmanında yönetilmelidir. UUID, frontend'in string ID sözleşmesiyle uyumludur ve kayıtlar veritabanı dışında üretildiğinde çakışma riskini azaltır. Demo ID'leri (`demo-*`) gerçek veritabanı UUID'si değildir; demo kayıtları backend'e taşınmamalıdır.

**`customers`**

| Kolon | Tip | PK/FK | Null? | Unique? | Not |
|---|---|---|---|---|---|
| `id` | UUID | PK | Hayır | Evet | Ortak kural. |
| `name` | VARCHAR(200) | — | Hayır | Hayır | Frontend Customer tipinde zorunlu. |
| `code` | VARCHAR(50) | — | Evet | Evet, dolu değerlerde | Frontend'de nullable; kodun gerçekten tekil olup olmadığı doğrulanmalı. |
| `phone` | VARCHAR(40) | — | Evet | Hayır | Müşteri iletişim bilgisi. |
| `email` | VARCHAR(254) | — | Evet | Hayır | Tek bir e-posta alanı; benzersizlik UI'da yok. |
| `tax_number` | VARCHAR(50) | — | Evet | Karar gerekli | Frontend nullable; ülke/vergi bölgesi modeli yok. |
| `address` | TEXT | — | Evet | Hayır | Frontend nullable. |
| `notes` | TEXT | — | Evet | Hayır | Frontend nullable. |
| `created_at`, `updated_at` | TIMESTAMPTZ | — | Hayır | Hayır | Ortak kural. |
| `archived_at` | TIMESTAMPTZ | — | Evet | Hayır | Öneri; FK kullanan kayıtları silmeden pasifleştirmek için. |

**`subcontractors`**

| Kolon | Tip | PK/FK | Null? | Unique? | Not |
|---|---|---|---|---|---|
| `id` | UUID | PK | Hayır | Evet | Ortak kural. |
| `name` | VARCHAR(200) | — | Hayır | Hayır | Frontend API tipinde zorunlu. |
| `phone` | VARCHAR(40) | — | Evet | Hayır | Nullable. |
| `email` | VARCHAR(254) | — | Evet | Hayır | Nullable. |
| `tax_number` | VARCHAR(50) | — | Evet | Karar gerekli | Frontend nullable; vergi bölgesi belirtilmemiş. |
| `address`, `notes` | TEXT | — | Evet | Hayır | İkisi de frontend'de nullable. |
| `created_at`, `updated_at` | TIMESTAMPTZ | — | Hayır | Hayır | Ortak kural. |
| `archived_at` | TIMESTAMPTZ | — | Evet | Hayır | Öneri; geçmiş operasyonları korur. |

**`drivers`**

| Kolon | Tip | PK/FK | Null? | Unique? | Not |
|---|---|---|---|---|---|
| `id` | UUID | PK | Hayır | Evet | Ortak kural. |
| `first_name` | VARCHAR(100) | — | Hayır | Hayır | Operasyon lookup/demo tipi. |
| `last_name` | VARCHAR(100) | — | Hayır | Hayır | Operasyon lookup/demo tipi. |
| `created_at`, `updated_at` | TIMESTAMPTZ | — | Hayır | Hayır | Ortak kural. |
| `archived_at` | TIMESTAMPTZ | — | Evet | Hayır | Öneri; geçmiş görevleri korumak için. |

Telefon, ehliyet, personel numarası gibi sürücü alanlarını şu an temel şemaya eklemiyorum: `driverPhone` form değerinin payload'a gittiği veya driver API'sinden döndüğü görülmüyor. Bunlar ürün gereksinimi olarak onaylanırsa ayrı karar verilmeli.

**`vehicles`**

| Kolon | Tip | PK/FK | Null? | Unique? | Not |
|---|---|---|---|---|---|
| `id` | UUID | PK | Hayır | Evet | Ortak kural. |
| `plate` | VARCHAR(20) | — | Hayır | Evet, aktif araçlarda | Lookup API alanı; plaka normalize edilip tekilleştirilmeli. |
| `vehicle_type` | VARCHAR(100) | — | Hayır | Hayır | Operasyon lookup alanı `vehicleType`. |
| `group_name` | VARCHAR(50) | — | Evet | Hayır | Statik ekranda "Özmal" gibi değer var; grup listesi doğrulanmalı. |
| `brand`, `model` | VARCHAR(100) | — | Evet | Hayır | Statik ekranda gösteriliyor, API/validasyon yok. |
| `year` | SMALLINT | — | Evet | Hayır | UI boş string gösterebiliyor; bilinmeyen yıl nullable olmalı. |
| `seat_count` | SMALLINT | — | Evet | Hayır | UI örneklerinde 0 ve 9; 0'ın "bilinmiyor" mu gerçekten sıfır mı olduğu net değil. |
| `created_at`, `updated_at` | TIMESTAMPTZ | — | Hayır | Hayır | Ortak kural. |
| `archived_at` | TIMESTAMPTZ | — | Evet | Hayır | Öneri; araç arşivleme UI'si henüz gerçek davranışa bağlı değil. |

**`locations`**

| Kolon | Tip | PK/FK | Null? | Unique? | Not |
|---|---|---|---|---|---|
| `id` | UUID | PK | Hayır | Evet | Operasyon lookup'unun beklediği ID. |
| `code` | VARCHAR(100) | — | Hayır | Evet, normalize edilmiş kodda | Yer ekranı kısa kodu; formda zorunluluk kontrolü yok. |
| `name` | VARCHAR(200) | — | Hayır | Hayır | Yer adı. |
| `city`, `district` | VARCHAR(100) | — | Evet | Hayır | İki ekranda da kullanılıyor; yazım standardı yok. |
| `address` | TEXT | — | Evet | Hayır | Operasyon lookup tipinde var, yer yönetim mock'unda yok. |
| `type` | VARCHAR(100) | — | Evet | Hayır | Operasyon lookup tipinde var; yönetim UI'sinde düzenlenmiyor. |
| `latitude` | NUMERIC(9,6) | — | Evet | Hayır | Yönetim mock'u string; koordinat sayısal saklanmalı. |
| `longitude` | NUMERIC(10,7) | — | Evet | Hayır | Yönetim mock'u string; doğruluk aralığı backend'de kontrol edilmeli. |
| `created_at`, `updated_at` | TIMESTAMPTZ | — | Hayır | Hayır | Ortak kural. |
| `archived_at` | TIMESTAMPTZ | — | Evet | Hayır | Öneri; operasyon FK'si varsa fiziksel silme yerine arşivleme. |

**`operations`**

| Kolon | Tip | PK/FK | Null? | Unique? | Not |
|---|---|---|---|---|---|
| `id` | UUID | PK | Hayır | Evet | Ortak kural. |
| `customer_id` | UUID | FK → customers.id | Hayır | Hayır | Formda zorunlu. |
| `operation_type`, `operation_name` | VARCHAR(100), VARCHAR(200) | — | Hayır | Hayır | İkisi de formda zorunlu. |
| `reference`, `operation_code`, `operation_group` | VARCHAR(100), VARCHAR(100), VARCHAR(100) | — | Evet | Hayır | Tekillik frontend'de tanımlı değil; varsayılmamalı. |
| `start_date`, `start_time` | DATE, TIME WITHOUT TIME ZONE | — | Hayır | Hayır | Formda zorunlu, `YYYY-MM-DD` / yerel saat biçiminde. |
| `start_location_id` | UUID | FK → locations.id | Hayır | Hayır | Formda zorunlu. |
| `stop` | TEXT | — | Evet | Hayır | Serbest metin; birden çok durak/rota istenirse ayrı tablo gerekir. |
| `end_date`, `end_time` | DATE, TIME WITHOUT TIME ZONE | — | Hayır | Hayır | Formda zorunlu. |
| `end_location_id` | UUID | FK → locations.id | Hayır | Hayır | Formda zorunlu. |
| `mode` | VARCHAR(20) | — | Hayır | Hayır | CHECK: `vehicle` veya `subcontractor`. |
| `vehicle_id`, `driver_id`, `subcontractor_id` | UUID | FK → vehicles.id / drivers.id / subcontractors.id | Evet | Hayır | Tekil görev ataması varsayımı; henüz atanmadığında null kalabilmeli. Mod koşulları karar bekliyor. |
| `subcontractor_price`, `price`, `commission_price` | NUMERIC(14,2) | — | Evet | Hayır | Tutarlar opsiyonel ve negatif olmayan; para birimi ayrıca saklanmalı. |
| `subcontractor_currency`, `price_currency`, `commission_currency` | VARCHAR(3) | — | `price_currency` hayır; diğerleri evet | Hayır | CHECK önerisi: TRY/USD/EUR. `price_currency` varsayılan TRY; diğer para birimleri kendi tutarlarıyla eşleşir. |
| `payment_type`, `status` | VARCHAR(30), VARCHAR(30) | — | `payment_type` evet; `status` hayır | Hayır | Ödeme tipi UI'da Cari/Peşin. Durum yeni kayıtta Planlandı; izin verilen durumlar backend ile netleştirilmeli. |
| `description`, `driver_note`, `meeting_point` | TEXT | — | Evet | Hayır | Serbest metin. |
| `flight_time`, `flight_code`, `flight_direction`, `flight_terminal` | TIME WITHOUT TIME ZONE, VARCHAR(30), VARCHAR(20), VARCHAR(50) | — | Evet | Hayır | Uçuş alanları opsiyonel; yön UI'da arrival/departure. |
| `greeting_staff`, `guide_name`, `guide_phone` | VARCHAR(200), VARCHAR(200), VARCHAR(40) | — | Evet | Hayır | Rehber/karşılama alanları formda serbest metin. |
| `commission_account_name` | VARCHAR(200) | — | Evet | Hayır | Formda serbest ad; bağlı cari hesap ID'si yok, FK uydurulmamalı. |
| `created_at`, `updated_at` | TIMESTAMPTZ | — | Hayır | Hayır | Ortak kural. |
| `deleted_at` | TIMESTAMPTZ | — | Evet | Hayır | Öneri; mevcut sil butonunu kayıt geçmişini kaybetmeden karşılamak için. |

`customerName`, `startLocation`, `endLocation`, `vehiclePlate`, `vehicleType`, `driverName`, `subcontractor` kalıcı kolondan ziyade FK join'leriyle oluşturulacak cevap alanlarıdır. `passengerCount` child kayıt sayısından, `mainPassenger` işaretli/ilk yolcudan; API'deki `extraServices` JSON string'i ise `operation_extra_services` satırlarından türetilmelidir. `startDate/time` ile API cevabındaki `date/time` tek tarih-saat bilgisinin iki farklı adlandırmasıdır.

**`operation_passengers`**

| Kolon | Tip | PK/FK | Null? | Unique? | Not |
|---|---|---|---|---|---|
| `id` | UUID | PK | Hayır | Evet | Child kayıt kimliği. |
| `operation_id` | UUID | FK → operations.id | Hayır | Hayır | Operasyon silme/temizleme kararı verilirse child satırları birlikte temizlenebilir. |
| `sort_order` | INTEGER | — | Hayır | `(operation_id, sort_order)` | Formdaki yolcu sırasını ve ana yolcuyu kararlı üretmek için. |
| `first_name`, `last_name` | VARCHAR(100) | — | Hayır | Hayır | Bir yolcu satırı eklenirse zorunlu. |
| `phone`, `gender`, `nationality`, `identity_number` | VARCHAR(40), VARCHAR(20), VARCHAR(100), VARCHAR(100) | — | Evet | Hayır | Telefon ve kimlik/pasaport numarası yüksek hassasiyetli kişisel veri. |
| `voucher_type`, `passenger_type` | VARCHAR(30), VARCHAR(30) | — | Evet | Hayır | UI seçenekleri mevcut; kod değerleri API'de genel string. |
| `description`, `station_no` | TEXT, VARCHAR(50) | — | Evet | Hayır | Yolcuya ait serbest açıklama/istasyon bilgisi. |
| `created_at`, `updated_at` | TIMESTAMPTZ | — | Hayır | Hayır | Ortak kural. |

**`operation_extra_services`**

| Kolon | Tip | PK/FK | Null? | Unique? | Not |
|---|---|---|---|---|---|
| `id` | UUID | PK | Hayır | Evet | Child kayıt kimliği. |
| `operation_id` | UUID | FK → operations.id | Hayır | Hayır | Operasyonla bire-çok. |
| `sort_order` | INTEGER | — | Hayır | `(operation_id, sort_order)` | UI dizisinin sırasını korur. |
| `service_name` | VARCHAR(200) | — | Hayır | Hayır | Her ek hizmet satırında zorunlu. |
| `price`, `cost_price` | NUMERIC(14,2) | — | Evet | Hayır | Opsiyonel ve negatif olmayan. |
| `currency`, `cost_currency` | VARCHAR(3) | — | Evet | Hayır | Her tutarın para birimi ayrı. |
| `supplier` | VARCHAR(200) | — | Evet | Hayır | Frontend'de serbest metin; FK değil. |
| `created_at`, `updated_at` | TIMESTAMPTZ | — | Hayır | Hayır | Ortak kural. |

**`price_lists`**

| Kolon | Tip | PK/FK | Null? | Unique? | Not |
|---|---|---|---|---|---|
| `id` | UUID | PK | Hayır | Evet | Frontend'de string ID; üretim şekli belirlenmemiş. |
| `status`, `list_type` | VARCHAR(20), VARCHAR(30) | — | Hayır | Hayır | CHECK: Aktif/Pasif ve Genel/Tedarikçi/Müşteri/İç Kullanım. |
| `list_name` | VARCHAR(200) | — | Hayır | Hayır | Formda zorunlu. |
| `customer_id`, `subcontractor_id` | UUID | FK → customers.id / subcontractors.id | Evet | Hayır | `companyList` yerine ancak kullanıcı onayıyla ilişki kur; liste türüne göre en fazla biri dolu olmalı. |
| `start_date`, `end_date` | DATE | — | Hayır | Hayır | Formda zorunlu ve bitiş başlangıçtan önce olamaz. |
| `description` | TEXT | — | Evet | Hayır | Opsiyonel. |
| `created_at`, `updated_at` | TIMESTAMPTZ | — | Hayır | Hayır | Ortak kural. |
| `archived_at` | TIMESTAMPTZ | — | Evet | Hayır | Öneri; operasyonlar fiyat listesini kullanmaya başlarsa geçmiş bağı kopmamalı. |

**`price_list_items`**

| Kolon | Tip | PK/FK | Null? | Unique? | Not |
|---|---|---|---|---|---|
| `id` | UUID | PK | Hayır | Evet | Fiyat satırı kimliği. |
| `price_list_id` | UUID | FK → price_lists.id | Hayır | Hayır | Bir listede birden çok fiyatı normalize eder. |
| `sort_order` | INTEGER | — | Hayır | `(price_list_id, sort_order)` | Mock'taki fiyat dizisi sırasını korur. |
| `amount` | NUMERIC(14,2) | — | Hayır | Hayır | Form fiyatı zorunlu; negatif olamaz. |
| `currency` | VARCHAR(3) | — | Hayır | Hayır | UI yalnızca TL gösteriyor; TRY varsayılanı öneri, başka döviz için karar gerekli. |
| `created_at`, `updated_at` | TIMESTAMPTZ | — | Hayır | Hayır | Ortak kural. |

`prices[]` içindeki her sayının hangi hizmet/araç/tarife satırını temsil ettiği frontend'de yok. `price_list_items` yalnızca sayıları saklar; anlamsal etiket veya araç/rota kuralı eklemek için önce fiyatların neye göre ayrıldığı belirlenmeli. Eğer tek fiyat olacaksa child tablo yerine `price_lists` içinde tek `amount` kullanmak daha basit olur.

#### 4. İlişki şeması

Bir müşteri çok sayıda operasyona sahip olabilir; her operasyon bir müşteri kaydına bağlıdır. Her operasyon bir başlangıç ve bir bitiş lokasyonuna bağlıdır; aynı lokasyon farklı operasyonlarda ve iki rolde de kullanılabilir. Bir araç ve bir sürücü zaman içinde birçok operasyonda görev alabilir; bir operasyon için her birinden en fazla bir kayıt tutulur, atama henüz yapılmadıysa FK null olabilir. Bir alt yüklenici birçok operasyon sağlayabilir; operasyon başına en fazla bir alt yüklenici seçilir. Bir operasyonun sıfır veya daha fazla yolcusu ve ek hizmeti; bir fiyat listesinin bir veya daha fazla fiyat satırı olabilir.

Taşıma ilişkisinde frontend tutarsızlığı var: taşeron modunda sürücü alanı görünür ve plaka gösterilir; demo operasyonda `subcontractorId`, `vehicleId` ve `driverId` birlikte dolu. Ancak form-payload eşlemesi `mode === 'subcontractor'` iken `vehicleId` değerini null yapıyor ve bu modda araç seçicisi göstermiyor. Bu yüzden şu an taşeronun kendi aracı/şoförü mü, yoksa CargoFlow'un seçili aracı mı olduğu belirlenemiyor. Öneri: `operations` üzerinde müşteri, lokasyon, atanmış CargoFlow aracı, atanmış sürücü ve sağlayıcı alt yüklenici ilişkilerini ayrı nullable FK'lerle tut; taşeron aracını `vehicles` tablosuna zorla bağlama. Taşeron aracı/şoförü yönetilecekse ayrı ilişki ve kaynak sahipliği kuralı ürün kararı sonrası tasarlanmalı.

<!-- mermaid-checked: every attribute is `<type> <name> [<key>] ["<description>"]` with at most one of PK/FK/UK, no \n in descriptions, no {} in descriptions, every relationship label is double-quoted -->
```mermaid
erDiagram
    Customer ||--o{ Operation : "customer"
    Location ||--o{ Operation : "start location"
    Location ||--o{ Operation : "end location"
    Vehicle o|--o{ Operation : "assigned vehicle"
    Driver o|--o{ Operation : "assigned driver"
    Subcontractor o|--o{ Operation : "service provider"
    Operation ||--o{ OperationPassenger : "passenger rows"
    Operation ||--o{ OperationExtraService : "service rows"
    Customer o|--o{ PriceList : "customer scope"
    Subcontractor o|--o{ PriceList : "supplier scope"
    PriceList ||--o{ PriceListItem : "price rows"
    Customer {
        uuid id PK
        string name
        string code UK
        string phone
        string email
        string taxNumber
    }
    Driver {
        uuid id PK
        string firstName
        string lastName
    }
    Vehicle {
        uuid id PK
        string plate UK
        string vehicleType
        string groupName
        string brand
        string model
        int year
        int seatCount
    }
    Subcontractor {
        uuid id PK
        string name
        string phone
        string email
        string taxNumber
    }
    Location {
        uuid id PK
        string code UK
        string name
        string city
        string district
        decimal latitude
        decimal longitude
    }
    Operation {
        uuid id PK
        uuid customerId FK
        uuid startLocationId FK
        uuid endLocationId FK
        uuid vehicleId FK
        uuid driverId FK
        uuid subcontractorId FK
        date startDate
        time startTime
        date endDate
        time endTime
        string mode
        string status
        decimal price
        string priceCurrency
    }
    OperationPassenger {
        uuid id PK
        uuid operationId FK
        string firstName
        string lastName
        string identityNumber
        string phone
        int sortOrder
    }
    OperationExtraService {
        uuid id PK
        uuid operationId FK
        string serviceName
        decimal price
        decimal costPrice
        string supplier
    }
    PriceList {
        uuid id PK
        uuid customerId FK
        uuid subcontractorId FK
        string listName
        string listType
        string status
        date startDate
        date endDate
    }
    PriceListItem {
        uuid id PK
        uuid priceListId FK
        decimal amount
        string currency
        int sortOrder
    }
```

#### 5. Teknik kararlar ve gerekçeleri

- **ID:** Yeni kalıcı kayıtlar için UUID. Frontend ID'leri string olarak taşıyor; UUID formatı frontend'de engel değil. Demo ID'leri gerçek kayıtlara aktarılmamalı.
- **Para:** `NUMERIC(14,2)`; floating-point kullanılmamalı. Tutar ve para birimi ayrı kolonlarda, para birimi kodu 3 karakter ve izin verilen kodlar kısıtlı olmalı. Birbirinden farklı dövizleri kur dönüşümü olmadan toplamak doğru değil; mevcut özet ekranı her tutarı TRY biçiminde gösterdiği için çoklu döviz toplamı ürün kararı gerektiriyor.
- **Tarih/saat:** Operasyonun başlangıç/bitiş tarihi `DATE`, saatleri `TIME WITHOUT TIME ZONE`; form yerel tarih ve saat gönderiyor ve saat dilimi alanı yok. Türkiye dışına açılım veya UTC anı gereksinimi varsa tarih-saat ve lokasyon saat dilimi kontratı önce belirlenmeli. Denetim zamanları `TIMESTAMPTZ` ve uygulamada UTC olmalı.
- **Silme:** Müşteri, araç, sürücü, alt yüklenici ve lokasyon FK'leri için `ON DELETE RESTRICT`; iş geçmişini kullanan ana kayıtlar fiziksel silinmek yerine arşivlenmeli. Operasyonun çocuk yolcu/hizmet satırları yalnızca operasyonun onaylı fiziksel temizliğinde cascade edilebilir. Operasyon sayfasındaki silme davranışının kalıcı mı, geri alınabilir soft delete mi olacağı karar bekliyor; önerim `deleted_at` ve varsayılan sorgularda filtreleme.
- **Audit:** Her tabloda `created_at` / `updated_at`; güncelleme zamanını entity listener veya servis ortak kuralı sağlamalı. Kimin değiştirdiği henüz kullanıcı/auth modeli olmadığı için eklenmedi.
- **Tekillik:** Müşteri/taşeron kodları opsiyonel ve varsa tekil olabilir; plaka ve yer kısa kodu aktif kayıtlar içinde tekil önerilir. Referans ve operasyon kodu benzersiz olarak varsayılmadı. Vergi no tekilliği ülke/vergi bölgesi kararı olmadan kesinleştirilmemeli.
- **Soft delete:** Master kayıtlarda arşivleme geçmiş operasyon FK'lerini korur. Operasyon için soft delete önerilir; fiyat listesi arşivlenebilir. Bu alanlar frontend modeli değil, veri geçmişini korumaya yönelik tasarım önerisidir.
- **İndeksler:** FK kolonları (`customer_id`, başlangıç/bitiş lokasyonları, araç, sürücü, alt yüklenici) için indeks; operasyon filtreleri için `(status, start_date)`, `(customer_id, start_date)` ve ihtiyaç halinde `(start_date, start_time)`; yolcu/hizmet satırlarında `(operation_id, sort_order)`; fiyat listelerinde `(status, start_date, end_date)`. PostgreSQL FK oluşturulunca referans veren kolon otomatik indekslenmediği için açık indeks gerekli. Ad/notes araması için ancak performans ölçümü sonrası trigram/FTS düşünülmeli.

**Veri sınıflandırması:** Müşteri/taşeron ad, telefon, e-posta ve adresi; sürücü adları; rehber telefonu; yolcu adı, telefon ve özellikle kimlik/pasaport numarası kişisel veri içerir. Frontend'de sağlık verisi (PHI) veya ödeme kartı verisi (PCI) modeli görülmedi. İncelenen backend temelinde alan düzeyinde şifreleme, maskeleme veya kimlik/rol bazlı erişim tanımı yok; veritabanı disk/volume at-rest şifrelemesi de doğrulanmış değil. Gerçek yolcu kimlik bilgileri için saklama süresi, erişim yetkisi, maskeleme ve şifreleme kararı migration öncesi alınmalı.

#### 6. Belirsiz veya kullanıcı kararı gereken konular

1. **Taşeron modunda araç ve sürücü:** Taşeronun kendi plakası/sürücüsü mü gösteriliyor, yoksa seçilmiş CargoFlow aracı ve sürücüsü mü? Mevcut mock, form ve payload eşlemeleri aynı davranışı göstermiyor.
2. **Atama zorunluluğu:** Operasyon ilk oluşturulduğunda araç/sürücü/taşeron seçilmeden "Planlandı" olabilir mi? UI şeması atamaları zorunlu kılmıyor; bu nedenle önerilen FK'ler nullable. Mod bazlı zorunluluk iş akışıyla kararlaştırılmalı.
3. **Fiyat listesi sahipliği ve satırları:** `companyList` tek müşteri/tedarikçi mi, birden fazla firma grubu mu? `prices[]` içindeki fiyatlar hangi hizmet, rota, araç veya sınıfı belirtiyor? Fiyat listesi operasyon oluştururken otomatik uygulanacak mı? Bugünkü frontend bunları tanımlamıyor.
4. **Fatura ve tahsilat:** Fatura/proforma gerçekten bu aşamada kapsamda mı? UI'daki invoice durumu/tutarı şu anda gerçek kayıt değil. Onaylanırsa `invoices`/`invoice_lines` ve gerekiyorsa tahsilat tabloları ayrıca tasarlanmalı.
5. **Tarihsel snapshot:** Müşteri/araç/yer adı veya fiyat sonradan değişince eski operasyon listesi güncel ad/fiyatı mı göstermeli, yoksa oluşturulduğu andaki snapshot mı? FK tek başına tarihsel görünen değeri sabitlemez.
6. **Sürücü verisi:** Telefon alanı ve sürücü detayları kalıcı master dataya eklenecek mi? Formdaki `driverPhone`/`driverPayment` payload'da kullanılmıyor.
7. **Veri silme ve arşiv:** Kullanıcı silinen operasyonu geri yükleyebilmeli mi, yasal/muhasebe saklama süresi nedir? Soft delete önerisi bu politikanın yerine geçmiyor.
8. **Çoklu para birimi:** TRY/USD/EUR değerleri operasyon, taşeron, ek hizmet ve komisyon için bağımsız. Özetlerde döviz bazında toplama mı, kur tablosu ve işlem anı kuru mu kullanılmalı?
9. **Operasyon çeşitleri ve rotalar:** Tur/günlük kiralama için tek başlangıç-bitiş yeterli mi, yoksa çoklu durak/rota segmentleri gerekiyor mu? Mevcut form yalnızca tek `stop` serbest metni içeriyor.
10. **Kişisel veri kontrolleri:** Yolcu telefon/kimlik-pasaport verileri gerçek ortamda saklanacak mı ve ne kadar tutulmalı? İncelenen modelde alan düzeyi şifreleme, maskeleme veya erişim kontrolü tanımlı değil; mevcut PostgreSQL/Docker ayarlarında at-rest şifreleme doğrulanmış değil.

#### 7. Önerilen migration sırası

1. **V1 — Ana kayıtlar:** `customers`, `subcontractors`, `drivers`, `vehicles`, `locations`; UUID PK, ortak zaman damgaları, kararlaştırılmış nullable/unique kısıtları ve aktif kayıtlara yönelik indeksler.
2. **V2 — Operasyonlar:** `operations`; müşteri ve iki lokasyon FK'leri zorunlu, atama FK'leri politika netleşene kadar nullable, `mode`/tutar/para birimi ve tarih kısıtları.
3. **V3 — Operasyon child kayıtları:** `operation_passengers`, `operation_extra_services`; operation FK, sıra alanı ve gerekli FK/indeksler.
4. **V4 — Fiyat listeleri:** Sahiplik modeli ve fiyat satırlarının anlamı kararlaştırıldıktan sonra `price_lists`, `price_list_items` ve ilişki kısıtları. Operasyona uygulanma/snapshot ihtiyacı bu migration'dan önce karara bağlanmalı.
5. **V5 — İleri kapsam (yalnızca onay sonrası):** Fatura/proforma/tahsilat, fiyat uygulama geçmişi, alt yükleniciye ait araç/sürücü bağlantıları veya audit aktörü. Bunlar mevcut UI'nın kesinleştirdiği gereksinimler değildir.

**Onay kapısı:** Bu tasarım yalnızca öneridir. Entity, repository, service, controller veya SQL migration yazılmadı. Tasarım onaylanmadan implementasyona geçilmemeli.

---

## 📅 Son Güncelleme
**Tarih:** 2026-12-03  
**Güncellenen Dosya:** `memory-bank/01-project-architecture.md`

---

## ✅ Tamamlanan Görevler (Completed Tasks)

### [2026-12-03] API Architecture Documentation Added
**Dosya:** `memory-bank/01-project-architecture.md`  
**Eklenen İçerik:**
- **API Structure:** `src/lib/api.ts` konfigürasyonu, Axios interceptors açıklaması
- **Configuration Files:** Tüm proje config dosyaları (tsconfig, vite, eslint, env)
- **Development Goals:** Backend hazır/belirsiz durumlarına göre koşullu hedefler
- **Important Migration Notes:** 4 önemli nokta belirlendi:
  1. ✅ Backend Varlığını Doğrulama
  2. ✅ State Separation (TanStack Query + Zustand)
  3. ✅ Progress Tracking (`progress.md` dosyasını güncelleme)
  4. ✅ Memory Bank Update (değişiklik sonrası memory bank'ı güncelle)
- **Environment Variables Pattern:** `.env` ve `vite.config.ts` entegrasyonu
- **API Error Handling Pattern:** Axios interceptor ile global hata yönetimi

**Neden Önemli?**
Bu dokümantasyon, projenin API mimarisini, backend durum belirsizliğinin nasıl yönetileceğini ve state management stratejilerini açıkça tanımlıyor. Gelecek geliştiriciler için referans niteliğinde.

---

## 🚧 Devam Eden Görevler (In Progress)

### [BEKLİYOR] Backend API Geliştirme
- ✅ Dokümantasyon tamamlandı
- ⏳ Mock data → gerçek API geçiş stratejisi hazırlanacak
- ⏱️ Tahmini Bitiş: Backend devreye alındığında

---

## ❌ iptal Eden Görevler (Cancelled/Deprioritized)

### [Bekleme] Geliştirme Hedefleri - Eski Liste
**Eski İçerik (162-172 satırları arası):**
```markdown
## Geliştirme Hedefleri (To-Do)

### Backend Hazırsa:
- ⏳ Mock data'ları gerçek API'ye taşıma
- TanStack Query ile server state entegrasyonu
- Axios interceptor'lara real auth headers ekleme

### Şimdilik (Backend Belirsiz):
- ✅ Mevcut frontend'i koruyarak geliştirme
- ⚠️ Mock data kullanma ama gerçek API çağrılarına hazır ol
- 📝 Progress tracking için `progress.md` dosyasını güncelle
- 🎨 UI/UX iyileştirmeleri (mock data ile bile)
```

**Geri Alım Sebebi:**
- Artık ayrı "Backend Hazırsa / Şimdilik" bölümlerine bölünmüş durumda.
- Eski liste 162 satırda kalmış, yeni içerik daha sonra eklenecekti ama gereksiz tekrar oluştu.
- Dosya temizlenirken bu bölüm kaldırıldı.

---

## 📊 Mevcut Sistem Durumu

### Backend Durumu: **BELİRİZ** ⚠️
- Frontend mevcut durumda çalışıyor (mock data ile)
- Gerçek API endpoint'leri henüz aktif değil veya placeholder durumda
- `VITE_API_BASE_URL=http://localhost:3001/api` kullanılıyor ama backend belirsiz

### State Management: **TanStack Query + Zustand** ✅
| Kategori | Teknologi | Kullanım Alanı |
|----------|-----------|------------------|
| Server State | TanStack Query | API cache, dashboard listesi, fetch optimizasyonu |
| Client State | Zustand | Form state, UI durumları (modal open/close), local storage persist |

### Migration Priority (En Önemli 4 Şey):
1. ✅ Backend varlığını doğru şekilde doğrulama
2. ✅ Server/client state karışıklığını önleme
3. ✅ Her iş bitiminde progress.md güncelleme
4. ✅ Değişiklik sonrası memory bank'ı güncelleme

---

## 📂 Related Memory Bank Files

| Dosya | Açıklama | Son Güncelleme |
|-------|-----------|-----------------|
| `memory-bank/01-project-architecture.md` | API mimarisi ve dokümantasyon | 2026-12-03 |
| `progress.md` | Progress tracking log | 2026-12-03 (yeni) |

**Not:** İleride yeni önemli özellikler eklenirse `01-project-architecture.md` dosyasının ilgili bölümü güncellenebilir.

---

## 📝 Yorumlar / Notlar

- Dosya düzenleme sırasında editor sync sorunları yaşandı (line mismatch).
- **Çözüm:** `insert_line` komutu kullanarak line 227'den sonra içerik eklendi.
- Daha sonra gereksiz tekrarlar temizlendi, dosya 226 satır ile bitiş yapıldı.

---

**Son Kontrol:** ✅ Dosya bütünlüğü doğrulandı, API architecture dokümantasyonu doğru eklendi.

## Aşama 3 — V1 migration + customers CRUD

### Kapsam
- V1 migration yalnızca `customers`, `subcontractors`, `drivers`, `vehicles`, `locations` tablolarını oluşturur; FK eklemez.
- Beş tablo için UUID tabanlı JPA entity ve arşivlenmiş kayıtları dışlayan repository metotları eklendi.
- Yalnızca customers için GET liste, GET ID, POST, PUT ve soft-delete DELETE uçları eklendi. Başarı ve hata yanıtlarında mevcut `ApiResponse` / `ApiErrorResponse` kullanıldı.
- `MasterDataEntity` içindeki JPA persist/update callback'leri `created_at` ve `updated_at` değerlerini uygulama katmanında yönetir.
- Frontend, `application.properties`, Compose ve V2 kapsamı değiştirilmedi.

### Dosyalar
- Migration: `backend/src/main/resources/db/migration/V1__create_master_tables.sql`
- Entity/audit temeli: `backend/src/main/java/com/cargoflow/backend/masterdata/entity/MasterDataEntity.java`
- Entity'ler: `Customer.java`, `Subcontractor.java`, `Driver.java`, `Vehicle.java`, `Location.java` (`masterdata/entity/`)
- Repository'ler: `CustomerRepository.java`, `SubcontractorRepository.java`, `DriverRepository.java`, `VehicleRepository.java`, `LocationRepository.java` (`masterdata/repository/`)
- Customers DTO/service/controller: `CustomerRequest.java`, `CustomerResponse.java`, `CustomerService.java`, `CustomerController.java` (`backend/src/main/java/com/cargoflow/backend/customers/`)
- Hata yanıtı: `backend/src/main/java/com/cargoflow/backend/api/ApiExceptionHandler.java`
- Test: `backend/src/test/java/com/cargoflow/backend/customers/CustomerControllerIntegrationTests.java`
- Kullanım notları: `backend/README.md`

### Migration ve entity gerekçeleri
- `customers` - operasyonlarda referans verilecek müşteri temel alanlarını ve audit/arşiv zamanlarını saklar; opsiyonel, dolu kod aktif kayıtlar içinde unique.
- `subcontractors` - müşteriyle aynı iletişim/vergi alanlarını sağlayıcı kaydı olarak saklar; bu aşamada müşteri/operasyon FK'si yoktur.
- `drivers` - zorunlu ad/soyad ve ortak audit/arşiv alanlarını tutar; henüz araç veya operasyon ilişkisi kurulmaz.
- `vehicles` - plaka/tür ve mevcut araç yönetim alanlarını tutar; aktif plaka unique, yıl/koltuk sayısı `SMALLINT`.
- `locations` - kod/ad, adres, yer türü ve koordinatları saklar; aktif kod benzersizliği `lower(btrim(code))` ile normalize edilir.
- Ortak `MasterDataEntity`, UUID ve audit/arşiv alanlarını tek yerde tanımlar; JPA callback'leri `updated_at` alanını persist/update anında günceller.

### Doğrulama
- `backend\mvnw.cmd clean test` - başarılı, 3 test / 0 başarısızlık; yeni iki customers entegrasyon testi H2 `test` profiliyle geçti.
- `backend\mvnw.cmd package -DskipTests` - başarılı.
- `docker compose config --quiet` - başarılı.
- `docker compose up -d --build` - başarılı; PostgreSQL healthy ve backend çalışıyor.
- `http://localhost:3000/actuator/health` - `UP`.
- PostgreSQL `flyway_schema_history` - `1|create master tables|true`; V1 başarıyla uygulanmış. `/api/customers` canlı liste çağrısı `{ "success": true, "data": [] }` döndürdü.

### Açık kararlar
- `tax_number` şu an unique değil; ülke/vergi bölgesi ve aynı numaranın müşteri/taşeron arasında paylaşılma kuralları belirlenince tekillik kararı verilmeli.
- `vehicles.seat_count = 0` değerinin gerçek bir kapasite mi yoksa "bilinmiyor" mu ifade ettiği net değil; kolon nullable bırakıldı ve sıfır için check eklenmedi.
- `locations.code` için aktif kayıt bazında büyük/küçük harf duyarsız, baş/son boşlukları yok sayan unique indeks uygulandı. Saklanan kodun da canonical biçime dönüştürülmesi gerekip gerekmediği ürün kararıdır.
- V2 ve operations/child/price-list tabloları bu aşamaya dahil edilmedi.

## Aşama 3b — V2 operations (migration + entity + repository)

### Dosyalar
- Eklendi: `backend/src/main/resources/db/migration/V2__create_operations.sql`
- Eklendi: `backend/src/main/java/com/cargoflow/backend/operations/entity/Operation.java`
- Eklendi: `backend/src/main/java/com/cargoflow/backend/operations/repository/OperationRepository.java`
- Eklendi: `backend/src/test/java/com/cargoflow/backend/operations/OperationRepositoryIntegrationTests.java`
- Test fixture kurulumu için zorunlu alan constructor'ları eklendi: `masterdata/entity/Location.java`, `Subcontractor.java`, `Vehicle.java`.
- V1 migration'ı değiştirilmedi. Controller/service/DTO, frontend, `application.properties` ve `compose.yaml` değiştirilmedi.

### DB kısıtları ve gerekçeleri
- Customer, başlangıç/bitiş lokasyonu, araç, sürücü ve taşeron FK'leri `ON DELETE RESTRICT`: kullanılan master kayıtların fiziksel silinmesi operasyon geçmişini bozmamalı.
- Mod CHECK: `subcontractor` modunda yalnızca taşeron ilişkisi zorunlu ve araç/sürücü yasak; `vehicle` modunda taşeron yasak, araç/sürücü ataması nullable.
- Tarih/saat CHECK: bitiş tarihi başlangıçtan önce olamaz; aynı tarihte bitiş saati başlangıç saatinden önce olamaz.
- Tutar CHECK'leri: taşeron, satış ve komisyon tutarları negatif olamaz.
- Currency CHECK'leri: para birimleri yalnızca TRY/USD/EUR olabilir; satış para birimi NOT NULL ve varsayılan TRY.
- Payment/status/flight CHECK'leri: ödeme, durum ve uçuş yönü enum değerlerinin veritabanında tanımlı sözleşme dışına çıkmasını engeller.
- FK ve filtre indeksleri: ilişki kontrollerini ve aktif operasyon listeleme/müşteri-tarih sorgularını destekler.
- Entity, UUID ve kendi `created_at`/`updated_at` audit callback'lerini taşır; soft delete `deleted_at` üzerinden yapılır.
- H2'nin oluşturduğu test şemasında aynı CHECK'lerin uygulanması için entity üzerinde Hibernate `@Check` kullanıldı.

### Doğrulama
- `backend\mvnw.cmd clean test` - başarılı, **8 test / 0 başarısızlık**; bunların 5'i `OperationRepositoryIntegrationTests`.
- `backend\mvnw.cmd package -DskipTests` - başarılı.
- `docker compose config --quiet` - başarılı.
- `docker compose up -d --build` - başarılı; PostgreSQL healthy ve backend çalışıyor.
- `/actuator/health` - `UP`.
- PostgreSQL `flyway_schema_history` - `2|create operations|true`.

### Açık kararlar
- Enum'lar `@Enumerated(EnumType.STRING)` ile saklanıyor ve ayrıca migration DB CHECK'leri ile kısıtlanıyor. `mode` ve `flight_direction` enum sabitleri, istenen veritabanı değerleriyle birebir uyuşması için küçük harfli.
- `flight_direction` değerleri `arrival`/`departure`; frontend sözleşmesindeki yön değerleriyle aynı kabul edildi.
- `CURRENT` = Cari ve `CASH` = Peşin eşlemesi kullanıcı tanımına göre uygulandı; iş anlamı onaylanmalı.
- `subcontractor` modunda araç ve sürücünün daima null olması kuralı uygulanıyor; taşeronun kendi aracı/sürücüsü bu V2 modelinde tutulmuyor.
- Mevcut genel SpringBootTest H2 bağlamı, V1 `vehicles.year` sütun adı nedeniyle zararsız DDL uyarısı veriyor; V2 repository testinde yalnızca test sınıfına özel `NON_KEYWORDS=YEAR` ayarı kullanıldı. V1 entity/migration kapsamı genişletilmedi.