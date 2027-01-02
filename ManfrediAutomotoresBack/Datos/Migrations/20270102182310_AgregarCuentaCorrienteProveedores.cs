using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Datos.Migrations
{
    /// <inheritdoc />
    public partial class AgregarCuentaCorrienteProveedores : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "MetodoPagoProveedorIdMetodoPagoProveedor",
                table: "PagosVenta",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "MetodosPagoProveedor",
                columns: table => new
                {
                    IdMetodoPagoProveedor = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nombre = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    EsPagoDirecto = table.Column<bool>(type: "boolean", nullable: false),
                    Activo = table.Column<bool>(type: "boolean", nullable: false),
                    ProveedorIdProveedor = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MetodosPagoProveedor", x => x.IdMetodoPagoProveedor);
                    table.ForeignKey(
                        name: "FK_MetodosPagoProveedor_Proveedores_ProveedorIdProveedor",
                        column: x => x.ProveedorIdProveedor,
                        principalTable: "Proveedores",
                        principalColumn: "IdProveedor",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "MovimientosCuentaProveedor",
                columns: table => new
                {
                    IdMovimientoCuentaProveedor = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Fecha = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Tipo = table.Column<int>(type: "integer", nullable: false),
                    Monto = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    Descripcion = table.Column<string>(type: "character varying(250)", maxLength: 250, nullable: true),
                    ProveedorIdProveedor = table.Column<int>(type: "integer", nullable: false),
                    MetodoPagoProveedorIdMetodoPagoProveedor = table.Column<int>(type: "integer", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MovimientosCuentaProveedor", x => x.IdMovimientoCuentaProveedor);
                    table.ForeignKey(
                        name: "FK_MovimientosCuentaProveedor_MetodosPagoProveedor_MetodoPagoP~",
                        column: x => x.MetodoPagoProveedorIdMetodoPagoProveedor,
                        principalTable: "MetodosPagoProveedor",
                        principalColumn: "IdMetodoPagoProveedor",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_MovimientosCuentaProveedor_Proveedores_ProveedorIdProveedor",
                        column: x => x.ProveedorIdProveedor,
                        principalTable: "Proveedores",
                        principalColumn: "IdProveedor",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_PagosVenta_MetodoPagoProveedorIdMetodoPagoProveedor",
                table: "PagosVenta",
                column: "MetodoPagoProveedorIdMetodoPagoProveedor");

            migrationBuilder.CreateIndex(
                name: "IX_MetodosPagoProveedor_ProveedorIdProveedor",
                table: "MetodosPagoProveedor",
                column: "ProveedorIdProveedor");

            migrationBuilder.CreateIndex(
                name: "IX_MovimientosCuentaProveedor_MetodoPagoProveedorIdMetodoPagoP~",
                table: "MovimientosCuentaProveedor",
                column: "MetodoPagoProveedorIdMetodoPagoProveedor");

            migrationBuilder.CreateIndex(
                name: "IX_MovimientosCuentaProveedor_ProveedorIdProveedor",
                table: "MovimientosCuentaProveedor",
                column: "ProveedorIdProveedor");

            migrationBuilder.AddForeignKey(
                name: "FK_PagosVenta_MetodosPagoProveedor_MetodoPagoProveedorIdMetodo~",
                table: "PagosVenta",
                column: "MetodoPagoProveedorIdMetodoPagoProveedor",
                principalTable: "MetodosPagoProveedor",
                principalColumn: "IdMetodoPagoProveedor",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PagosVenta_MetodosPagoProveedor_MetodoPagoProveedorIdMetodo~",
                table: "PagosVenta");

            migrationBuilder.DropTable(
                name: "MovimientosCuentaProveedor");

            migrationBuilder.DropTable(
                name: "MetodosPagoProveedor");

            migrationBuilder.DropIndex(
                name: "IX_PagosVenta_MetodoPagoProveedorIdMetodoPagoProveedor",
                table: "PagosVenta");

            migrationBuilder.DropColumn(
                name: "MetodoPagoProveedorIdMetodoPagoProveedor",
                table: "PagosVenta");
        }
    }
}
