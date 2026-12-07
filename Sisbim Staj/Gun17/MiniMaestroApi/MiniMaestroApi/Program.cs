using Microsoft.Data.Sqlite;
using System.Net.Mail;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:5174")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();
app.UseCors("AllowFrontend");

var dbPath = Path.Combine(app.Environment.ContentRootPath, "MiniMaestro.db");
var connectionString = $"Data Source={dbPath}";

string[] allowedPriorities = ["Düşük", "Orta", "Yüksek"];
string[] allowedStatuses = ["Bekliyor", "Devam Ediyor", "Tamamlandı"];

bool IsValidEmail(string email)
{
    if (string.IsNullOrWhiteSpace(email)) return false;
    try
    {
        var addr = new MailAddress(email.Trim());
        return addr.Address == email.Trim() && addr.Host.Contains('.');
    }
    catch
    {
        return false;
    }
}

async Task<SqliteConnection> OpenDbAsync(string connStr)
{
    var conn = new SqliteConnection(connStr);
    await conn.OpenAsync();
    await using var pragmaCmd = conn.CreateCommand();
    pragmaCmd.CommandText = "PRAGMA foreign_keys = ON;";
    await pragmaCmd.ExecuteNonQueryAsync();
    return conn;
}

async Task EnsureDatabaseAsync(string connStr)
{
    await using var conn = await OpenDbAsync(connStr);
    await using var cmd = conn.CreateCommand();
    cmd.CommandText = """
        CREATE TABLE IF NOT EXISTS Customers (
            Id INTEGER PRIMARY KEY AUTOINCREMENT,
            AdSoyad TEXT NOT NULL,
            Eposta TEXT NOT NULL,
            Durum TEXT NOT NULL DEFAULT 'Aktif'
        );

        CREATE TABLE IF NOT EXISTS Projects (
            Id INTEGER PRIMARY KEY AUTOINCREMENT,
            CustomerId INTEGER NOT NULL,
            Baslik TEXT NOT NULL,
            Durum TEXT NOT NULL DEFAULT 'Bekliyor',
            FOREIGN KEY (CustomerId) REFERENCES Customers(Id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS Tasks (
            Id INTEGER PRIMARY KEY AUTOINCREMENT,
            ProjectId INTEGER NOT NULL,
            Baslik TEXT NOT NULL,
            Durum TEXT NOT NULL DEFAULT 'Bekliyor',
            Oncelik TEXT NOT NULL DEFAULT 'Orta',
            FOREIGN KEY (ProjectId) REFERENCES Projects(Id) ON DELETE CASCADE
        );
        """;
    await cmd.ExecuteNonQueryAsync();

    await using var checkColCmd = conn.CreateCommand();
    checkColCmd.CommandText = "PRAGMA table_info(Tasks);";
    await using var reader = await checkColCmd.ExecuteReaderAsync();
    var hasPriorityColumn = false;
    while (await reader.ReadAsync())
    {
        if (string.Equals(reader.GetString(1), "Oncelik", StringComparison.OrdinalIgnoreCase))
        {
            hasPriorityColumn = true;
            break;
        }
    }

    if (!hasPriorityColumn)
    {
        await using var alterCmd = conn.CreateCommand();
        alterCmd.CommandText = "ALTER TABLE Tasks ADD COLUMN Oncelik TEXT NOT NULL DEFAULT 'Orta';";
        await alterCmd.ExecuteNonQueryAsync();
    }
}

await EnsureDatabaseAsync(connectionString);

app.MapGet("/api/customers", async () =>
{
    await using var conn = await OpenDbAsync(connectionString);
    await using var cmd = conn.CreateCommand();
    cmd.CommandText = "SELECT Id, AdSoyad, Eposta, Durum FROM Customers ORDER BY Id DESC;";
    await using var reader = await cmd.ExecuteReaderAsync();

    var list = new List<object>();
    while (await reader.ReadAsync())
    {
        list.Add(new
        {
            id = reader.GetInt32(0),
            adSoyad = reader.GetString(1),
            eposta = reader.GetString(2),
            durum = reader.GetString(3)
        });
    }

    return Results.Ok(list);
});

