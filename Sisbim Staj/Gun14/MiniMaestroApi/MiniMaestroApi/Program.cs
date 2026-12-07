using Microsoft.Data.Sqlite;

var builder = WebApplication.CreateBuilder(args);

const string connectionString = "Data Source=MiniMaestro.db";

builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactClient", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

static async Task<SqliteConnection> OpenDbAsync(string connStr)
{
    var conn = new SqliteConnection(connStr);
    await conn.OpenAsync();

    using var fkCmd = conn.CreateCommand();
    fkCmd.CommandText = "PRAGMA foreign_keys = ON;";
    await fkCmd.ExecuteNonQueryAsync();
    return conn;
}

await using (var conn = await OpenDbAsync(connectionString))
{
    var cmd = conn.CreateCommand();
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
            FOREIGN KEY (ProjectId) REFERENCES Projects(Id) ON DELETE CASCADE
        );
        """;
    await cmd.ExecuteNonQueryAsync();
}

app.UseCors("ReactClient");

// --- MÜŞTERİLER ---
app.MapGet("/api/customers", async () =>
{
    var list = new List<CustomerDto>();
    await using var conn = await OpenDbAsync(connectionString);
    var cmd = conn.CreateCommand();
    cmd.CommandText = "SELECT Id, AdSoyad, Eposta, Durum FROM Customers ORDER BY Id DESC;";
    await using var reader = await cmd.ExecuteReaderAsync();

    while (await reader.ReadAsync())
    {
        list.Add(new CustomerDto(
            reader.GetInt32(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.GetString(3)
        ));
    }

    return Results.Ok(list);
});

app.MapPost("/api/customers", async (CreateCustomerRequest req) =>
{
    if (string.IsNullOrWhiteSpace(req.AdSoyad) || string.IsNullOrWhiteSpace(req.Eposta))
        return Results.BadRequest(new { message = "Ad Soyad ve E-posta zorunludur." });

    var durum = string.IsNullOrWhiteSpace(req.Durum) ? "Aktif" : req.Durum.Trim();

    await using var conn = await OpenDbAsync(connectionString);
    var cmd = conn.CreateCommand();
    cmd.CommandText = """
        INSERT INTO Customers (AdSoyad, Eposta, Durum)
        VALUES ($adSoyad, $eposta, $durum);
        SELECT last_insert_rowid();
        """;
    cmd.Parameters.AddWithValue("$adSoyad", req.AdSoyad.Trim());
    cmd.Parameters.AddWithValue("$eposta", req.Eposta.Trim());
    cmd.Parameters.AddWithValue("$durum", durum);

    var id = Convert.ToInt32(await cmd.ExecuteScalarAsync());
    return Results.Created($"/api/customers/{id}", new CustomerDto(id, req.AdSoyad.Trim(), req.Eposta.Trim(), durum));
});

// --- PROJELER ---
app.MapGet("/api/projects", async (int? customerId) =>
{
    var list = new List<ProjectDto>();
    await using var conn = await OpenDbAsync(connectionString);
    var cmd = conn.CreateCommand();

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
    while (await reader.ReadAsync())
    {
        list.Add(new ProjectDto(
            reader.GetInt32(0),
            reader.GetInt32(1),
            reader.GetString(2),
            reader.GetString(3)
        ));
    }

    return Results.Ok(list);
});

app.MapPost("/api/projects", async (CreateProjectRequest req) =>
{
    if (req.CustomerId <= 0)
        return Results.BadRequest(new { message = "Geçerli bir müşteri seçilmelidir (CustomerId zorunlu)." });

    if (string.IsNullOrWhiteSpace(req.Baslik))
        return Results.BadRequest(new { message = "Proje başlığı boş bırakılamaz." });

    var durum = string.IsNullOrWhiteSpace(req.Durum) ? "Bekliyor" : req.Durum.Trim();

    await using var conn = await OpenDbAsync(connectionString);

    // Foreign key doğrulaması: müşteri gerçekten var mı?
    var checkCmd = conn.CreateCommand();
    checkCmd.CommandText = "SELECT COUNT(1) FROM Customers WHERE Id = $cid;";
    checkCmd.Parameters.AddWithValue("$cid", req.CustomerId);
    var exists = Convert.ToInt32(await checkCmd.ExecuteScalarAsync()) > 0;
    if (!exists)
        return Results.BadRequest(new { message = "Seçilen müşteri bulunamadı; FK ilişkisi korunamadı." });

    var cmd = conn.CreateCommand();
    cmd.CommandText = """
        INSERT INTO Projects (CustomerId, Baslik, Durum)
        VALUES ($cid, $baslik, $durum);
        SELECT last_insert_rowid();
        """;
    cmd.Parameters.AddWithValue("$cid", req.CustomerId);
    cmd.Parameters.AddWithValue("$baslik", req.Baslik.Trim());
    cmd.Parameters.AddWithValue("$durum", durum);

    var id = Convert.ToInt32(await cmd.ExecuteScalarAsync());
    return Results.Created($"/api/projects/{id}", new ProjectDto(id, req.CustomerId, req.Baslik.Trim(), durum));
});

app.MapPatch("/api/projects/{id:int}/status", async (int id, UpdateStatusRequest req) =>
{
    if (string.IsNullOrWhiteSpace(req.Durum))
        return Results.BadRequest(new { message = "Durum boş bırakılamaz." });

    await using var conn = await OpenDbAsync(connectionString);
    var cmd = conn.CreateCommand();
    cmd.CommandText = "UPDATE Projects SET Durum = $durum WHERE Id = $id;";
    cmd.Parameters.AddWithValue("$durum", req.Durum.Trim());
    cmd.Parameters.AddWithValue("$id", id);

    var affected = await cmd.ExecuteNonQueryAsync();
    if (affected == 0)
        return Results.NotFound(new { message = "Proje bulunamadı." });

    return Results.Ok(new { id, durum = req.Durum.Trim() });
});

// --- GÖREVLER ---
app.MapGet("/api/tasks", async (int? projectId) =>
{
    var list = new List<TaskItemDto>();
    await using var conn = await OpenDbAsync(connectionString);
    var cmd = conn.CreateCommand();

    if (projectId.HasValue)
    {
        cmd.CommandText = "SELECT Id, ProjectId, Baslik, Durum FROM Tasks WHERE ProjectId = $pid ORDER BY Id DESC;";
        cmd.Parameters.AddWithValue("$pid", projectId.Value);
    }
    else
    {
        cmd.CommandText = "SELECT Id, ProjectId, Baslik, Durum FROM Tasks ORDER BY Id DESC;";
    }

    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        list.Add(new TaskItemDto(
            reader.GetInt32(0),
            reader.GetInt32(1),
            reader.GetString(2),
            reader.GetString(3)
        ));
    }

    return Results.Ok(list);
});

app.MapPost("/api/tasks", async (CreateTaskRequest req) =>
{
    if (req.ProjectId <= 0)
        return Results.BadRequest(new { message = "Geçerli bir proje seçilmelidir (ProjectId zorunlu)." });

    if (string.IsNullOrWhiteSpace(req.Baslik))
        return Results.BadRequest(new { message = "Görev başlığı boş bırakılamaz." });

    var durum = string.IsNullOrWhiteSpace(req.Durum) ? "Bekliyor" : req.Durum.Trim();

    await using var conn = await OpenDbAsync(connectionString);

    // Foreign key doğrulaması: proje gerçekten var mı?
    var checkCmd = conn.CreateCommand();
    checkCmd.CommandText = "SELECT COUNT(1) FROM Projects WHERE Id = $pid;";
    checkCmd.Parameters.AddWithValue("$pid", req.ProjectId);
    var exists = Convert.ToInt32(await checkCmd.ExecuteScalarAsync()) > 0;
    if (!exists)
        return Results.BadRequest(new { message = "Seçilen proje bulunamadı; FK ilişkisi korunamadı." });

    var cmd = conn.CreateCommand();
    cmd.CommandText = """
        INSERT INTO Tasks (ProjectId, Baslik, Durum)
        VALUES ($pid, $baslik, $durum);
        SELECT last_insert_rowid();
        """;
    cmd.Parameters.AddWithValue("$pid", req.ProjectId);
    cmd.Parameters.AddWithValue("$baslik", req.Baslik.Trim());
    cmd.Parameters.AddWithValue("$durum", durum);

    var id = Convert.ToInt32(await cmd.ExecuteScalarAsync());
    return Results.Created($"/api/tasks/{id}", new TaskItemDto(id, req.ProjectId, req.Baslik.Trim(), durum));
});

app.MapPatch("/api/tasks/{id:int}/status", async (int id, UpdateStatusRequest req) =>
{
    if (string.IsNullOrWhiteSpace(req.Durum))
        return Results.BadRequest(new { message = "Durum boş bırakılamaz." });

    await using var conn = await OpenDbAsync(connectionString);
    var cmd = conn.CreateCommand();
    cmd.CommandText = "UPDATE Tasks SET Durum = $durum WHERE Id = $id;";
    cmd.Parameters.AddWithValue("$durum", req.Durum.Trim());
    cmd.Parameters.AddWithValue("$id", id);

    var affected = await cmd.ExecuteNonQueryAsync();
    if (affected == 0)
        return Results.NotFound(new { message = "Görev bulunamadı." });

    return Results.Ok(new { id, durum = req.Durum.Trim() });
});

app.Run();

record CustomerDto(int Id, string AdSoyad, string Eposta, string Durum);
record CreateCustomerRequest(string AdSoyad, string Eposta, string Durum);
record ProjectDto(int Id, int CustomerId, string Baslik, string Durum);
record CreateProjectRequest(int CustomerId, string Baslik, string Durum);
record TaskItemDto(int Id, int ProjectId, string Baslik, string Durum);
record CreateTaskRequest(int ProjectId, string Baslik, string Durum);
record UpdateStatusRequest(string Durum);
