
using Datos;
using Entidades;
using Entidades.DTOs.CuentaCorrienteProveedor;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ManfrediAutomotoresBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class MovimientoCuentaProveedorController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MovimientoCuentaProveedorController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/MovimientoCuentaProveedor/Proveedor/1
        [HttpGet("Proveedor/{idProveedor}")]
        public async Task<IActionResult> ObtenerMovimientos(int idProveedor)
        {
            var proveedor = await _context.Proveedores
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.IdProveedor == idProveedor);

            if (proveedor == null)
                return NotFound(new { mensaje = "El proveedor no existe." });

            var movimientos = await _context.MovimientosCuentaProveedor
                .AsNoTracking()
                .Where(m => m.Proveedor.IdProveedor == idProveedor)
                .OrderByDescending(m => m.Fecha)
                .ThenByDescending(m => m.IdMovimientoCuentaProveedor)
                .Select(m => new LecturaMovimientoCuentaProveedorDTO
                {
                    IdMovimientoCuentaProveedor = m.IdMovimientoCuentaProveedor,
                    Fecha = m.Fecha,
                    Tipo = m.Tipo,
                    Monto = m.Monto,
                    Descripcion = m.Descripcion,
                    IdProveedor = m.Proveedor.IdProveedor,
                    NombreProveedor = m.Proveedor.Nombre,
                    IdMetodoPagoProveedor = m.MetodoPagoProveedor != null
                        ? m.MetodoPagoProveedor.IdMetodoPagoProveedor
                        : null,
                    NombreMetodoPago = m.MetodoPagoProveedor != null
                        ? m.MetodoPagoProveedor.Nombre
                        : null
                })
                .ToListAsync();

            return Ok(movimientos);
        }

        // GET: api/MovimientoCuentaProveedor/Proveedor/1/Resumen
        [HttpGet("Proveedor/{idProveedor}/Resumen")]
        public async Task<IActionResult> ObtenerResumen(int idProveedor)
        {
            var proveedor = await _context.Proveedores
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.IdProveedor == idProveedor);

            if (proveedor == null)
                return NotFound(new { mensaje = "El proveedor no existe." });

            var totalCargos = await _context.MovimientosCuentaProveedor
                .Where(m =>
                    m.Proveedor.IdProveedor == idProveedor &&
                    m.Tipo == TipoMovimientoProveedor.Cargo)
                .SumAsync(m => (decimal?)m.Monto) ?? 0;

            var totalPagos = await _context.MovimientosCuentaProveedor
                .Where(m =>
                    m.Proveedor.IdProveedor == idProveedor &&
                    m.Tipo == TipoMovimientoProveedor.Pago)
                .SumAsync(m => (decimal?)m.Monto) ?? 0;

            var resumen = new ResumenCuentaCorrienteProveedorDTO
            {
                IdProveedor = proveedor.IdProveedor,
                NombreProveedor = proveedor.Nombre,
                TotalCargos = totalCargos,
                TotalPagos = totalPagos,
                SaldoPendiente = totalCargos - totalPagos
            };

            return Ok(resumen);
        }

        // POST: api/MovimientoCuentaProveedor/Proveedor/1/Pago
        [HttpPost("Proveedor/{idProveedor}/Pago")]
        public async Task<IActionResult> RegistrarPago(
            int idProveedor,
            [FromBody] AgregarPagoCuentaCorrienteProveedorDTO dto)
        {
            if (dto.Monto <= 0)
                return BadRequest(new { mensaje = "El monto debe ser mayor a cero." });

            if (dto.Fecha == default)
                return BadRequest(new { mensaje = "La fecha del pago es obligatoria." });

            var proveedor = await _context.Proveedores
                .FirstOrDefaultAsync(p => p.IdProveedor == idProveedor);

            if (proveedor == null)
                return NotFound(new { mensaje = "El proveedor no existe." });

            MetodoPagoProveedor? metodoPago = null;

            if (dto.IdMetodoPagoProveedor.HasValue)
            {
                metodoPago = await _context.MetodosPagoProveedor
                    .FirstOrDefaultAsync(m =>
                        m.IdMetodoPagoProveedor == dto.IdMetodoPagoProveedor.Value &&
                        m.Proveedor.IdProveedor == idProveedor);

                if (metodoPago == null)
                    return BadRequest(new
                    {
                        mensaje = "El método de pago no existe o no pertenece a este proveedor."
                    });

                if (!metodoPago.Activo)
                    return BadRequest(new
                    {
                        mensaje = "El método de pago seleccionado está inactivo."
                    });
            }

            var movimiento = new MovimientoCuentaProveedor
            {
                Fecha = dto.Fecha,
                Tipo = TipoMovimientoProveedor.Pago,
                Monto = dto.Monto,
                Descripcion = dto.Descripcion,
                Proveedor = proveedor,
                MetodoPagoProveedor = metodoPago
            };

            _context.MovimientosCuentaProveedor.Add(movimiento);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                mensaje = "Pago registrado correctamente.",
                idMovimiento = movimiento.IdMovimientoCuentaProveedor
            });
        }
    }
}
