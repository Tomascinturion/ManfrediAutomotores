
using Datos;
using Entidades;
using Entidades.DTOs.Venta;
using Entidades.DTOs.PagoVenta;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ManfrediAutomotoresBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class VentaController : ControllerBase
    {
        private readonly AppDbContext _context;

        public VentaController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/Venta
        [HttpGet]
        public async Task<IActionResult> ObtenerVentas()
        {
            var ventas = await _context.Ventas
                .AsNoTracking()
                .Select(v => new LecturaVentaDTO
                {
                    IdVenta = v.IdVenta,
                    FechaVenta = v.FechaVenta,
                    MontoVenta = v.MontoVenta,
                    PrecioListaAplicado = v.PrecioListaAplicado,

                    IdCliente = v.Cliente.IdCliente,
                    NombreCliente = v.Cliente.Nombre,
                    ApellidoCliente = v.Cliente.Apellido,

                    IdStockProveedor = v.StockProveedor != null
                        ? v.StockProveedor.IdStockProveedor
                        : null,

                    IdStockLocal = v.StockLocal != null
                        ? v.StockLocal.IdStockLocal
                        : null,

                    Pagos = v.Pagos.Select(p => new LecturaPagoVentaDTO
                    {
                        IdPagoVenta = p.IdPagoVenta,
                        FechaPago = p.FechaPago,
                        Monto = p.Monto,
                        MetodoPago = p.MetodoPago
                    }).ToList(),

                    TotalPagado = v.Pagos.Sum(p => p.Monto),
                    SaldoPendiente = v.MontoVenta - v.Pagos.Sum(p => p.Monto),

                    Marca = v.StockProveedor != null
                        ? v.StockProveedor.Marca
                        : v.StockLocal!.DetalleCompra.Marca,

                    Modelo = v.StockProveedor != null
                        ? v.StockProveedor.Modelo
                        : v.StockLocal!.DetalleCompra.Modelo,

                    Anio = v.StockLocal != null
                        ? v.StockLocal.DetalleCompra.Anio
                        : null,

                    Kilometraje = v.StockLocal != null
                        ? v.StockLocal.DetalleCompra.Kilometraje
                        : null,

                    Color = v.StockLocal != null
                        ? v.StockLocal.DetalleCompra.Color
                        : null
                })
                .ToListAsync();

            return Ok(ventas);
        }

        // GET: api/Venta/5
        [HttpGet("{id}")]
        public async Task<IActionResult> ObtenerVentaPorId(int id)
        {
            var venta = await _context.Ventas
                .AsNoTracking()
                .Where(v => v.IdVenta == id)
                .Select(v => new LecturaVentaDTO
                {
                    IdVenta = v.IdVenta,
                    FechaVenta = v.FechaVenta,
                    MontoVenta = v.MontoVenta,
                    PrecioListaAplicado = v.PrecioListaAplicado,

                    IdCliente = v.Cliente.IdCliente,
                    NombreCliente = v.Cliente.Nombre,
                    ApellidoCliente = v.Cliente.Apellido,

                    IdStockProveedor = v.StockProveedor != null
                        ? v.StockProveedor.IdStockProveedor
                        : null,

                    IdStockLocal = v.StockLocal != null
                        ? v.StockLocal.IdStockLocal
                        : null,

                    Pagos = v.Pagos.Select(p => new LecturaPagoVentaDTO
                    {
                        IdPagoVenta = p.IdPagoVenta,
                        FechaPago = p.FechaPago,
                        Monto = p.Monto,
                        MetodoPago = p.MetodoPago
                    }).ToList(),

                    TotalPagado = v.Pagos.Sum(p => p.Monto),
                    SaldoPendiente = v.MontoVenta - v.Pagos.Sum(p => p.Monto),

                    Marca = v.StockProveedor != null
                        ? v.StockProveedor.Marca
                        : v.StockLocal!.DetalleCompra.Marca,

                    Modelo = v.StockProveedor != null
                        ? v.StockProveedor.Modelo
                        : v.StockLocal!.DetalleCompra.Modelo,

                    Anio = v.StockLocal != null
                        ? v.StockLocal.DetalleCompra.Anio
                        : null,

                    Kilometraje = v.StockLocal != null
                        ? v.StockLocal.DetalleCompra.Kilometraje
                        : null,

                    Color = v.StockLocal != null
                        ? v.StockLocal.DetalleCompra.Color
                        : null
                })
                .FirstOrDefaultAsync();

            if (venta == null)
                return NotFound("No se encontró la venta.");

            return Ok(venta);
        }

        // POST: api/Venta
        [HttpPost]
        public async Task<IActionResult> AgregarVenta(AgregarVentaDTO dto)
        {
            if (dto.MontoVenta <= 0)
                return BadRequest("El monto de la venta debe ser mayor a cero.");

            if (dto.PrecioListaAplicado < 0)
                return BadRequest("El precio de lista no puede ser negativo.");

            if (dto.IdStockProveedor.HasValue == dto.IdStockLocal.HasValue)
                return BadRequest("Debe indicar una sola procedencia: StockProveedor o StockLocal.");

            var cliente = await _context.Clientes
                .FirstOrDefaultAsync(c => c.IdCliente == dto.IdCliente);

            if (cliente == null)
                return NotFound("No se encontró el cliente.");

            StockProveedor? stockProveedor = null;
            StockLocal? stockLocal = null;

            if (dto.IdStockProveedor.HasValue)
            {
                stockProveedor = await _context.StockProveedor
                    .Include(s => s.Proveedor)
                    .FirstOrDefaultAsync(s =>
                        s.IdStockProveedor == dto.IdStockProveedor.Value);

                if (stockProveedor == null)
                    return NotFound("No se encontró el stock del proveedor.");
            }

            if (dto.IdStockLocal.HasValue)
            {
                stockLocal = await _context.StockLocal
                    .FirstOrDefaultAsync(s =>
                        s.IdStockLocal == dto.IdStockLocal.Value);

                if (stockLocal == null)
                    return NotFound("No se encontró la unidad de stock local.");

                if (stockLocal.Estado != EstadoStockLocal.Disponible)
                    return BadRequest("La moto no está disponible para la venta.");
            }

            if (dto.Pagos.Any(p => p.Monto <= 0))
                return BadRequest("Todos los pagos deben tener un monto mayor a cero.");

            if (dto.Pagos.Any(p => string.IsNullOrWhiteSpace(p.MetodoPago)))
                return BadRequest("Debe indicar el método de pago.");

            var totalPagado = dto.Pagos.Sum(p => p.Monto);

            if (totalPagado > dto.MontoVenta)
                return BadRequest("Los pagos superan el monto total de la venta.");

            // Validar los métodos de pago asociados al proveedor.
            var metodosPago = new Dictionary<int, MetodoPagoProveedor>();

            foreach (var pagoDTO in dto.Pagos)
            {
                if (!pagoDTO.IdMetodoPagoProveedor.HasValue)
                    continue;

                if (stockProveedor == null)
                    return BadRequest("No se pueden asociar métodos de pago del proveedor a una venta de stock local.");

                var idMetodo = pagoDTO.IdMetodoPagoProveedor.Value;

                if (metodosPago.ContainsKey(idMetodo))
                    continue;

                var metodo = await _context.Set<MetodoPagoProveedor>()
                    .Include(m => m.Proveedor)
                    .FirstOrDefaultAsync(m =>
                        m.IdMetodoPagoProveedor == idMetodo);

                if (metodo == null)
                    return NotFound("No se encontró el método de pago seleccionado.");

                if (metodo.Proveedor.IdProveedor != stockProveedor.Proveedor.IdProveedor)
                    return BadRequest("El método de pago no pertenece al proveedor de la moto.");

                if (!metodo.Activo)
                    return BadRequest("El método de pago seleccionado está inactivo.");

                metodosPago.Add(idMetodo, metodo);
            }

            var venta = new Venta
            {
                FechaVenta = DateTime.SpecifyKind(dto.FechaVenta, DateTimeKind.Utc),
                MontoVenta = dto.MontoVenta,
                PrecioListaAplicado = dto.PrecioListaAplicado,
                Cliente = cliente,
                StockProveedor = stockProveedor,
                StockLocal = stockLocal
            };

            foreach (var pagoDTO in dto.Pagos)
            {
                MetodoPagoProveedor? metodo = null;

                if (pagoDTO.IdMetodoPagoProveedor.HasValue)
                    metodo = metodosPago[pagoDTO.IdMetodoPagoProveedor.Value];

                venta.Pagos.Add(new PagoVenta
                {
                    FechaPago = DateTime.SpecifyKind(pagoDTO.FechaPago, DateTimeKind.Utc),
                    Monto = pagoDTO.Monto,
                    MetodoPago = pagoDTO.MetodoPago,
                    MetodoPagoProveedor = metodo,
                    Venta = venta
                });
            }

            if (stockLocal != null)
                stockLocal.Estado = EstadoStockLocal.Vendido;

            _context.Ventas.Add(venta);

            // Una venta del catálogo del proveedor genera un cargo.
            if (stockProveedor != null)
            {
                _context.Set<MovimientoCuentaProveedor>().Add(
                    new MovimientoCuentaProveedor
                    {
                        Fecha = venta.FechaVenta,
                        Tipo = TipoMovimientoProveedor.Cargo,
                        Monto = venta.PrecioListaAplicado,
                        Descripcion = "Venta de moto del catálogo del proveedor",
                        Proveedor = stockProveedor.Proveedor,
                        Venta = venta
                    });

                // Cada pago directo genera un movimiento de pago.
                foreach (var pago in venta.Pagos)
                {
                    if (pago.MetodoPagoProveedor?.EsPagoDirecto == true)
                    {
                        _context.Set<MovimientoCuentaProveedor>().Add(
                            new MovimientoCuentaProveedor
                            {
                                Fecha = pago.FechaPago,
                                Tipo = TipoMovimientoProveedor.Pago,
                                Monto = pago.Monto,
                                Descripcion = "Pago directo de venta",
                                Proveedor = stockProveedor.Proveedor,
                                MetodoPagoProveedor = pago.MetodoPagoProveedor,
                                Venta = venta
                            });
                    }
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                Mensaje = "Venta registrada correctamente.",
                IdVenta = venta.IdVenta
            });
        }

        // PUT: api/Venta/5
        [HttpPut("{id}")]
        public async Task<IActionResult> ModificarVenta(
            int id,
            ModificarVentaDTO dto)
        {
            var venta = await _context.Ventas
                .Include(v => v.Pagos)
                    .ThenInclude(p => p.MetodoPagoProveedor)
                .Include(v => v.StockLocal)
                .FirstOrDefaultAsync(v => v.IdVenta == id);

            if (venta == null)
                return NotFound("No se encontró la venta.");

            if (dto.MontoVenta <= 0)
                return BadRequest("El monto de la venta debe ser mayor a cero.");

            if (dto.PrecioListaAplicado < 0)
                return BadRequest("El precio de lista no puede ser negativo.");

            var totalPagado = venta.Pagos.Sum(p => p.Monto);

            if (dto.MontoVenta < totalPagado)
                return BadRequest("El monto de la venta no puede ser inferior al total pagado.");

            if (dto.IdStockProveedor.HasValue == dto.IdStockLocal.HasValue)
                return BadRequest("Debe indicar una sola procedencia: StockProveedor o StockLocal.");

            var cliente = await _context.Clientes
                .FirstOrDefaultAsync(c => c.IdCliente == dto.IdCliente);

            if (cliente == null)
                return NotFound("No se encontró el cliente.");

            StockProveedor? nuevoStockProveedor = null;
            StockLocal? nuevoStockLocal = null;

            if (dto.IdStockProveedor.HasValue)
            {
                nuevoStockProveedor = await _context.StockProveedor
                    .Include(s => s.Proveedor)
                    .FirstOrDefaultAsync(s =>
                        s.IdStockProveedor == dto.IdStockProveedor.Value);

                if (nuevoStockProveedor == null)
                    return NotFound("No se encontró el stock del proveedor.");

                // Los métodos de pago existentes deben pertenecer
                // al proveedor de la nueva moto.
                foreach (var pago in venta.Pagos)
                {
                    if (pago.MetodoPagoProveedor != null &&
                        pago.MetodoPagoProveedor.Proveedor.IdProveedor !=
                        nuevoStockProveedor.Proveedor.IdProveedor)
                    {
                        return BadRequest(
                            "No se puede cambiar el proveedor porque existen pagos asociados a métodos de pago de otro proveedor.");
                    }
                }
            }

            if (dto.IdStockLocal.HasValue)
            {
                nuevoStockLocal = await _context.StockLocal
                    .FirstOrDefaultAsync(s =>
                        s.IdStockLocal == dto.IdStockLocal.Value);

                if (nuevoStockLocal == null)
                    return NotFound("No se encontró la unidad de stock local.");

                if (venta.StockLocal?.IdStockLocal != nuevoStockLocal.IdStockLocal &&
                    nuevoStockLocal.Estado != EstadoStockLocal.Disponible)
                {
                    return BadRequest("La nueva moto no está disponible para la venta.");
                }
            }

            // Liberar la unidad anterior si se está reemplazando.
            if (venta.StockLocal != null &&
                venta.StockLocal.IdStockLocal != nuevoStockLocal?.IdStockLocal)
            {
                venta.StockLocal.Estado = EstadoStockLocal.Disponible;
            }

            // Marcar la nueva unidad como vendida.
            if (nuevoStockLocal != null)
                nuevoStockLocal.Estado = EstadoStockLocal.Vendido;

            venta.FechaVenta = DateTime.SpecifyKind(dto.FechaVenta, DateTimeKind.Utc);
            venta.MontoVenta = dto.MontoVenta;
            venta.PrecioListaAplicado = dto.PrecioListaAplicado;
            venta.Cliente = cliente;
            venta.StockProveedor = nuevoStockProveedor;
            venta.StockLocal = nuevoStockLocal;

            // Obtener los movimientos que pertenecen a esta venta.
            var movimientosVenta = await _context.Set<MovimientoCuentaProveedor>()
                .Where(m => m.Venta != null &&
                            m.Venta.IdVenta == id)
                .ToListAsync();

            // Eliminar los movimientos anteriores de la venta.
            // Se reconstruyen según los datos actuales.
            _context.Set<MovimientoCuentaProveedor>().RemoveRange(movimientosVenta);

            if (nuevoStockProveedor != null)
            {
                // Actualizar el cargo de la venta.
                _context.Set<MovimientoCuentaProveedor>().Add(
                    new MovimientoCuentaProveedor
                    {
                        Fecha = venta.FechaVenta,
                        Tipo = TipoMovimientoProveedor.Cargo,
                        Monto = venta.PrecioListaAplicado,
                        Descripcion = "Venta de moto del catálogo del proveedor",
                        Proveedor = nuevoStockProveedor.Proveedor,
                        Venta = venta
                    });

                // Volver a generar los pagos directos existentes.
                foreach (var pago in venta.Pagos)
                {
                    if (pago.MetodoPagoProveedor?.EsPagoDirecto == true)
                    {
                        _context.Set<MovimientoCuentaProveedor>().Add(
                            new MovimientoCuentaProveedor
                            {
                                Fecha = pago.FechaPago,
                                Tipo = TipoMovimientoProveedor.Pago,
                                Monto = pago.Monto,
                                Descripcion = "Pago directo de venta",
                                Proveedor = nuevoStockProveedor.Proveedor,
                                MetodoPagoProveedor = pago.MetodoPagoProveedor,
                                Venta = venta
                            });
                    }
                }
            }

            await _context.SaveChangesAsync();

            return Ok("Venta modificada correctamente.");
        }

        // DELETE: api/Venta/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> EliminarVenta(int id)
        {
            var venta = await _context.Ventas
                .Include(v => v.StockLocal)
                .FirstOrDefaultAsync(v => v.IdVenta == id);

            if (venta == null)
                return NotFound("No se encontró la venta.");

            // Si era una unidad de stock local, vuelve a estar disponible.
            if (venta.StockLocal != null)
                venta.StockLocal.Estado = EstadoStockLocal.Disponible;

            // Los movimientos asociados se eliminan por el
            // DeleteBehavior.Cascade configurado en EF Core.
            _context.Ventas.Remove(venta);

            await _context.SaveChangesAsync();

            return Ok("Venta eliminada correctamente.");
        }
    }
}
