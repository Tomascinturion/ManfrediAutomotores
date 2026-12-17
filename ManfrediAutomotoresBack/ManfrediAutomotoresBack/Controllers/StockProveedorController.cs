using Datos;
using Entidades;
using Entidades.DTOs.Proveedor;
using Entidades.DTOs.StockProveedor;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ManfrediAutomotoresBack.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class StockProveedorController : ControllerBase
{
    private readonly AppDbContext _context;
    public StockProveedorController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/StockProveedor
    [HttpGet]
    public async Task<IActionResult> ObtenerTodos()
    {
        var catalogo = await _context.StockProveedor
            .AsNoTracking()
            .Select(c => new LecturaCatalogoDTO
            {
                Marca = c.Marca,
                Modelo = c.Modelo,
                PrecioLista = c.PrecioLista,
                PrecioReferencia = c.PrecioReferencia,
                IdProveedor = c.Proveedor.IdProveedor,
                IdStockProveedor = c.IdStockProveedor


            })
            .ToListAsync();
        return Ok(catalogo);
    }
    // GET: api/StockProveedor/5
    [HttpGet("{id}")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var catalogo = await _context.StockProveedor
            .AsNoTracking()
            .Where(s => s.IdStockProveedor == id)
            .Select(s => new LecturaCatalogoDTO
            {
                IdStockProveedor = s.IdStockProveedor,
                IdProveedor = s.Proveedor.IdProveedor,
                Marca = s.Marca,
                Modelo = s.Modelo,
                PrecioLista = s.PrecioLista,
                PrecioReferencia = s.PrecioReferencia
            })
            .FirstOrDefaultAsync();

        if (catalogo == null)
            return NotFound(new { mensaje = "No se encontró el modelo en el catálogo." });

        return Ok(catalogo);
    }
    // GET: api/StockProveedor/Proveedor/5
    [HttpGet("Proveedor/{idProveedor}")]
    public async Task<IActionResult> ObtenerPorProveedor(int idProveedor)
    {
        var proveedorExiste = await _context.Proveedores
            .AnyAsync(p => p.IdProveedor == idProveedor);

        if (!proveedorExiste)
            return NotFound("No se encontró el proveedor.");

        var stocks = await _context.StockProveedor
            .AsNoTracking()
            .Where(s => s.Proveedor.IdProveedor == idProveedor)
            .Select(s => new LecturaCatalogoDTO
            {
                IdStockProveedor = s.IdStockProveedor,
                Marca = s.Marca,
                Modelo = s.Modelo,
                PrecioLista = s.PrecioLista,
                PrecioReferencia = s.PrecioReferencia,
                IdProveedor = s.Proveedor.IdProveedor
            })
            .ToListAsync();

        return Ok(stocks);
    }

    // POST: api/StockProveedor
    [HttpPost]
    public async Task<IActionResult> Agregar(
        [FromBody] AgregarCatalogoDTO dto)
    {
        var proveedor = await _context.Proveedores
            .FirstOrDefaultAsync(p => p.IdProveedor == dto.IdProveedor);

        if (proveedor == null)
            return NotFound(new { mensaje = "No se encontró el proveedor." });

        if (dto.PrecioLista <= 0 || dto.PrecioReferencia <= 0)
        {
            return BadRequest(new
            {
                mensaje = "Los precios deben ser mayores a cero."
            });
        }

        var catalogo = new StockProveedor
        {
            Proveedor = proveedor,
            Marca = dto.Marca,
            Modelo = dto.Modelo,
            PrecioLista = dto.PrecioLista,
            PrecioReferencia = dto.PrecioReferencia
        };

        _context.StockProveedor.Add(catalogo);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Modelo agregado al catálogo correctamente.",
            idStockProveedor = catalogo.IdStockProveedor
        });
    }

    // PUT: api/StockProveedor/5
    [HttpPut("{id}")]
    public async Task<IActionResult> Modificar(
        int id,
        [FromBody] ModificarCatalogoDTO dto)
    {
        var catalogo = await _context.StockProveedor
            .FirstOrDefaultAsync(s => s.IdStockProveedor == id);

        if (catalogo == null)
            return NotFound(new { mensaje = "No se encontró el modelo en el catálogo." });

        var proveedor = await _context.Proveedores
            .FirstOrDefaultAsync(p => p.IdProveedor == dto.IdProveedor);

        if (proveedor == null)
            return NotFound(new { mensaje = "No se encontró el proveedor." });

        if (dto.PrecioLista <= 0 || dto.PrecioReferencia <= 0)
        {
            return BadRequest(new
            {
                mensaje = "Los precios deben ser mayores a cero."
            });
        }

        catalogo.Proveedor = proveedor;
        catalogo.Marca = dto.Marca;
        catalogo.Modelo = dto.Modelo;
        catalogo.PrecioLista = dto.PrecioLista;
        catalogo.PrecioReferencia = dto.PrecioReferencia;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Modelo modificado correctamente."
        });
    }

    // DELETE: api/StockProveedor/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var catalogo = await _context.StockProveedor
            .FirstOrDefaultAsync(s => s.IdStockProveedor == id);

        if (catalogo == null)
            return NotFound(new { mensaje = "No se encontró el modelo en el catálogo." });

        var tieneVentas = await _context.Ventas
            .AnyAsync(v => v.StockProveedor != null &&
                           v.StockProveedor.IdStockProveedor == id);

        var tieneCompras = await _context.DetallesCompra
            .AnyAsync(d => d.StockProveedor != null &&
                           d.StockProveedor.IdStockProveedor == id);

        if (tieneVentas || tieneCompras)
        {
            return Conflict(new
            {
                mensaje = "No se puede eliminar un modelo que tiene ventas o compras registradas."
            });
        }

        _context.StockProveedor.Remove(catalogo);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Modelo eliminado del catálogo correctamente."
        });
    }
}
