using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Datos.Migrations
{
    /// <inheritdoc />
    public partial class nombresstocks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_DetallesCompra_StocksProveedores_StockProveedorIdStockProve~",
                table: "DetallesCompra");

            migrationBuilder.DropForeignKey(
                name: "FK_StocksLocales_DetallesCompra_DetalleCompraIdDetalleCompra",
                table: "StocksLocales");

            migrationBuilder.DropForeignKey(
                name: "FK_StocksProveedores_Proveedores_ProveedorIdProveedor",
                table: "StocksProveedores");

            migrationBuilder.DropForeignKey(
                name: "FK_Ventas_StocksLocales_StockLocalIdStockLocal",
                table: "Ventas");

            migrationBuilder.DropForeignKey(
                name: "FK_Ventas_StocksProveedores_StockProveedorIdStockProveedor",
                table: "Ventas");

            migrationBuilder.DropPrimaryKey(
                name: "PK_StocksProveedores",
                table: "StocksProveedores");

            migrationBuilder.DropPrimaryKey(
                name: "PK_StocksLocales",
                table: "StocksLocales");

            migrationBuilder.RenameTable(
                name: "StocksProveedores",
                newName: "StockProveedor");

            migrationBuilder.RenameTable(
                name: "StocksLocales",
                newName: "StockLocal");

            migrationBuilder.RenameIndex(
                name: "IX_StocksProveedores_ProveedorIdProveedor",
                table: "StockProveedor",
                newName: "IX_StockProveedor_ProveedorIdProveedor");

            migrationBuilder.RenameIndex(
                name: "IX_StocksLocales_DetalleCompraIdDetalleCompra",
                table: "StockLocal",
                newName: "IX_StockLocal_DetalleCompraIdDetalleCompra");

            migrationBuilder.AddPrimaryKey(
                name: "PK_StockProveedor",
                table: "StockProveedor",
                column: "IdStockProveedor");

            migrationBuilder.AddPrimaryKey(
                name: "PK_StockLocal",
                table: "StockLocal",
                column: "IdStockLocal");

            migrationBuilder.AddForeignKey(
                name: "FK_DetallesCompra_StockProveedor_StockProveedorIdStockProveedor",
                table: "DetallesCompra",
                column: "StockProveedorIdStockProveedor",
                principalTable: "StockProveedor",
                principalColumn: "IdStockProveedor",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StockLocal_DetallesCompra_DetalleCompraIdDetalleCompra",
                table: "StockLocal",
                column: "DetalleCompraIdDetalleCompra",
                principalTable: "DetallesCompra",
                principalColumn: "IdDetalleCompra",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StockProveedor_Proveedores_ProveedorIdProveedor",
                table: "StockProveedor",
                column: "ProveedorIdProveedor",
                principalTable: "Proveedores",
                principalColumn: "IdProveedor",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Ventas_StockLocal_StockLocalIdStockLocal",
                table: "Ventas",
                column: "StockLocalIdStockLocal",
                principalTable: "StockLocal",
                principalColumn: "IdStockLocal",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Ventas_StockProveedor_StockProveedorIdStockProveedor",
                table: "Ventas",
                column: "StockProveedorIdStockProveedor",
                principalTable: "StockProveedor",
                principalColumn: "IdStockProveedor",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_DetallesCompra_StockProveedor_StockProveedorIdStockProveedor",
                table: "DetallesCompra");

            migrationBuilder.DropForeignKey(
                name: "FK_StockLocal_DetallesCompra_DetalleCompraIdDetalleCompra",
                table: "StockLocal");

            migrationBuilder.DropForeignKey(
                name: "FK_StockProveedor_Proveedores_ProveedorIdProveedor",
                table: "StockProveedor");

            migrationBuilder.DropForeignKey(
                name: "FK_Ventas_StockLocal_StockLocalIdStockLocal",
                table: "Ventas");

            migrationBuilder.DropForeignKey(
                name: "FK_Ventas_StockProveedor_StockProveedorIdStockProveedor",
                table: "Ventas");

            migrationBuilder.DropPrimaryKey(
                name: "PK_StockProveedor",
                table: "StockProveedor");

            migrationBuilder.DropPrimaryKey(
                name: "PK_StockLocal",
                table: "StockLocal");

            migrationBuilder.RenameTable(
                name: "StockProveedor",
                newName: "StocksProveedores");

            migrationBuilder.RenameTable(
                name: "StockLocal",
                newName: "StocksLocales");

            migrationBuilder.RenameIndex(
                name: "IX_StockProveedor_ProveedorIdProveedor",
                table: "StocksProveedores",
                newName: "IX_StocksProveedores_ProveedorIdProveedor");

            migrationBuilder.RenameIndex(
                name: "IX_StockLocal_DetalleCompraIdDetalleCompra",
                table: "StocksLocales",
                newName: "IX_StocksLocales_DetalleCompraIdDetalleCompra");

            migrationBuilder.AddPrimaryKey(
                name: "PK_StocksProveedores",
                table: "StocksProveedores",
                column: "IdStockProveedor");

            migrationBuilder.AddPrimaryKey(
                name: "PK_StocksLocales",
                table: "StocksLocales",
                column: "IdStockLocal");

            migrationBuilder.AddForeignKey(
                name: "FK_DetallesCompra_StocksProveedores_StockProveedorIdStockProve~",
                table: "DetallesCompra",
                column: "StockProveedorIdStockProveedor",
                principalTable: "StocksProveedores",
                principalColumn: "IdStockProveedor",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StocksLocales_DetallesCompra_DetalleCompraIdDetalleCompra",
                table: "StocksLocales",
                column: "DetalleCompraIdDetalleCompra",
                principalTable: "DetallesCompra",
                principalColumn: "IdDetalleCompra",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StocksProveedores_Proveedores_ProveedorIdProveedor",
                table: "StocksProveedores",
                column: "ProveedorIdProveedor",
                principalTable: "Proveedores",
                principalColumn: "IdProveedor",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Ventas_StocksLocales_StockLocalIdStockLocal",
                table: "Ventas",
                column: "StockLocalIdStockLocal",
                principalTable: "StocksLocales",
                principalColumn: "IdStockLocal",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Ventas_StocksProveedores_StockProveedorIdStockProveedor",
                table: "Ventas",
                column: "StockProveedorIdStockProveedor",
                principalTable: "StocksProveedores",
                principalColumn: "IdStockProveedor",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
