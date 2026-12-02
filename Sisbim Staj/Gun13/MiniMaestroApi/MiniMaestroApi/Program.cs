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

using (var conn = new SqliteConnection(connectionString))
{
    conn.Open();
    var cmd = conn.CreateCommand();
    cmd.CommandText = """
        CREATE TABLE IF NOT EXISTS Customers (
            Id INTEGER PRIMARY KEY AUTOINCREMENT,
            AdSoyad TEXT NOT NULL,
            Eposta TEXT NOT NULL,
            Durum TEXT NOT NULL DEFAULT 'Aktif'
        );
        """;
    cmd.ExecuteNonQuery();
}

app.UseCors("ReactClient");

app.MapGet("/api/customers", async () =>
{
    var list = new List<CustomerDto>();
    await using var conn = new SqliteConnection(connectionString);
    await conn.OpenAsync();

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

    await using var conn = new SqliteConnection(connectionString);
    await conn.OpenAsync();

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

app.Run();

record CustomerDto(int Id, string AdSoyad, string Eposta, string Durum);
record CreateCustomerRequest(string AdSoyad, string Eposta, string Durum);
