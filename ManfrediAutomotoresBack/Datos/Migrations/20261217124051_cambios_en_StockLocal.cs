using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Datos.Migrations
{
    /// <inheritdoc />
    public partial class cambios_en_StockLocal : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Ventas_StockLocal_StockLocalIdStockLocal",
                table: "Ventas");

            migrationBuilder.DropIndex(
                name: "IX_Ventas_StockLocalIdStockLocal",
                table: "Ventas");

            migrationBuilder.AddColumn<DateTime>(
                name: "FechaModificacion",
                table: "Compras",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MotivoModificacion",
                table: "Compras",
                type: "text",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Ventas_StockLocalIdStockLocal",
                table: "Ventas",
                column: "StockLocalIdStockLocal");

            migrationBuilder.AddForeignKey(
                name: "FK_Ventas_StockLocal_StockLocalIdStockLocal",
                table: "Ventas",
                column: "StockLocalIdStockLocal",
                principalTable: "StockLocal",
                principalColumn: "IdStockLocal");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Ventas_StockLocal_StockLocalIdStockLocal",
                table: "Ventas");

            migrationBuilder.DropIndex(
                name: "IX_Ventas_StockLocalIdStockLocal",
                table: "Ventas");

            migrationBuilder.DropColumn(
                name: "FechaModificacion",
                table: "Compras");

            migrationBuilder.DropColumn(
                name: "MotivoModificacion",
                table: "Compras");

            migrationBuilder.CreateIndex(
                name: "IX_Ventas_StockLocalIdStockLocal",
                table: "Ventas",
                column: "StockLocalIdStockLocal",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Ventas_StockLocal_StockLocalIdStockLocal",
                table: "Ventas",
                column: "StockLocalIdStockLocal",
                principalTable: "StockLocal",
                principalColumn: "IdStockLocal",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
