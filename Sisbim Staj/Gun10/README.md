#   EF Core ve Kalıcı Müşteri API (MiniMaestroApi)

Bu projede bellek içi veri yapısı yerine **Entity Framework Core + SQLite** entegrasyonu kullanılarak müşteri CRUD işlemleri diske kalıcı hale getirilmiştir.

## Kullanılan Teknolojiler ve Kavramlar
- ASP.NET Core Minimal API (`async/await` endpoint'ler)
- Entity Framework Core (`AppDbContext`, `Customer` entity, Fluent API ile `Unique` e-posta indeksi)
- SQLite (`musteriler.db`) ve EF Core Migrations (`InitialCreate`)
- Girdi doğrulama (`ValidateCustomer` ile uzunluk, e-posta formatı ve mükerrer kayıt kontrolü)

## Kurulum ve Çalıştırma
1. `cd MiniMaestroApi`
2. `dotnet ef database update`
3. `dotnet run`

Uygulama varsayılan olarak `http://localhost:5089` adresinde çalışır.

## API Uçları
- `GET /api/customers` — Tüm müşterileri listeler (`200 OK`)
- `GET /api/customers/{id}` — ID ile müşteri getirir (`200 OK` / `404 Not Found`)
- `POST /api/customers` — Yeni müşteri ekler (`201 Created`)
- `PUT /api/customers/{id}` — Müşteri bilgilerini günceller (`200 OK` / `404 Not Found`)
- `DELETE /api/customers/{id}` — Müşteri kaydını siler (`204 No Content` / `404 Not Found`)

## Kalıcılık Kanıtı
1. `POST /api/customers` isteği ile `{"adSoyad":"Zeynep Yilmaz","eposta":"zeynep@example.com"}` kaydı eklendi (`201 Created`).
2. Sunucu (`Ctrl + C`) durdurulup `dotnet run` ile yeniden başlatıldı.
3. `GET /api/customers` isteği atıldığında kaydın `musteriler.db` dosyasından korunarak geri döndüğü (`200 OK`) doğrulandı.

## Test Edilen 3 Hatalı Veri Senaryosu
1. **Boş/Yetersiz AdSoyad (`400 Bad Request`):** `{"adSoyad":"","eposta":"test1@example.com"}` gönderildiğinde doğrulama hatası döndü.
2. **Geçersiz E-posta Formatı (`400 Bad Request`):** `{"adSoyad":"Ali Kaya","eposta":"gecersiz-mail"}` gönderildiğinde geçersiz e-posta hatası döndü.
3. **Mükerrer E-posta (`409 Conflict`):** Kayıtlı olan `zeynep@example.com` adresiyle tekrar `POST` atıldığında çakışma (`409 Conflict`) yanıtı alındı.
