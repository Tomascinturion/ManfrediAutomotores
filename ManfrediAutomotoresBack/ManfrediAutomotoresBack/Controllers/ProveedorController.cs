using Datos;
using Entidades;
using Entidades.DTOs.Proveedor;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ManfrediAutomotoresBack.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProveedorController : ControllerBase
{
    private readonly AppDbContext _context;
    public ProveedorController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/Proveedor
    [HttpGet]
    public async Task<IActionResult> ObtenerTodos()
    {
        var proveedores = await _context.Proveedores
            .AsNoTracking()
            .Select(p => new LecturaProveedorDTO
            {
                IdProveedor = p.IdProveedor,
                Nombre = p.Nombre
            })
            .ToListAsync();
        return Ok(proveedores);
    }

    // GET: api/Proveedor/5
    [HttpGet("{id}")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var proveedor = await _context.Proveedores
            .AsNoTracking()
            .Where(p => p.IdProveedor == id)
            .Select(p => new LecturaProveedorDTO
            {
                IdProveedor = p.IdProveedor,
                Nombre = p.Nombre
            })
            .FirstOrDefaultAsync();
        if (proveedor == null)
        {
            return NotFound();
        }
        return Ok(proveedor);
    }

    // POST: api/Proveedor
    [HttpPost]
    public async Task<IActionResult> Crear(
        [FromBody] CrearProveedorDTO crearProveedorDTO)
    {
        var proveedor = new Proveedor
        {
            Nombre = crearProveedorDTO.Nombre
        };
        _context.Proveedores.Add(proveedor);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(ObtenerPorId), new { id = proveedor.IdProveedor }, proveedor);
    }

    // PUT: api/Proveedor/5
    [HttpPut("{id}")]
    public async Task<IActionResult> Modificar(int id, [FromBody] ModificarProveedorDTO modificarProveedorDTO)
    {
        var proveedor = await _context.Proveedores.FindAsync(id);
        if (proveedor == null)
        {
            return NotFound(new { mensaje = "Proveedor no encontrado" });
        }
        proveedor.Nombre = modificarProveedorDTO.Nombre;
        await _context.SaveChangesAsync();
        return Ok(new { Mensaje = "Proveedor modificado correctamente.", proveedor });
    }

    // DELETE: api/Proveedor/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var proveedor = await _context.Proveedores.FindAsync(id);
        if (proveedor == null)
        {
            return NotFound(new { mensaje = "Proveedor no encontrado"});
        }
        _context.Proveedores.Remove(proveedor);
        await _context.SaveChangesAsync();
        return Ok(new { Mensaje = "Proveedor eliminado correctamente.", proveedor });
    }
}