app.MapPost("/api/customers", async (CustomerCreateDto input) =>
{
    if (string.IsNullOrWhiteSpace(input.AdSoyad) || string.IsNullOrWhiteSpace(input.Eposta))
        return Results.BadRequest(new { message = "Ad soyad ve e-posta zorunludur." });

    if (!IsValidEmail(input.Eposta))
        return Results.BadRequest(new { message = "Geçerli bir e-posta adresi giriniz." });

    await using var conn = await OpenDbAsync(connectionString);
    await using var cmd = conn.CreateCommand();
    cmd.CommandText = """
        INSERT INTO Customers (AdSoyad, Eposta, Durum)
        VALUES ($adSoyad, $eposta, $durum);
        SELECT last_insert_rowid();
        """;
    cmd.Parameters.AddWithValue("$adSoyad", input.AdSoyad.Trim());
    cmd.Parameters.AddWithValue("$eposta", input.Eposta.Trim());
    cmd.Parameters.AddWithValue("$durum", string.IsNullOrWhiteSpace(input.Durum) ? "Aktif" : input.Durum.Trim());

    var newId = Convert.ToInt32(await cmd.ExecuteScalarAsync());
    return Results.Created($"/api/customers/{newId}", new
    {
        id = newId,
        adSoyad = input.AdSoyad.Trim(),
        eposta = input.Eposta.Trim(),
        durum = string.IsNullOrWhiteSpace(input.Durum) ? "Aktif" : input.Durum.Trim()
    });
});

app.MapDelete("/api/customers/{id:int}", async (int id) =>
{
    await using var conn = await OpenDbAsync(connectionString);
    await using var cmd = conn.CreateCommand();
    cmd.CommandText = "DELETE FROM Customers WHERE Id = $id;";
    cmd.Parameters.AddWithValue("$id", id);

    var affected = await cmd.ExecuteNonQueryAsync();
    if (affected == 0)
        return Results.NotFound(new { message = "Müşteri bulunamadı." });

    return Results.Ok(new { id, deleted = true });
});

app.MapGet("/api/projects", async (int? customerId) =>
{
    await using var conn = await OpenDbAsync(connectionString);
    await using var cmd = conn.CreateCommand();
    if (customerId.HasValue)
    {
        cmd.CommandText = "SELECT Id, CustomerId, Baslik, Durum FROM Projects WHERE CustomerId = $cid ORDER BY Id DESC;";
        cmd.Parameters.AddWithValue("$cid", customerId.Value);
    }
    else
    {
        cmd.CommandText = "SELECT Id, CustomerId, Baslik, Durum FROM Projects ORDER BY Id DESC;";
    }

    await using var reader = await cmd.ExecuteReaderAsync();
    var list = new List<object>();
    while (await reader.ReadAsync())
    {
        list.Add(new
        {
            id = reader.GetInt32(0),
            customerId = reader.GetInt32(1),
            baslik = reader.GetString(2),
            durum = reader.GetString(3)
        });
    }

    return Results.Ok(list);
});

app.MapPost("/api/projects", async (ProjectCreateDto input) =>
{
    if (string.IsNullOrWhiteSpace(input.Baslik))
        return Results.BadRequest(new { message = "Proje başlığı zorunludur." });

    await using var conn = await OpenDbAsync(connectionString);
    await using var checkCmd = conn.CreateCommand();
    checkCmd.CommandText = "SELECT COUNT(1) FROM Customers WHERE Id = $cid;";
    checkCmd.Parameters.AddWithValue("$cid", input.CustomerId);
    var exists = Convert.ToInt32(await checkCmd.ExecuteScalarAsync()) > 0;
    if (!exists)
        return Results.BadRequest(new { message = "Geçerli bir müşteri seçilmelidir." });

    var status = allowedStatuses.Contains(input.Durum) ? input.Durum : "Bekliyor";
    await using var cmd = conn.CreateCommand();
    cmd.CommandText = """
        INSERT INTO Projects (CustomerId, Baslik, Durum)
        VALUES ($cid, $baslik, $durum);
        SELECT last_insert_rowid();
        """;
    cmd.Parameters.AddWithValue("$cid", input.CustomerId);
    cmd.Parameters.AddWithValue("$baslik", input.Baslik.Trim());
    cmd.Parameters.AddWithValue("$durum", status);

    var newId = Convert.ToInt32(await cmd.ExecuteScalarAsync());
    return Results.Created($"/api/projects/{newId}", new
    {
        id = newId,
        customerId = input.CustomerId,
        baslik = input.Baslik.Trim(),
        durum = status
    });
});

app.MapPatch("/api/projects/{id:int}/status", async (int id, StatusUpdateDto input) =>
{
    if (!allowedStatuses.Contains(input.Durum))
        return Results.BadRequest(new { message = "Geçersiz proje durumu." });

    await using var conn = await OpenDbAsync(connectionString);
    await using var cmd = conn.CreateCommand();
    cmd.CommandText = "UPDATE Projects SET Durum = $durum WHERE Id = $id;";
    cmd.Parameters.AddWithValue("$durum", input.Durum);
    cmd.Parameters.AddWithValue("$id", id);

    var affected = await cmd.ExecuteNonQueryAsync();
    if (affected == 0)
        return Results.NotFound(new { message = "Proje bulunamadı." });

    return Results.Ok(new { id, durum = input.Durum });
});

