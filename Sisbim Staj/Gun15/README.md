# Gün 15 — Dashboard ve Kullanıcı Deneyimi (Mini Maestro v1 Demo)

Bu çalışmada **Mini Maestro v1 Demo** için dashboard KPI özet kartları, çoklu filtreleme mekanizmaları, boş kayıt (`empty state`) ekranları ve mobil responsive düzen tamamlandı.

## Yapılan Çalışmalar
- **KPI Özet Kartları (`src/App.jsx`):** Toplam Müşteri, Toplam Proje, Açık Görev (`Bekliyor` / `Devam Ediyor`) ve Tamamlanan Görev (`Tamamlandı`) metrikleri dinamik olarak hesaplandı.
- **Çoklu Filtreleme (`src/components/ProjectSection.jsx`, `src/components/TaskSection.jsx`):** Müşteri filtresi, proje filtresi ve görev durum filtresi (`Tümü` / `Bekliyor` / `Devam Ediyor` / `Tamamlandı`) birlikte çalışacak şekilde yapılandırıldı.
- **Boş Durum ve Mobil Düzen (`src/index.css`):** Filtre veya kayıt bulunamadığında açıklayıcı boş durum ekranı eklendi; `<= 768px` ve `<= 900px` kırılımlarıyla kartlar, filtreler ve formlar mobil cihazlara uyumlu hale getirildi.

## Teslim Kontrol Listesi
- [x] Toplam müşteri, proje, açık ve tamamlanan görev KPI kartları
- [x] En az iki aktif filtre (Proje + Görev Durum + Müşteri filtresi)
- [x] Boş kayıt ekranı (`empty-state`) ve hata/yükleme geri bildirimleri
- [x] Mobil responsive düzen (`@media`)
