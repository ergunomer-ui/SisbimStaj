using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using MiniMaestroApi.Data;
using MiniMaestroApi.Models;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Data Source=musteriler.db";

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(connectionString));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
}

app.MapGet("/api/customers", async (AppDbContext db, CancellationToken ct) =>
{
    var customers = await db.Customers
        .AsNoTracking()
        .OrderBy(c => c.Id)
        .ToListAsync(ct);

    return Results.Ok(customers);
});

app.MapGet("/api/customers/{id:int}", async (int id, AppDbContext db, CancellationToken ct) =>
{
    var customer = await db.Customers
        .AsNoTracking()
        .FirstOrDefaultAsync(c => c.Id == id, ct);

    return customer is null ? Results.NotFound() : Results.Ok(customer);
});

app.MapPost("/api/customers", async (CreateCustomerDto dto, AppDbContext db, CancellationToken ct) =>
{
    var errors = ValidateCustomer(dto.AdSoyad, dto.Eposta);
    if (errors.Count > 0)
        return Results.ValidationProblem(errors);

    var normalizedEmail = dto.Eposta.Trim().ToLowerInvariant();
    var exists = await db.Customers.AnyAsync(c => c.Eposta == normalizedEmail, ct);
    if (exists)
        return Results.Conflict(new { mesaj = "Bu e-posta adresi zaten kayıtlı." });

    var customer = new Customer
    {
        AdSoyad = dto.AdSoyad.Trim(),
        Eposta = normalizedEmail
    };

    db.Customers.Add(customer);
    await db.SaveChangesAsync(ct);

    return Results.Created($"/api/customers/{customer.Id}", customer);
});

app.MapPut("/api/customers/{id:int}", async (int id, UpdateCustomerDto dto, AppDbContext db, CancellationToken ct) =>
{
    var errors = ValidateCustomer(dto.AdSoyad, dto.Eposta);
    if (errors.Count > 0)
        return Results.ValidationProblem(errors);

    var customer = await db.Customers.FirstOrDefaultAsync(c => c.Id == id, ct);
    if (customer is null)
        return Results.NotFound();

    var normalizedEmail = dto.Eposta.Trim().ToLowerInvariant();
    var emailTaken = await db.Customers
        .AnyAsync(c => c.Eposta == normalizedEmail && c.Id != id, ct);
    if (emailTaken)
        return Results.Conflict(new { mesaj = "Bu e-posta başka bir müşteride kullanılıyor." });

    customer.AdSoyad = dto.AdSoyad.Trim();
    customer.Eposta = normalizedEmail;
    await db.SaveChangesAsync(ct);

    return Results.Ok(customer);
});

app.MapDelete("/api/customers/{id:int}", async (int id, AppDbContext db, CancellationToken ct) =>
{
    var customer = await db.Customers.FirstOrDefaultAsync(c => c.Id == id, ct);
    if (customer is null)
        return Results.NotFound();

    db.Customers.Remove(customer);
    await db.SaveChangesAsync(ct);

    return Results.NoContent();
});

app.Run();

static Dictionary<string, string[]> ValidateCustomer(string adSoyad, string eposta)
{
    var errors = new Dictionary<string, string[]>();

    if (string.IsNullOrWhiteSpace(adSoyad) || adSoyad.Trim().Length < 2)
        errors[nameof(adSoyad)] = ["Ad soyad en az 2 karakter olmalıdır."];

    var emailValidator = new EmailAddressAttribute();
    if (string.IsNullOrWhiteSpace(eposta) || !emailValidator.IsValid(eposta.Trim()))
        errors[nameof(eposta)] = ["Geçerli bir e-posta adresi giriniz."];

    return errors;
}
