
using Datos;
using Entidades;
using Entidades.DTOs.MetodoPagoProveedor;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace ManfrediAutomotoresBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class MetodoPagoProveedorController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MetodoPagoProveedorController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/MetodoPagoProveedor/Proveedor/1
        [HttpGet("Proveedor/{idProveedor}")]
        public async Task<ActionResult<List<LecturaMetodoPagoProveedorDTO>>> ObtenerPorProveedor(
            int idProveedor)
        {
            var proveedorExiste = await _context.Proveedores
                .AnyAsync(p => p.IdProveedor == idProveedor);

            if (!proveedorExiste)
                return NotFound("El proveedor no existe.");

            var metodos = await _context.MetodosPagoProveedor
                .Where(m => m.Proveedor.IdProveedor == idProveedor)
                .OrderBy(m => m.Nombre)
                .Select(m => new LecturaMetodoPagoProveedorDTO
                {
                    IdMetodoPagoProveedor = m.IdMetodoPagoProveedor,
                    IdProveedor = m.Proveedor.IdProveedor,
                    Nombre = m.Nombre,
                    EsPagoDirecto = m.EsPagoDirecto,
                    Activo = m.Activo
                })
                .ToListAsync();

            return Ok(metodos);
        }

        // POST: api/MetodoPagoProveedor/Proveedor/1
        [HttpPost("Proveedor/{idProveedor}")]
        public async Task<ActionResult<LecturaMetodoPagoProveedorDTO>> Agregar(
            int idProveedor,
            [FromBody] AgregarMetodoPagoProveedorDTO dto)
        {
            var nombre = dto.Nombre?.Trim();

            if (string.IsNullOrWhiteSpace(nombre))
                return BadRequest("El nombre del método de pago es obligatorio.");

            if (nombre.Length > 100)
                return BadRequest("El nombre no puede superar los 100 caracteres.");

            var proveedor = await _context.Proveedores
                .FirstOrDefaultAsync(p => p.IdProveedor == idProveedor);

            if (proveedor == null)
                return NotFound("El proveedor no existe.");

            var metodoDuplicado = await _context.MetodosPagoProveedor
                .AnyAsync(m =>
                    m.Proveedor.IdProveedor == idProveedor &&
                    m.Nombre.ToLower() == nombre.ToLower());

            if (metodoDuplicado)
                return BadRequest("El proveedor ya tiene registrado un método de pago con ese nombre.");

            var metodo = new MetodoPagoProveedor
            {
                Nombre = nombre,
                EsPagoDirecto = dto.EsPagoDirecto,
                Activo = true,
                Proveedor = proveedor
            };

            _context.MetodosPagoProveedor.Add(metodo);
            await _context.SaveChangesAsync();

            var respuesta = new LecturaMetodoPagoProveedorDTO
            {
                IdMetodoPagoProveedor = metodo.IdMetodoPagoProveedor,
                IdProveedor = proveedor.IdProveedor,
                Nombre = metodo.Nombre,
                EsPagoDirecto = metodo.EsPagoDirecto,
                Activo = metodo.Activo
            };

            return CreatedAtAction(
                nameof(ObtenerPorProveedor),
                new { idProveedor },
                respuesta);
        }

        // PUT: api/MetodoPagoProveedor/1
        [HttpPut("{id}")]
        public async Task<IActionResult> Modificar(
            int id,
            [FromBody] ModificarMetodoPagoProveedorDTO dto)
        {
            var nombre = dto.Nombre?.Trim();

            if (string.IsNullOrWhiteSpace(nombre))
                return BadRequest("El nombre del método de pago es obligatorio.");

            if (nombre.Length > 100)
                return BadRequest("El nombre no puede superar los 100 caracteres.");

            var metodo = await _context.MetodosPagoProveedor
                .Include(m => m.Proveedor)
                .FirstOrDefaultAsync(m => m.IdMetodoPagoProveedor == id);

            if (metodo == null)
                return NotFound("El método de pago no existe.");

            var metodoDuplicado = await _context.MetodosPagoProveedor
                .AnyAsync(m =>
                    m.Proveedor.IdProveedor == metodo.Proveedor.IdProveedor &&
                    m.IdMetodoPagoProveedor != id &&
                    m.Nombre.ToLower() == nombre.ToLower());

            if (metodoDuplicado)
                return BadRequest("El proveedor ya tiene otro método de pago con ese nombre.");

            // No permitimos cambiar la modalidad si el método ya tiene movimientos históricos.
            if (metodo.EsPagoDirecto != dto.EsPagoDirecto)
            {
                var tienePagos = await _context.PagosVenta
                    .AnyAsync(p =>
                        p.MetodoPagoProveedor != null &&
                        p.MetodoPagoProveedor.IdMetodoPagoProveedor == id);

                var tieneMovimientos = await _context.MovimientosCuentaProveedor
                    .AnyAsync(m =>
                        m.MetodoPagoProveedor != null &&
                        m.MetodoPagoProveedor.IdMetodoPagoProveedor == id);

                if (tienePagos || tieneMovimientos)
                {
                    return BadRequest(
                        "No se puede cambiar la modalidad de un método que ya tiene movimientos registrados. Desactivalo y creá uno nuevo.");
                }
            }

            metodo.Nombre = nombre;
            metodo.EsPagoDirecto = dto.EsPagoDirecto;
            metodo.Activo = dto.Activo;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                mensaje = "Metodo de pago modificado correctamente.",
                metodo = new LecturaMetodoPagoProveedorDTO
                {
                    IdMetodoPagoProveedor = metodo.IdMetodoPagoProveedor,
                    IdProveedor = metodo.Proveedor.IdProveedor,
                    Nombre = metodo.Nombre,
                    EsPagoDirecto = metodo.EsPagoDirecto,
                    Activo = metodo.Activo
                }
            });
        }

        // DELETE: api/MetodoPagoProveedor/1
        [HttpDelete("{id}")]
        public async Task<IActionResult> Desactivar(int id)
        {
            var metodo = await _context.MetodosPagoProveedor
                .FirstOrDefaultAsync(m => m.IdMetodoPagoProveedor == id);

            if (metodo == null)
                return NotFound("El método de pago no existe.");

            if (!metodo.Activo)
                return NoContent();

            metodo.Activo = false;

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
