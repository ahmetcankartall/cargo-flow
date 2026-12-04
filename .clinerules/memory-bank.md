# .clinerules - Memory Bank Kullanım Kuralları

## Genel Bilgi

Bu dosya, CargoFlow projesinde Cline için **memory-bank sistemi** kullanım kuralarını içerir. Cline'in hafızayı nasıl okuyacağını ve güncelleyeceğini burada tanımlanmıştır.

## Hafıza Okuma Kuralı (Önemli!)

### Her Yeni Görev Başında:

Cline, her yeni görev başlangıcında aşağıdaki dosyaları **okumalı** ve mevcut bağlamı hafızasına aktarmalıdır:

1. `memory-bank/00-tech-stack.md` - Teknoloji yığını kısıtlamaları
2. `memory-bank/01-project-architecture.md` - Proje yapısı ve sayfalar
3. `memory-bank/02-ui-components.md` - Component pattern'ları
4. `memory-bank/03-state-management.md` - Zustand kullanım pattern'ı
5. `memory-bank/04-data-models.md` - Schema ve validation yapılandırması
6. `memory-bank/05-api-structure.md` - API konfigürasyonu

### Nasıl Kullanılır:

Cline, her görevde önce bu dosyaları okuyarak şu bilgileri hatırlamalıdır:

- ✅ Hangi teknolojiler kullanılıyor
- ✅ Mevcut proje yapısı ve sayfalar
- ✅ Component pattern'ları ve best practices
- ✅ State management yaklaşımı (Zustand)
- ✅ Schema ve validation pattern'ları
- ✅ API endpoint yapılandırması
- ⚠️ Backend henüz yok (mock data kullanılıyor)

## Hafıza Güncelleme Kuralı

### Önemli Değişikliklerden Sonra:

Cline, aşağıdaki durumlarda hafızayı **güncellemeli**:

1. ✅ Yeni component eklendiğinde
2. ✅ Yeni state management pattern geliştirildiğinde
3. ✅ Yeni API endpoint tanıtıldığında
4. ✅ Schema değişiklikleri yapıldığında
5. ✅ Proje yapısında önemli değişiklik olduğunda

### Güncelleme Yöntemi:

```bash
# memory-bank/ klasöründeki ilgili dosyayı güncelle
# Varsa yeni bir dosya ekle (örn: memory-bank/06-changes-2026-12-03.md)
```

## Kullanım Pattern'ı

### Her Görev İçin Akış:

```
1. Hafıza Dosyalarını Oku (memory-bank/*.md)
2. Mevcut Bağlamı Anla (tech stack, pattern'lar, kısıtlamalar)
3. Görevi Tamamla
4. Önemli Değişiklik Yaptıysa → Hafızayı Güncelle
```

### Dosya Yolları:

- Tüm dosyaların konumu: `c:\Users\ahmet\OneDrive\Desktop\cargo-flow\memory-bank\`

## Memory Bank İçerik Özeti

| Dosya | İçerik | Kullanım Alanı |
|-------|--------|----------------|
| 00-tech-stack.md | Teknoloji yığını ve paketler | Her görevde kontrol et |
| 01-project-architecture.md | Proje yapısı, sayfalar, features | Yeni sayfa/component ekleme |
| 02-ui-components.md | Component pattern'ları | UI geliştirme |
| 03-state-management.md | Zustand stores | State yönetimi |
| 04-data-models.md | Schema ve validation | Data models |
| 05-api-structure.md | API yapılandırması | API endpoint'leri |

## Kısıtlamalar (Important!)

⚠️ **ASLA** şunları yapma:
- ❌ Mevcut kodlara dokunma (src/ içindeki dosyaları)
- ❌ Yeni bağımlılık yükleme (npm install)
- ❌ Backend oluşturma (backend yok)
- ✅ Sadece memory-bank sistemini kullan ve koru

## Hafıza Okuma Fonksiyonu

Cline, hafızayı şu şekilde okumalı:

```typescript
// Pseudo-code - Nasıl çalışması gerekirenin gösterimi:

function readMemoryBank(): {
  techStack: string; // Hangi teknolojiler var
  architecture: any; // Proje yapısı
  uiPattern: any;    // Component pattern'ları
  stateManagement: string;  // Zustand yapılandırması
  dataModels: object; // Schema definition'leri
  apiStructure: object; // API endpoint'leri
}

// Her yeni görevde readMemoryBank() çağrılmalı
```

## Notlar

- Memory-bank dosyaları **okuma amaçlı** - asla src/ kodlarına dokunma
- Backend henüz yok, mock data kullanılıyor
- Tüm değişiklikler hafıza güncellemeleri için memory-bank dosyalarına yazılıp kaydedilecek