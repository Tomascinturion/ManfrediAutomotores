
using Entidades.DTOs.Admin;
using ManfrediAutomotoresBack.Services;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ManfrediAutomotoresBack.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AutenticacionController : ControllerBase
{
    private readonly AutenticacionService _autenticacionService;
    private const string NombreCookie = "__Host-access_token";
    private readonly IAntiforgery _antiforgery;
    public AutenticacionController(
        AutenticacionService autenticacionService,
        IAntiforgery antiforgery)
    {
        _autenticacionService = autenticacionService;
        _antiforgery = antiforgery;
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

        var opcionesCookie = new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Lax,
            Path = "/",
            Expires = DateTimeOffset.UtcNow.AddHours(8)
        };

        Response.Cookies.Append(
            NombreCookie,
            respuesta.Token,
            opcionesCookie
        );

        return Ok(new
        {
            mensaje = "Inicio de sesión exitoso."
        });
    }

    [AllowAnonymous]
    [HttpPost("Logout")]
    public IActionResult Logout()
    {
        Response.Cookies.Delete(
            NombreCookie,
            new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Lax,
                Path = "/"
            }
        );

        return Ok(new
        {
            mensaje = "Sesión cerrada correctamente."
        });
    }
    [Authorize]
    [HttpGet("Estado")]
    public IActionResult Estado()
    {
        return Ok(new
        {
            autenticado = true,
            usuario = User.Identity?.Name
        });
    }

    [AllowAnonymous]
    [HttpGet("Csrf")]
    public IActionResult ObtenerTokenCsrf()
    {
        var tokens = _antiforgery.GetAndStoreTokens(HttpContext);

        return Ok(new
        {
            token = tokens.RequestToken
        });
    }
}

