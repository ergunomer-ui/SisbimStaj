namespace MiniMaestroApi.Models;

public class Customer
{
    public int Id { get; set; }
    public string AdSoyad { get; set; } = string.Empty;
    public string Eposta { get; set; } = string.Empty;
    public DateTime KayitTarihi { get; set; } = DateTime.UtcNow;
}

public record CreateCustomerDto(string AdSoyad, string Eposta);
public record UpdateCustomerDto(string AdSoyad, string Eposta);
