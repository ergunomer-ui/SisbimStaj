# Gün 16 — Git İş Akışı ve Kod Kalitesi (`feature/task-priority`)

Bu çalışmada `feature/task-priority` dalı üzerinde görev önceliği (`Düşük` / `Orta` / `Yüksek`) özelliği eklendi, servis ve filtre mantığı sadeleştirildi ve Pull Request (PR) için kod iyileştirmeleri dokümante edildi.

## Yapılan Değişiklikler
- **Veritabanı ve API (`Program.cs`):** `Tasks` tablosuna `Oncelik` alanı (`DEFAULT 'Orta'`) ve otomatik şema kontrolü (`PRAGMA table_info(Tasks)`) eklendi; `GET /api/tasks`, `POST /api/tasks` ve `PATCH /api/tasks/{id}/priority` uç noktaları güncellendi.
- **Frontend Servis ve Arayüz (`apiClient.js`, `tasksApi.js`, `TaskSection.jsx`, `App.jsx`):** Görev oluşturma ve güncelleme akışlarına `Düşük` / `Orta` / `Yüksek` öncelik seçimi ve **Öncelik Filtresi** eklendi.

## PR Kod İyileştirmeleri (En Az 3 İyileştirme)
1. **Merkezi HTTP İstemcisi (`src/services/apiClient.js`):** Tekrarlayan `fetch`, `Content-Type` başlığı, JSON hata ayrıştırma ve ağ hatası yakalama mantığı `requestJson` yardımcı fonksiyonunda toplandı.
2. **Filtreleme Mantığının Ayrıştırılması (`src/components/TaskSection.jsx`):** Proje, durum ve öncelik filtre koşullarını değerlendiren `matchesTaskFilters` yardımcı fonksiyonu bileşen render akışından ayrılarak okunabilirlik artırıldı.
3. **Tutarlı İsimlendirme ve Güvenli Kolon Kontrolü (`TaskSection.jsx`, `Program.cs`):** Yerel form state'leri (`title`, `status`, `priority`) daha net adlandırıldı; `Oncelik` validasyonu (`allowedPriorities`) ve mevcut SQLite tabloları için güvenli kolon ekleme kontrolü eklendi.

## Teslim Kontrol Listesi
- [x] `feature/task-priority` dalında görev önceliği eklendi
- [x] En az 3 kod iyileştirmesi PR açıklamasında belirtildi
- [x] `Gun16/README.md` güncellendi
