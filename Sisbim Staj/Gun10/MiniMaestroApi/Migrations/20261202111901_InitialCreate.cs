using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MiniMaestroApi.Migrations;

/// <inheritdoc />
public partial class _20261202111901_InitialCreate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Customers",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                AdSoyad = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                Eposta = table.Column<string>(type: "TEXT", maxLength: 160, nullable: false),
                KayitTarihi = table.Column<DateTime>(type: "TEXT", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Customers", x => x.Id);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Customers_Eposta",
            table: "Customers",
            column: "Eposta",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Customers");
    }
}
