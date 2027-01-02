using Datos;
using Entidades;
using Entidades.DTOs.Compra;
using Entidades.DTOs.DetalleCompra;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ManfrediAutomotoresBack.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CompraController : Controller
{
    private readonly AppDbContext _context;
    public CompraController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/Compra
    [HttpGet]
    public async Task<IActionResult> ObtenerCompras()
    {
        var compras = await _context.Compras
            .AsNoTracking()
            .Select(c => new LecturaCompraDTO
            {
                IdCompra = c.IdCompra,
                FechaCompra = c.FechaCompra,
                MontoCompra = c.MontoCompra,
                IdProveedor = c.Proveedor != null
                    ? c.Proveedor.IdProveedor
                    : null,

                Detalles = c.Detalles.Select(d =>
                    new LecturaDetalleCompraDTO
                    {
                        IdDetalleCompra = d.IdDetalleCompra,
                        Cantidad = d.Cantidad,
                        PrecioUnitario = d.PrecioUnitario,
                        Marca = d.Marca,
                        Modelo = d.Modelo,
                        Anio = d.Anio,
                        Kilometraje = d.Kilometraje,
                        Color = d.Color,
                        ParaStockLocal = d.ParaStockLocal,
                        IdStockProveedor = d.StockProveedor != null
                            ? d.StockProveedor.IdStockProveedor
                            : null
                    }).ToList()
            })
            .ToListAsync();

        return Ok(compras);
    }

    // GET: api/Compra/5
    [HttpGet("{id}")]
    public async Task<IActionResult> ObtenerCompra(int id)
    {
        var compra = await _context.Compras
            .AsNoTracking()
            .Where(c => c.IdCompra == id)
            .Select(c => new LecturaCompraDTO
            {
                IdCompra = c.IdCompra,
                FechaCompra = c.FechaCompra,
                MontoCompra = c.MontoCompra,
                IdProveedor = c.Proveedor != null
                    ? c.Proveedor.IdProveedor
                    : null,

                Detalles = c.Detalles.Select(d =>
                    new LecturaDetalleCompraDTO
                    {
                        IdDetalleCompra = d.IdDetalleCompra,
                        Cantidad = d.Cantidad,
                        PrecioUnitario = d.PrecioUnitario,
                        Marca = d.Marca,
                        Modelo = d.Modelo,
                        Anio = d.Anio,
                        Kilometraje = d.Kilometraje,
                        Color = d.Color,
                        ParaStockLocal = d.ParaStockLocal,
                        IdStockProveedor = d.StockProveedor != null
                            ? d.StockProveedor.IdStockProveedor
                            : null
                    }).ToList()
            })
            .FirstOrDefaultAsync();

        if (compra == null)
            return NotFound("No se encontró la compra.");

        return Ok(compra);
    }

    // POST: api/Compra
    [HttpPost]
    public async Task<IActionResult> AgregarCompra(
        AgregarCompraDTO dto)
    {
        Proveedor? proveedor = null;

        if (dto.IdProveedor.HasValue)
        {
            proveedor = await _context.Proveedores
                .FirstOrDefaultAsync(p =>
                    p.IdProveedor == dto.IdProveedor.Value);

            if (proveedor == null)
                return BadRequest("El proveedor indicado no existe.");
        }

        var compra = new Compra
        {
            FechaCompra = dto.FechaCompra.ToUniversalTime(),
            MontoCompra = dto.MontoCompra,
            Proveedor = proveedor
        };

        foreach (var detalleDTO in dto.Detalles)
        {
            StockProveedor? stockProveedor = null;

            if (detalleDTO.IdStockProveedor.HasValue)
            {
                stockProveedor = await _context.StockProveedor
                    .Include(s => s.Proveedor)
                    .FirstOrDefaultAsync(s =>
                        s.IdStockProveedor ==
                        detalleDTO.IdStockProveedor.Value);

                if (stockProveedor == null)
                    return BadRequest(
                        "El modelo del catálogo indicado no existe.");

                if (proveedor == null ||
                    stockProveedor.Proveedor.IdProveedor != proveedor.IdProveedor)
                {
                    return BadRequest(
                        "El modelo del catálogo no pertenece al proveedor de la compra.");
                }
            }

            var detalle = new DetalleCompra
            {
                Cantidad = detalleDTO.Cantidad,
                PrecioUnitario = detalleDTO.PrecioUnitario,
                Marca = detalleDTO.Marca,
                Modelo = detalleDTO.Modelo,
                Anio = detalleDTO.Anio,
                Kilometraje = detalleDTO.Kilometraje,
                Color = detalleDTO.Color,
                ParaStockLocal = detalleDTO.ParaStockLocal,
                StockProveedor = stockProveedor
            };

            compra.Detalles.Add(detalle);

            // Si la compra es para stock local,
            // se crean las unidades correspondientes.
            if (detalleDTO.ParaStockLocal)
            {
                for (int i = 0; i < detalleDTO.Cantidad; i++)
                {
                    detalle.UnidadesStock.Add(new StockLocal
                    {
                        Estado = EstadoStockLocal.Disponible
                    });
                }
            }
        }

        _context.Compras.Add(compra);

        // Si la compra es de un proveedor y está destinada
        // al stock local, generamos el cargo en su cuenta corriente.
        if (proveedor != null && compra.Detalles.Any(d => d.ParaStockLocal))
        {
            var movimiento = new MovimientoCuentaProveedor
            {
                Fecha = compra.FechaCompra,
                Tipo = TipoMovimientoProveedor.Cargo,
                Monto = compra.MontoCompra,
                Descripcion = "Compra para stock local",
                Proveedor = proveedor,
                Compra = compra
            };

            _context.Set<MovimientoCuentaProveedor>().Add(movimiento);
        }

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(ObtenerCompra),
            new { id = compra.IdCompra },
            new
            {
                mensaje = "Compra registrada correctamente.",
                idCompra = compra.IdCompra
            });
    }

    // PUT: api/Compra/5
    [HttpPut("{id}")]
    public async Task<IActionResult> ModificarCompra(
        int id,
        ModificarCompraDTO dto)
    {
        var compra = await _context.Compras
            .Include(c => c.Detalles)
                .ThenInclude(d => d.UnidadesStock)
            .FirstOrDefaultAsync(c => c.IdCompra == id);

        if (compra == null)
            return NotFound("No se encontró la compra.");

        // Validaciones generales.
        if (dto.MontoCompra < 0)
            return BadRequest("El monto de la compra no puede ser negativo.");

        if (dto.Detalles == null)
            return BadRequest("Debe indicar los detalles de la compra.");

        if (dto.Detalles.Any(d =>
            d.Cantidad <= 0 || d.PrecioUnitario < 0))
        {
            return BadRequest(
                "La cantidad debe ser mayor a cero y el precio unitario no puede ser negativo.");
        }

        // Evitamos recibir dos veces el mismo detalle.
        var idsRecibidos = dto.Detalles
            .Where(d => d.IdDetalleCompra.HasValue)
            .Select(d => d.IdDetalleCompra!.Value)
            .ToList();

        if (idsRecibidos.Distinct().Count() != idsRecibidos.Count)
            return BadRequest("Hay detalles duplicados en la solicitud.");

        // Comprobamos que todos los IDs recibidos pertenezcan a esta compra.
        if (idsRecibidos.Any(idDetalle =>
            !compra.Detalles.Any(d => d.IdDetalleCompra == idDetalle)))
        {
            return BadRequest(
                "Uno de los detalles indicados no pertenece a esta compra.");
        }

        // Buscamos el proveedor.
        Proveedor? proveedor = null;

        if (dto.IdProveedor.HasValue)
        {
            proveedor = await _context.Proveedores
                .FirstOrDefaultAsync(p =>
                    p.IdProveedor == dto.IdProveedor.Value);

            if (proveedor == null)
                return BadRequest("El proveedor indicado no existe.");
        }

        // Identificamos los detalles que se quieren eliminar.
        var detallesEliminar = compra.Detalles
            .Where(d => !idsRecibidos.Contains(d.IdDetalleCompra))
            .ToList();

        // No permitimos eliminar detalles con motos vendidas o reservadas.
        if (detallesEliminar.Any(d =>
            d.UnidadesStock.Any(u =>
                u.Estado != EstadoStockLocal.Disponible)))
        {
            return Conflict(
                "No se puede eliminar un detalle que tiene motos vendidas o reservadas.");
        }

        // Validamos los detalles que se van a modificar.
        foreach (var detalleDTO in dto.Detalles)
        {
            if (!detalleDTO.IdDetalleCompra.HasValue)
                continue;

            var detalle = compra.Detalles.First(d =>
                d.IdDetalleCompra == detalleDTO.IdDetalleCompra.Value);

            int cantidadDeseada = detalleDTO.ParaStockLocal
                ? detalleDTO.Cantidad
                : 0;

            int cantidadActual = detalle.UnidadesStock.Count;

            if (cantidadDeseada < cantidadActual)
            {
                int unidadesAEliminar = cantidadActual - cantidadDeseada;

                int disponibles = detalle.UnidadesStock.Count(u =>
                    u.Estado == EstadoStockLocal.Disponible);

                if (disponibles < unidadesAEliminar)
                {
                    return Conflict(
                        $"No se puede reducir la cantidad del modelo {detalle.Modelo} porque algunas motos están vendidas o reservadas.");
                }
            }
        }

        // Actualizamos los datos generales de la compra.
        compra.FechaCompra = dto.FechaCompra.ToUniversalTime();
        compra.MontoCompra = dto.MontoCompra;
        compra.Proveedor = proveedor;
        compra.FechaModificacion = DateTime.UtcNow;
        compra.MotivoModificacion = dto.MotivoModificacion;

        if (string.IsNullOrWhiteSpace(dto.MotivoModificacion))
            return BadRequest("Debe indicar el motivo de la modificación.");

        // Eliminamos los detalles que ya no vienen en el DTO.
        foreach (var detalle in detallesEliminar)
        {
            _context.RemoveRange(detalle.UnidadesStock);
            compra.Detalles.Remove(detalle);
            _context.DetallesCompra.Remove(detalle);
        }

        // Procesamos los detalles recibidos.
        foreach (var detalleDTO in dto.Detalles)
        {
            StockProveedor? stockProveedor = null;

            if (detalleDTO.IdStockProveedor.HasValue)
            {
                stockProveedor = await _context.StockProveedor
                    .Include(s => s.Proveedor)
                    .FirstOrDefaultAsync(s =>
                        s.IdStockProveedor ==
                        detalleDTO.IdStockProveedor.Value);

                if (stockProveedor == null)
                    return BadRequest(
                        "El modelo del catálogo indicado no existe.");

                if (proveedor == null ||
                    stockProveedor.Proveedor.IdProveedor != proveedor.IdProveedor)
                {
                    return BadRequest(
                        "El modelo del catálogo no pertenece al proveedor de la compra.");
                }
            }

            DetalleCompra detalle;

            if (detalleDTO.IdDetalleCompra.HasValue)
            {
                detalle = compra.Detalles.First(d =>
                    d.IdDetalleCompra == detalleDTO.IdDetalleCompra.Value);
            }
            else
            {
                detalle = new DetalleCompra();
                compra.Detalles.Add(detalle);
            }

            // Actualizamos los datos del detalle.
            detalle.Cantidad = detalleDTO.Cantidad;
            detalle.PrecioUnitario = detalleDTO.PrecioUnitario;
            detalle.Marca = detalleDTO.Marca;
            detalle.Modelo = detalleDTO.Modelo;
            detalle.Anio = detalleDTO.Anio;
            detalle.Kilometraje = detalleDTO.Kilometraje;
            detalle.Color = detalleDTO.Color;
            detalle.ParaStockLocal = detalleDTO.ParaStockLocal;
            detalle.StockProveedor = stockProveedor;

            // Calculamos cuántas unidades debería tener en StockLocal.
            int cantidadDeseada = detalleDTO.ParaStockLocal
                ? detalleDTO.Cantidad
                : 0;

            int cantidadActual = detalle.UnidadesStock.Count;

            // Si faltan unidades, las creamos.
            if (cantidadDeseada > cantidadActual)
            {
                int cantidadAgregar = cantidadDeseada - cantidadActual;

                for (int i = 0; i < cantidadAgregar; i++)
                {
                    detalle.UnidadesStock.Add(new StockLocal
                    {
                        Estado = EstadoStockLocal.Disponible
                    });
                }
            }
            // Si sobran unidades, eliminamos las disponibles.
            else if (cantidadDeseada < cantidadActual)
            {
                int cantidadEliminar = cantidadActual - cantidadDeseada;

                var unidadesEliminar = detalle.UnidadesStock
                    .Where(u => u.Estado == EstadoStockLocal.Disponible)
                    .Take(cantidadEliminar)
                    .ToList();

                _context.RemoveRange(unidadesEliminar);
            }
        }

        // Buscamos si esta compra ya tiene un movimiento de cargo.
        var movimientoCargo = await _context.Set<MovimientoCuentaProveedor>()
            .FirstOrDefaultAsync(m =>
                m.Compra != null &&
                m.Compra.IdCompra == id &&
                m.Tipo == TipoMovimientoProveedor.Cargo);

        // Determinamos si la compra debe generar un cargo.
        bool debeGenerarCargo =
            proveedor != null &&
            compra.Detalles.Any(d => d.ParaStockLocal);

        if (debeGenerarCargo)
        {
            if (movimientoCargo == null)
            {
                // Si antes no generaba deuda, creamos el movimiento.
                movimientoCargo = new MovimientoCuentaProveedor
                {
                    Tipo = TipoMovimientoProveedor.Cargo,
                    Compra = compra
                };

                _context.Set<MovimientoCuentaProveedor>().Add(movimientoCargo);
            }

            // Actualizamos los datos del movimiento.
            movimientoCargo.Fecha = compra.FechaCompra;
            movimientoCargo.Monto = compra.MontoCompra;
            movimientoCargo.Descripcion = "Compra para stock local";
            movimientoCargo.Proveedor = proveedor!;
        }
        else
        {
            // Si dejó de generar deuda, eliminamos el cargo anterior.
            if (movimientoCargo != null)
            {
                _context.Set<MovimientoCuentaProveedor>().Remove(movimientoCargo);
            }
        }

        await _context.SaveChangesAsync();

        return Ok("Compra modificada correctamente.");
    }

    // DELETE: api/Compra/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> EliminarCompra(int id)
    {
        var compra = await _context.Compras
            .Include(c => c.Detalles)
                .ThenInclude(d => d.UnidadesStock)
            .FirstOrDefaultAsync(c => c.IdCompra == id);

        if (compra == null)
            return NotFound("No se encontró la compra.");

        // No permitimos eliminar compras con motos vendidas o reservadas.
        if (compra.Detalles.Any(d =>
            d.UnidadesStock.Any(u =>
                u.Estado != EstadoStockLocal.Disponible)))
        {
            return Conflict(
                "No se puede eliminar la compra porque tiene motos vendidas o reservadas.");
        }

        // Eliminamos las unidades del stock local.
        foreach (var detalle in compra.Detalles)
        {
            _context.StockLocal.RemoveRange(detalle.UnidadesStock);
        }

        // Eliminamos los detalles de la compra.
        _context.DetallesCompra.RemoveRange(compra.Detalles);

        // Eliminamos la compra.
        _context.Compras.Remove(compra);

        await _context.SaveChangesAsync();

        return Ok("Compra y sus unidades de stock eliminadas correctamente.");
    }
}


