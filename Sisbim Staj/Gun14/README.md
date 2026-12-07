# Gün 14 — Proje ve Görev Modülü (Müşteri → Proje → Görev)

Bu çalışmada `MiniMaestroApi` (ASP.NET Core Minimal API + SQLite) ve `mini-maestro-ui` (React + Vite) üzerinde **Müşteri → Proje → Görev** hiyerarşik veri akışı, foreign key ilişkileri, dropdown filtreleme ve durum (`Bekliyor` / `Devam Ediyor` / `Tamamlandı`) yönetimi kuruldu.

## Yapılan Çalışmalar
- **Veritabanı ve API (`MiniMaestro.db` & `Program.cs`):** `Customers`, `Projects` (`CustomerId` FK) ve `Tasks` (`ProjectId` FK) tabloları `PRAGMA foreign_keys = ON` ve `ON DELETE CASCADE` ile yapılandırıldı; proje ve görev listeleme/ekleme (`GET`, `POST`) ile durum güncelleme (`PATCH`) uç noktaları eklendi.
- **Servis Katmanı (`src/services/projectsApi.js`, `src/services/tasksApi.js`):** Proje ve görev CRUD/durum istekleri `fetch` ve `async/await` ile yönetildi.
- **Arayüz Bileşenleri (`src/components/ProjectSection.jsx`, `src/components/TaskSection.jsx`, `src/App.jsx`):** Müşteri dropdown filtresi, proje dropdown filtresi, seçili müşteri/projeye göre filtreleme, yeni proje/görev formları ve durum değişim kontrolleri siyah-beyaz tasarım diliyle entegre edildi.

## Kontrol Listesi
- [x] Proje ilişkisi (`CustomerId` FK)
- [x] Görev ilişkisi (`ProjectId` FK)
- [x] FK korunuyor (`PRAGMA foreign_keys = ON` + `ON DELETE CASCADE` + varlık kontrolü)
- [x] Durum değişiyor (`Bekliyor` / `Devam Ediyor` / `Tamamlandı`)
- [x] Filtre çalışıyor (Müşteri ve Proje dropdown filtreleri)
