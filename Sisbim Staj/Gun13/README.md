#  React + API Entegrasyonu (`mini-maestro-ui` + `MiniMaestroApi` + SQLite)

Bu çalışmada sabit müşteri listesi kaldırılarak `mini-maestro-ui` arayüzü, `http://localhost:5000` üzerinde çalışan ASP.NET Core Minimal API ve SQLite (`MiniMaestro.db`) veritabanı ile bütünleştirildi.

## Yapılan Çalışmalar
- **Backend (ASP.NET Core + SQLite + CORS):** `MiniMaestro.db` içinde `Customers` tablosunu oluşturan, `http://localhost:5173` ve `http://127.0.0.1:5173` kökenlerine CORS izni veren `GET /api/customers` ve `POST /api/customers` uç noktaları hazırlandı.
- **Servis Katmanı (`src/services/customerApi.js`):** `fetch` (`Promise`) ve `async/await` ile `getCustomers` ve `createCustomer` fonksiyonları yazıldı; `response.ok` ve ağ hataları (`TypeError`) anlaşılır mesajlara dönüştürüldü.
- **Arayüz (`src/App.jsx`, `src/components/CustomerForm.jsx`, `src/index.css`):** `useEffect` ile açılışta müşteri listesi çekildi; yükleme göstergesi (`.loading-box`), kayıt gönderim durumu (`isSubmitting`) ve sunucu kapalıyken hata banner'ı (`.error-banner` + **Tekrar Dene**) eklendi.

## Network Sekmesi İncelemesi
- **GET `/api/customers`:** Sayfa yenilendiğinde `200` durum koduyla SQLite kayıtlarının JSON dizisi olarak döndüğü doğrulandı.
- **POST `/api/customers`:** Yeni müşteri eklendiğinde istek gövdesinin JSON olarak gönderildiği, `201` yanıtıyla yeni kaydın döndüğü ve sayfa yenilendiğinde SQLite'ta kalıcı kaldığı kontrol edildi.
- **API Kapalıyken:** Sunucu durdurulduğunda isteklerin ağ hatasına düştüğü ve arayüzde anlaşılır hata mesajının göründüğü doğrulandı.

## Çalıştırma
1. API için (`Gun13\MiniMaestroApi\MiniMaestroApi`): `dotnet run --urls "http://localhost:5000"`
2. Frontend için (`Gun13\mini-maestro-ui`): `npm install` ve `npm run dev`
