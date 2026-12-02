using Microsoft.EntityFrameworkCore;
using MiniMaestroApi.Models;

namespace MiniMaestroApi.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Customer> Customers => Set<Customer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Customer>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.AdSoyad).IsRequired().HasMaxLength(120);
            entity.Property(e => e.Eposta).IsRequired().HasMaxLength(160);
            entity.HasIndex(e => e.Eposta).IsUnique();
        });
    }
}
