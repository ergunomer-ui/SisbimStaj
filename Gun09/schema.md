# Gün 09 — Mini Maestro İlişkisel Şema

## Tablolar ve İlişkiler
- **Customers** (`Id` PK): Müşteri kayıtları (`Name`, `Email` UNIQUE, `CreatedAt`).
- **Projects** (`Id` PK, `CustomerId` FK -> `Customers.Id`): Müşteriye bağlı projeler (`Title`, `Status`, `Budget`).
- **Tasks** (`Id` PK, `ProjectId` FK -> `Projects.Id`): Projeye bağlı görevler (`Title`, `IsCompleted`, `DueDate` NULL).

## İlişki Tipleri ve Kısıtlamalar
- `Customers -> Projects`: Bire-çok (1-N).
- `Projects -> Tasks`: Bire-çok (1-N).
- `ON DELETE CASCADE`: Üst kayıt silindiğinde bağlı alt kayıtlar da silinir (yalnızca `PRAGMA foreign_keys = ON;` aktifken).
- `NULL` kullanımı: `Tasks.DueDate` bilinmeyen/atanmamış son tarihi temsil eder; `IS NULL` ile filtrelenir.
