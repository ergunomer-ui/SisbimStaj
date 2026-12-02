PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS Customers (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    Email TEXT NOT NULL UNIQUE,
    CreatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Projects (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    CustomerId INTEGER NOT NULL,
    Title TEXT NOT NULL,
    Status TEXT NOT NULL DEFAULT 'Active',
    Budget REAL NOT NULL DEFAULT 0,
    FOREIGN KEY (CustomerId) REFERENCES Customers(Id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Tasks (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    ProjectId INTEGER NOT NULL,
    Title TEXT NOT NULL,
    IsCompleted INTEGER NOT NULL DEFAULT 0,
    DueDate TEXT NULL,
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id) ON DELETE CASCADE
);

INSERT INTO Customers (Name, Email) VALUES
    ('Ahmet Yılmaz', 'ahmet@yilmaz.com'),
    ('Ayşe Demir', 'ayse@demir.com'),
    ('Mehmet Kaya', 'mehmet@kaya.com');

INSERT INTO Projects (CustomerId, Title, Status, Budget) VALUES
    (1, 'E-Ticaret Paneli', 'Active', 45000),
    (1, 'Stok Entegrasyonu', 'Planned', 30000),
    (2, 'Kurumsal Web Sitesi', 'Active', 25000);

INSERT INTO Tasks (ProjectId, Title, IsCompleted, DueDate) VALUES
    (1, 'Veritabanı şemasını oluştur', 1, '2026-12-05'),
    (1, 'CRUD endpoint testlerini yaz', 0, '2026-12-10'),
    (2, 'API sözleşmesini netleştir', 0, NULL),
    (3, 'Tasarım taslağını onayla', 0, '2026-12-12');
