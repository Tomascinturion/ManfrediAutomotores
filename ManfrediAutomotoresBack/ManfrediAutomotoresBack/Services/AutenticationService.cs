using Datos;
using Entidades;
using Entidades.DTOs.Admin;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ManfrediAutomotoresBack.Services;

public class AutenticacionService
{
    private readonly AppDbContext _context;
    private readonly JwtService _jwtService;

    private readonly PasswordHasher<Administrador> _passwordHasher = new();

    public AutenticacionService(
        AppDbContext context,
        JwtService jwtService)
    {
        _context = context;
        _jwtService = jwtService;
    }

    public async Task<RespuestaLoginDTO?> IniciarSesion(
        LoginAdministradorDTO dto)
    {
        var administrador = await _context.Administradores
            .FirstOrDefaultAsync(a => a.Usuario == dto.Usuario);

        if (administrador == null)
            return null;

        var resultado = _passwordHasher.VerifyHashedPassword(
            administrador,
            administrador.PasswordHash,
            dto.Password
        );

        if (resultado == PasswordVerificationResult.Failed)
            return null;

        return new RespuestaLoginDTO
        {
            Token = _jwtService.GenerarToken(administrador)
        };
    }
}