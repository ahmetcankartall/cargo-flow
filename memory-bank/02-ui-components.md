# CargoFlow - UI Bileşenleri ve Stiller

## Component Pattern'lar

CargoFlow'da component geliştirme için belirli pattern'lar kullanılıyor. Bu dosya mevcut component yapısını ve best practice'leri tanımlıyor.

## Root Components

### App.tsx
Ana uygulama entry point'i. Route tanımları ve ana layout burada olacak.

### main.tsx
React uygulamasının başlangıç noktası:
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

### index.css
Tailwind CSS ile stil tanımları için root CSS dosyası.

## Layout Components

### DashboardLayout.tsx
Ana dashboard layout'u:
- Sidebar (sol)
- Navbar (üst)
- İçerik alanı (main)

Kullanım pattern'ı:
```tsx
<DashboardLayout>
  <Content />
</DashboardLayout>
```