
using Datos;
using Entidades;
using Entidades.DTOs.Cliente;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ManfrediAutomotoresBack.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ClienteController : ControllerBase
{
    private readonly AppDbContext _context;

    public ClienteController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/Cliente
    [HttpGet]
    public async Task<IActionResult> ObtenerTodos()
    {
        var clientes = await _context.Clientes
            .AsNoTracking()
            .Select(c => new LecturaClienteDTO
            {
                IdCliente = c.IdCliente,
                Nombre = c.Nombre,
                Apellido = c.Apellido,
                Telefono = c.Telefono,
                DNI = c.DNI,
                Cuil = c.Cuil,
                Localidad = c.Localidad,
                Domicilio = c.Domicilio,
                CP = c.CP,
                EstadoCivil = c.EstadoCivil,
                EstadoLaboral = c.EstadoLaboral
            })
            .ToListAsync();

        return Ok(clientes);
    }

    // GET: api/Cliente/5
    [HttpGet("{id}")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var cliente = await _context.Clientes
            .AsNoTracking()
            .Where(c => c.IdCliente == id)
            .Select(c => new LecturaClienteDTO
            {
                IdCliente = c.IdCliente,
                Nombre = c.Nombre,
                Apellido = c.Apellido,
                Telefono = c.Telefono,
                DNI = c.DNI,
                Cuil = c.Cuil,
                Localidad = c.Localidad,
                Domicilio = c.Domicilio,
                CP = c.CP,
                EstadoCivil = c.EstadoCivil,
                EstadoLaboral = c.EstadoLaboral
            })
            .FirstOrDefaultAsync();

        if (cliente == null)
            return NotFound(new { mensaje = "No se encontró el cliente." });

        return Ok(cliente);
    }

    // POST: api/Cliente
    [HttpPost]
    public async Task<IActionResult> Crear(
        [FromBody] CrearClienteDTO dto)
    {
        var existe = await _context.Clientes.AnyAsync(c =>
            c.DNI == dto.DNI || c.Cuil == dto.Cuil);

        if (existe)
        {
            return Conflict(new
            {
                mensaje = "Ya existe un cliente con ese DNI o CUIL."
            });
        }

        var cliente = new Cliente
        {
            Nombre = dto.Nombre,
            Apellido = dto.Apellido,
            Telefono = dto.Telefono,
            DNI = dto.DNI,
            Cuil = dto.Cuil,
            Localidad = dto.Localidad,
            Domicilio = dto.Domicilio,
            CP = dto.CP,
            EstadoCivil = dto.EstadoCivil,
            EstadoLaboral = dto.EstadoLaboral
        };

        _context.Clientes.Add(cliente);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Cliente creado correctamente.",
            idCliente = cliente.IdCliente
        });
    }

    // PUT: api/Cliente/5
    [HttpPut("{id}")]
    public async Task<IActionResult> Modificar(
        int id,
        [FromBody] ModificarClienteDTO dto)
    {
        var cliente = await _context.Clientes
            .FirstOrDefaultAsync(c => c.IdCliente == id);

        if (cliente == null)
            return NotFound(new { mensaje = "No se encontró el cliente." });

        var existe = await _context.Clientes.AnyAsync(c =>
            (c.DNI == dto.DNI || c.Cuil == dto.Cuil) &&
            c.IdCliente != id);

        if (existe)
        {
            return Conflict(new
            {
                mensaje = "Otro cliente ya tiene ese DNI o CUIL."
            });
        }

        cliente.Nombre = dto.Nombre;
        cliente.Apellido = dto.Apellido;
        cliente.Telefono = dto.Telefono;
        cliente.DNI = dto.DNI;
        cliente.Cuil = dto.Cuil;
        cliente.Localidad = dto.Localidad;
        cliente.Domicilio = dto.Domicilio;
        cliente.CP = dto.CP;
        cliente.EstadoCivil = dto.EstadoCivil;
        cliente.EstadoLaboral = dto.EstadoLaboral;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Cliente modificado correctamente."
        });
    }

}
