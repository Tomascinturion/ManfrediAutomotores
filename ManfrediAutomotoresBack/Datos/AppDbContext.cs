
using Microsoft.EntityFrameworkCore;
using System.Reflection.Emit;
using Entidades;

namespace Datos;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Cliente> Clientes => Set<Cliente>();
    public DbSet<Proveedor> Proveedores => Set<Proveedor>();
    public DbSet<Compra> Compras => Set<Compra>();
    public DbSet<DetalleCompra> DetallesCompra => Set<DetalleCompra>();
    public DbSet<StockProveedor> StockProveedor => Set<StockProveedor>();
    public DbSet<StockLocal> StockLocal => Set<StockLocal>();
    public DbSet<Venta> Ventas => Set<Venta>();
    public DbSet<PagoVenta> PagosVenta => Set<PagoVenta>();
    public DbSet<Administrador> Administradores => Set<Administrador>();
    public DbSet<MovimientoCuentaProveedor> MovimientosCuentaProveedor => Set<MovimientoCuentaProveedor>();
    public DbSet<MetodoPagoProveedor> MetodosPagoProveedor => Set<MetodoPagoProveedor>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Administrador>()
            .HasKey(a => a.IdAdministrador);
        modelBuilder.Entity<Administrador>()
            .HasIndex(a => a.Usuario)
            .IsUnique();

        // METODOS DE PAGO PROVEEDOR
        modelBuilder.Entity<MetodoPagoProveedor>(entity =>
        {
            entity.HasKey(e => e.IdMetodoPagoProveedor);

            entity.Property(e => e.Nombre)
                .IsRequired()
                .HasMaxLength(100);

            entity.HasOne(e => e.Proveedor)
                .WithMany(e => e.MetodosPago)
                .IsRequired()
                .OnDelete(DeleteBehavior.Restrict);

        });
        // CLIENTE
        modelBuilder.Entity<Cliente>(entity =>
        {
            entity.HasKey(e => e.IdCliente);

            entity.Property(e => e.Nombre)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.Apellido)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.Telefono)
                .HasMaxLength(30);

            entity.Property(e => e.DNI)
                .IsRequired()
                .HasMaxLength(15);

            entity.HasIndex(e => e.DNI)
                .IsUnique();

            entity.Property(e => e.Cuil)
                .HasMaxLength(15);
        });

        // PROVEEDOR
        modelBuilder.Entity<Proveedor>(entity =>
        {
            entity.HasKey(e => e.IdProveedor);

            entity.Property(e => e.Nombre)
                .IsRequired()
                .HasMaxLength(150);
        });

        // STOCK PROVEEDOR
        modelBuilder.Entity<StockProveedor>(entity =>
        {
            entity.HasKey(e => e.IdStockProveedor);

            entity.Property(e => e.Marca)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.Modelo)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.PrecioLista)
                .HasPrecision(18, 2);

            entity.Property(e => e.PrecioReferencia)
                .HasPrecision(18, 2);

            entity.HasOne(e => e.Proveedor)
                .WithMany(e => e.Catalogos)
                .IsRequired()
                .OnDelete(DeleteBehavior.Restrict);
        });

        // COMPRA
        modelBuilder.Entity<Compra>(entity =>
        {
            entity.HasKey(e => e.IdCompra);

            entity.Property(e => e.MontoCompra)
                .HasPrecision(18, 2);

            entity.HasOne(e => e.Proveedor)
                .WithMany(e => e.Compras)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // DETALLE COMPRA
        modelBuilder.Entity<DetalleCompra>(entity =>
        {
            entity.HasKey(e => e.IdDetalleCompra);

            entity.Property(e => e.PrecioUnitario)
                .HasPrecision(18, 2);

            entity.Property(e => e.Marca)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.Modelo)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.Color)
                .IsRequired()
                .HasMaxLength(50);

            entity.HasOne(e => e.Compra)
                .WithMany(e => e.Detalles)
                .IsRequired()
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.StockProveedor)
                .WithMany(e => e.DetallesCompra)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // STOCK LOCAL
        modelBuilder.Entity<StockLocal>(entity =>
        {
            entity.HasKey(e => e.IdStockLocal);

            entity.Property(e => e.Estado)
                .HasConversion<int>();

            entity.HasOne(e => e.DetalleCompra)
                .WithMany(e => e.UnidadesStock)
                .IsRequired()
                .OnDelete(DeleteBehavior.Restrict);
        });

        // VENTA
        modelBuilder.Entity<Venta>(entity =>
        {
            entity.HasKey(e => e.IdVenta);

            entity.Property(e => e.MontoVenta)
                .HasPrecision(18, 2);

            entity.Property(e => e.PrecioListaAplicado)
                .HasPrecision(18, 2);

            entity.HasOne(e => e.Cliente)
                .WithMany(e => e.Ventas)
                .IsRequired()
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.StockProveedor)
                .WithMany(e => e.Ventas)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // PAGO VENTA
        modelBuilder.Entity<PagoVenta>(entity =>
        {
            entity.HasKey(e => e.IdPagoVenta);

            entity.Property(e => e.Monto)
                .HasPrecision(18, 2);

            entity.Property(e => e.MetodoPago)
                .IsRequired()
                .HasMaxLength(50);

            entity.HasOne(e => e.Venta)
                .WithMany(e => e.Pagos)
                .IsRequired()
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.MetodoPagoProveedor)
                .WithMany(e => e.PagosVenta)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Restrict);
        });
        // MOVIMIENTOS CUENTA CORRIENTE PROVEEDOR
        modelBuilder.Entity<MovimientoCuentaProveedor>(entity =>
        {
            entity.HasKey(e => e.IdMovimientoCuentaProveedor);

            entity.Property(e => e.Monto)
                .HasPrecision(18, 2);

            entity.Property(e => e.Descripcion)
                .HasMaxLength(250);

            entity.Property(e => e.Tipo)
                .HasConversion<int>();

            entity.HasOne(e => e.Proveedor)
                .WithMany(e => e.MovimientosCuentaCorriente)
                .IsRequired()
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.MetodoPagoProveedor)
                .WithMany(e => e.MovimientosCuentaProveedor)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(e => e.Compra)
                .WithMany()
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Venta)
                .WithMany()
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
