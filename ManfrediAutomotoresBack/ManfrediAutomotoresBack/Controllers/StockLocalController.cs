
using Datos;
using Entidades;
using Entidades.DTOs.StockLocal;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ManfrediAutomotoresBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StockLocalController : ControllerBase
    {
        private readonly AppDbContext _context;

        public StockLocalController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/StockLocal
        [HttpGet]
        public async Task<IActionResult> ObtenerStockLocal()
        {
            var stocks = await _context.StockLocal
                .AsNoTracking()
                .Select(s => new LecturaStockLocalDTO
                {
                    IdStockLocal = s.IdStockLocal,
                    IdDetalleCompra = s.DetalleCompra.IdDetalleCompra,

                    Marca = s.DetalleCompra.Marca,
                    Modelo = s.DetalleCompra.Modelo,
                    Anio = s.DetalleCompra.Anio,
                    Color = s.DetalleCompra.Color,

                    NombreProveedor = s.DetalleCompra.Compra.Proveedor != null
                        ? s.DetalleCompra.Compra.Proveedor.Nombre
                        : "Particular",

                    Estado = s.Estado,

                    PrecioReferencia = s.DetalleCompra.StockProveedor != null
                        ? s.DetalleCompra.StockProveedor.PrecioReferencia
                        : 0
                })
                .ToListAsync();

            return Ok(stocks);
        }

        // GET: api/StockLocal/5
        [HttpGet("{id}")]
        public async Task<IActionResult> ObtenerStockLocalPorId(int id)
        {
            var stock = await _context.StockLocal
                .AsNoTracking()
                .Where(s => s.IdStockLocal == id)
                .Select(s => new LecturaStockLocalDTO
                {
                    IdStockLocal = s.IdStockLocal,
                    IdDetalleCompra = s.DetalleCompra.IdDetalleCompra,
                    Estado = s.Estado,
                    Marca = s.DetalleCompra.Marca,
                    Modelo = s.DetalleCompra.Modelo,
                    Anio = s.DetalleCompra.Anio,
                    Color = s.DetalleCompra.Color,
                    NombreProveedor = s.DetalleCompra.Compra.Proveedor != null
                        ? s.DetalleCompra.Compra.Proveedor.Nombre
                        : "Particular",
                    PrecioReferencia = s.DetalleCompra.StockProveedor != null
                        ? s.DetalleCompra.StockProveedor.PrecioReferencia
                        : 0,
                })
                .FirstOrDefaultAsync();

            if (stock == null)
                return NotFound("No se encontró la unidad de stock.");

            return Ok(stock);
        }

        // PUT: api/StockLocal/5
        [HttpPut("{id}")]
        public async Task<IActionResult> ModificarStockLocal(
            int id,
            ModificarStockLocalDTO dto)
        {
            var stock = await _context.StockLocal
                .FirstOrDefaultAsync(s => s.IdStockLocal == id);

            if (stock == null)
                return NotFound("No se encontró la unidad de stock.");

            if (!Enum.IsDefined(typeof(EstadoStockLocal), dto.Estado))
                return BadRequest("El estado indicado no es válido.");

            // La venta debe modificar el estado a Vendido.
            if (dto.Estado == EstadoStockLocal.Vendido)
            {
                return BadRequest(
                    "El estado Vendido se asigna al registrar una venta.");
            }

            // No permitimos modificar manualmente una moto ya vendida.
            if (stock.Estado == EstadoStockLocal.Vendido)
            {
                return Conflict(
                    "No se puede modificar el estado de una moto vendida desde este módulo.");
            }

            stock.Estado = dto.Estado;

            await _context.SaveChangesAsync();

            return Ok("Unidad de stock modificada correctamente.");
        }
    }
}