app.MapGet("/api/tasks", async (int? projectId) =>
{
    await using var conn = await OpenDbAsync(connectionString);
    await using var cmd = conn.CreateCommand();
    if (projectId.HasValue)
    {
        cmd.CommandText = "SELECT Id, ProjectId, Baslik, Durum, Oncelik FROM Tasks WHERE ProjectId = $pid ORDER BY Id DESC;";
        cmd.Parameters.AddWithValue("$pid", projectId.Value);
    }
    else
    {
        cmd.CommandText = "SELECT Id, ProjectId, Baslik, Durum, Oncelik FROM Tasks ORDER BY Id DESC;";
    }

    await using var reader = await cmd.ExecuteReaderAsync();
    var list = new List<object>();
    while (await reader.ReadAsync())
    {
        list.Add(new
        {
            id = reader.GetInt32(0),
            projectId = reader.GetInt32(1),
            baslik = reader.GetString(2),
            durum = reader.GetString(3),
            oncelik = reader.IsDBNull(4) ? "Orta" : reader.GetString(4)
        });
    }

    return Results.Ok(list);
});

app.MapPost("/api/tasks", async (TaskCreateDto input) =>
{
    if (string.IsNullOrWhiteSpace(input.Baslik))
        return Results.BadRequest(new { message = "Görev başlığı zorunludur." });

    await using var conn = await OpenDbAsync(connectionString);
    await using var checkCmd = conn.CreateCommand();
    checkCmd.CommandText = "SELECT COUNT(1) FROM Projects WHERE Id = $pid;";
    checkCmd.Parameters.AddWithValue("$pid", input.ProjectId);
    var exists = Convert.ToInt32(await checkCmd.ExecuteScalarAsync()) > 0;
    if (!exists)
        return Results.BadRequest(new { message = "Geçerli bir proje seçilmelidir." });

    var status = allowedStatuses.Contains(input.Durum) ? input.Durum : "Bekliyor";
    var priority = allowedPriorities.Contains(input.Oncelik) ? input.Oncelik : "Orta";

    await using var cmd = conn.CreateCommand();
    cmd.CommandText = """
        INSERT INTO Tasks (ProjectId, Baslik, Durum, Oncelik)
        VALUES ($pid, $baslik, $durum, $oncelik);
        SELECT last_insert_rowid();
        """;
    cmd.Parameters.AddWithValue("$pid", input.ProjectId);
    cmd.Parameters.AddWithValue("$baslik", input.Baslik.Trim());
    cmd.Parameters.AddWithValue("$durum", status);
    cmd.Parameters.AddWithValue("$oncelik", priority);

    var newId = Convert.ToInt32(await cmd.ExecuteScalarAsync());
    return Results.Created($"/api/tasks/{newId}", new
    {
        id = newId,
        projectId = input.ProjectId,
        baslik = input.Baslik.Trim(),
        durum = status,
        oncelik = priority
    });
});

app.MapPatch("/api/tasks/{id:int}/status", async (int id, StatusUpdateDto input) =>
{
    if (!allowedStatuses.Contains(input.Durum))
        return Results.BadRequest(new { message = "Geçersiz görev durumu." });

    await using var conn = await OpenDbAsync(connectionString);
    await using var cmd = conn.CreateCommand();
    cmd.CommandText = "UPDATE Tasks SET Durum = $durum WHERE Id = $id;";
    cmd.Parameters.AddWithValue("$durum", input.Durum);
    cmd.Parameters.AddWithValue("$id", id);

    var affected = await cmd.ExecuteNonQueryAsync();
    if (affected == 0)
        return Results.NotFound(new { message = "Görev bulunamadı." });

    return Results.Ok(new { id, durum = input.Durum });
});

app.MapPatch("/api/tasks/{id:int}/priority", async (int id, PriorityUpdateDto input) =>
{
    if (!allowedPriorities.Contains(input.Oncelik))
        return Results.BadRequest(new { message = "Geçersiz görev önceliği." });

    await using var conn = await OpenDbAsync(connectionString);
    await using var cmd = conn.CreateCommand();
    cmd.CommandText = "UPDATE Tasks SET Oncelik = $oncelik WHERE Id = $id;";
    cmd.Parameters.AddWithValue("$oncelik", input.Oncelik);
    cmd.Parameters.AddWithValue("$id", id);

    var affected = await cmd.ExecuteNonQueryAsync();
    if (affected == 0)
        return Results.NotFound(new { message = "Görev bulunamadı." });

    return Results.Ok(new { id, oncelik = input.Oncelik });
});

app.Run();

record CustomerCreateDto(string AdSoyad, string Eposta, string? Durum);
record ProjectCreateDto(int CustomerId, string Baslik, string? Durum);
record TaskCreateDto(int ProjectId, string Baslik, string? Durum, string? Oncelik);
record StatusUpdateDto(string Durum);
record PriorityUpdateDto(string Oncelik);
