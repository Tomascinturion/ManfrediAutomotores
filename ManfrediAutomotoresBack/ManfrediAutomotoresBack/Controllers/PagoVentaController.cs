
using Datos;
using Entidades;
using Entidades.DTOs.PagoVenta;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ManfrediAutomotoresBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PagoVentaController : ControllerBase
    {
        private readonly AppDbContext _context;

        public PagoVentaController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/PagoVenta
        [HttpGet]
        public async Task<IActionResult> ObtenerPagos()
        {
            var pagos = await _context.PagosVenta
                .AsNoTracking()
                .Select(p => new LecturaPagoVentaDTO
                {
                    IdPagoVenta = p.IdPagoVenta,
                    FechaPago = p.FechaPago,
                    Monto = p.Monto,
                    MetodoPago = p.MetodoPago,
                    IdVenta = p.Venta.IdVenta
                })
                .ToListAsync();

            return Ok(pagos);
        }

        // GET: api/PagoVenta/5
        [HttpGet("{id}")]
        public async Task<IActionResult> ObtenerPagoPorId(int id)
        {
            var pago = await _context.PagosVenta
                .AsNoTracking()
                .Where(p => p.IdPagoVenta == id)
                .Select(p => new LecturaPagoVentaDTO
                {
                    IdPagoVenta = p.IdPagoVenta,
                    FechaPago = p.FechaPago,
                    Monto = p.Monto,
                    MetodoPago = p.MetodoPago,
                    IdVenta = p.Venta.IdVenta
                })
                .FirstOrDefaultAsync();

            if (pago == null)
                return NotFound("No se encontró el pago.");

            return Ok(pago);
        }

        // GET: api/PagoVenta/Venta/5
        [HttpGet("Venta/{idVenta}")]
        public async Task<IActionResult> ObtenerPagosPorVenta(int idVenta)
        {
            var existeVenta = await _context.Ventas
                .AnyAsync(v => v.IdVenta == idVenta);

            if (!existeVenta)
                return NotFound("No se encontró la venta.");

            var pagos = await _context.PagosVenta
                .AsNoTracking()
                .Where(p => p.Venta.IdVenta == idVenta)
                .Select(p => new LecturaPagoVentaDTO
                {
                    IdPagoVenta = p.IdPagoVenta,
                    FechaPago = p.FechaPago,
                    Monto = p.Monto,
                    MetodoPago = p.MetodoPago,
                    IdVenta = p.Venta.IdVenta
                })
                .ToListAsync();

            return Ok(pagos);
        }

        // POST: api/PagoVenta
        [HttpPost]
        public async Task<IActionResult> AgregarPagoVenta(
            AgregarPagoVentaExistenteDTO dto)
        {
            if (dto.Monto <= 0)
                return BadRequest("El monto del pago debe ser mayor a cero.");

            if (string.IsNullOrWhiteSpace(dto.MetodoPago))
                return BadRequest("Debe indicar el método de pago.");

            var venta = await _context.Ventas
                .Include(v => v.Pagos)
                .FirstOrDefaultAsync(v => v.IdVenta == dto.IdVenta);

            if (venta == null)
                return NotFound("No se encontró la venta.");

            var totalPagado = venta.Pagos.Sum(p => p.Monto);
            var saldoPendiente = venta.MontoVenta - totalPagado;

            if (dto.Monto > saldoPendiente)
                return BadRequest("El pago supera el saldo pendiente de la venta.");

            var pago = new PagoVenta
            {
                FechaPago = DateTime.SpecifyKind(dto.FechaPago, DateTimeKind.Utc),
                Monto = dto.Monto,
                MetodoPago = dto.MetodoPago,
                Venta = venta
            };

            _context.PagosVenta.Add(pago);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                Mensaje = "Pago registrado correctamente.",
                IdPagoVenta = pago.IdPagoVenta
            });
        }

        // PUT: api/PagoVenta/5
        [HttpPut("{id}")]
        public async Task<IActionResult> ModificarPagoVenta(
            int id,
            ModificarPagoVentaDTO dto)
        {
            var pago = await _context.PagosVenta
                .Include(p => p.Venta)
                    .ThenInclude(v => v.Pagos)
                .FirstOrDefaultAsync(p => p.IdPagoVenta == id);

            if (pago == null)
                return NotFound("No se encontró el pago.");

            if (dto.Monto <= 0)
                return BadRequest("El monto del pago debe ser mayor a cero.");

            if (string.IsNullOrWhiteSpace(dto.MetodoPago))
                return BadRequest("Debe indicar el método de pago.");

            // Calcular el total pagado sin contar el pago que estamos modificando.
            var totalOtrosPagos = pago.Venta.Pagos
                .Where(p => p.IdPagoVenta != id)
                .Sum(p => p.Monto);

            if (totalOtrosPagos + dto.Monto > pago.Venta.MontoVenta)
                return BadRequest("El nuevo monto supera el saldo disponible de la venta.");

            pago.FechaPago = DateTime.SpecifyKind(dto.FechaPago, DateTimeKind.Utc);
            pago.Monto = dto.Monto;
            pago.MetodoPago = dto.MetodoPago;

            await _context.SaveChangesAsync();

            return Ok("Pago modificado correctamente.");
        }
    }
}
