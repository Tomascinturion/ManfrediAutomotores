
using Datos;
using Entidades;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ManfrediAutomotoresBack.Services;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext context)
    {
        // Aplicar migraciones pendientes
        await context.Database.MigrateAsync();

        // Verificar si existe un administrador
        if (!await context.Administradores.AnyAsync())
        {
            var administrador = new Administrador
            {
                Usuario = "admin"
            };

            var passwordHasher = new PasswordHasher<Administrador>();

            administrador.PasswordHash = passwordHasher.HashPassword(
                administrador,
                "Admin123!"
            );

            context.Administradores.Add(administrador);

            await context.SaveChangesAsync();
        }
    }
}
