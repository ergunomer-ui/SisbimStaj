# React State ve Formlar (`mini-maestro-ui`)

Bu çalışmada `mini-maestro-ui` uygulamasına kontrollü form yönetimi, boş alan ve e-posta doğrulaması, büyük/küçük harf duyarsız arama ve silme onayı eklendi.

## Yapılan Düzenlemeler
- `src/components/CustomerForm.jsx` — Kontrollü input/select alanları (`useState`), boş alan ve e-posta kontrolü ile hata mesajı gösterimi
- `src/components/CustomerList.jsx` — `.toLocaleLowerCase("tr")` ile büyük/küçük harf duyarsız arama, eşleşme yoksa koşullu boş durum mesajı ve `Evet, Sil / Vazgeç` onayı
- `src/App.jsx` — `customers`, `searchQuery`, `pendingDeleteId` ve `selectedMenu` durumlarının merkezi `useState` yönetimi
- `src/index.css` — Sade siyah-beyaz (`#ffffff`, `#111111`, `#d4d4d4`) form, arama çubuğu ve tablo stilleri

## State Nasıl Çalışır?
`useState` bileşenin değişen verilerini tutar ve setter fonksiyonu (`setCustomers`, `setSearchQuery`, `setPendingDeleteId`) çağrıldığında React ilgili arayüzü güncel `state` değerine göre yeniden render eder. Böylece yeni müşteri eklendiğinde, arandığında veya silme onaylandığında liste ve özet kartları sayfa yenilenmeden güncellenir.

## Çalıştırma
1. `cd mini-maestro-ui`
2. `npm install`
3. `npm run dev`
