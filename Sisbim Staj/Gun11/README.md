#  React ve Vite Başlangıcı (`mini-maestro-ui`)

Bu çalışmada **Vite + React** kullanılarak sade siyah-beyaz tasarım diliyle bileşen tabanlı bir müşteri paneli arayüzü oluşturuldu.

## Klasör ve Bileşen Yapısı
- `src/components/PageTitle.jsx` — Sayfa başlığı ve alt açıklama (`props`: `title`, `subtitle`)
- `src/components/StatusBadge.jsx` — Müşteri durum rozeti (`props`: `status`)
- `src/components/Header.jsx` — Üst bilgi çubuğu (`props`: `brandName`, `activeSection`)
- `src/components/Sidebar.jsx` — Sol menü gezinmesi (`props`: `menuItems`, `selectedMenu`, `onSelectMenu`)
- `src/components/DashboardCard.jsx` — Özet metrik kartı (`props`: `label`, `value`, `hint`)
- `src/components/CustomerList.jsx` — Müşteri tablosu ve durum değiştirme aksiyonu (`props`: `customers`, `onToggleStatus`)
- `src/App.jsx` — `useState` ile menü ve müşteri durum (`Aktif` / `Pasif`) yönetimi

## JSX ile Klasik HTML Arasındaki Farklar
- **Tek kök eleman:** Bileşenler tek bir kapsayıcı (`<div>...</div>`) veya Fragment (`<>...</>`) döndürür.
- **`className` ve `htmlFor`:** JavaScript ayrılmış kelimeleri (`class`, `for`) yerine `className` ve `htmlFor` kullanılır.
- **Süslü parantez `{}` ifadeleri:** Değişkenler, koşullar ve `.map()` listeleri `{}` içinde değerlendirilir.
- **Olay adları:** `onclick` yerine `onClick` kullanılır ve fonksiyon referansı verilir.
- **Kapanan etiketler:** Tekil etiketler JSX içinde geçerli sözdizimiyle kapatılır.

## Çalıştırma
1. `cd mini-maestro-ui`
2. `npm install`
3. `npm run dev`
