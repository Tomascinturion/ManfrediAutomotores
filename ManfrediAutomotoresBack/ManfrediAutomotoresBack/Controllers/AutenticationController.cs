
using Entidades.DTOs.Admin;
using ManfrediAutomotoresBack.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ManfrediAutomotoresBack.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AutenticacionController : ControllerBase
{
    private readonly AutenticacionService _autenticacionService;

    public AutenticacionController(
        AutenticacionService autenticacionService)
    {
        _autenticacionService = autenticacionService;
    }

    [AllowAnonymous]
    [HttpPost("Login")]
    public async Task<IActionResult> Login(
        [FromBody] LoginAdministradorDTO dto)
    {
        var respuesta = await _autenticacionService.IniciarSesion(dto);

        if (respuesta == null)
        {
            return Unauthorized(new
            {
                mensaje = "Usuario o contraseña incorrectos."
            });
        }

        return Ok(respuesta);
    }
}
