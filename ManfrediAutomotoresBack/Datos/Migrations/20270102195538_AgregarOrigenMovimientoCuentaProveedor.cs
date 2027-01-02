using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Datos.Migrations
{
    /// <inheritdoc />
    public partial class AgregarOrigenMovimientoCuentaProveedor : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CompraIdCompra",
                table: "MovimientosCuentaProveedor",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "VentaIdVenta",
                table: "MovimientosCuentaProveedor",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_MovimientosCuentaProveedor_CompraIdCompra",
                table: "MovimientosCuentaProveedor",
                column: "CompraIdCompra");

            migrationBuilder.CreateIndex(
                name: "IX_MovimientosCuentaProveedor_VentaIdVenta",
                table: "MovimientosCuentaProveedor",
                column: "VentaIdVenta");

            migrationBuilder.AddForeignKey(
                name: "FK_MovimientosCuentaProveedor_Compras_CompraIdCompra",
                table: "MovimientosCuentaProveedor",
                column: "CompraIdCompra",
                principalTable: "Compras",
                principalColumn: "IdCompra",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_MovimientosCuentaProveedor_Ventas_VentaIdVenta",
                table: "MovimientosCuentaProveedor",
                column: "VentaIdVenta",
                principalTable: "Ventas",
                principalColumn: "IdVenta",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_MovimientosCuentaProveedor_Compras_CompraIdCompra",
                table: "MovimientosCuentaProveedor");

            migrationBuilder.DropForeignKey(
                name: "FK_MovimientosCuentaProveedor_Ventas_VentaIdVenta",
                table: "MovimientosCuentaProveedor");

            migrationBuilder.DropIndex(
                name: "IX_MovimientosCuentaProveedor_CompraIdCompra",
                table: "MovimientosCuentaProveedor");

            migrationBuilder.DropIndex(
                name: "IX_MovimientosCuentaProveedor_VentaIdVenta",
                table: "MovimientosCuentaProveedor");

            migrationBuilder.DropColumn(
                name: "CompraIdCompra",
                table: "MovimientosCuentaProveedor");

            migrationBuilder.DropColumn(
                name: "VentaIdVenta",
                table: "MovimientosCuentaProveedor");
        }
    }
}
