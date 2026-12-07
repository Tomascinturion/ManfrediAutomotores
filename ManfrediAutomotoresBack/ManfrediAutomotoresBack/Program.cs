using Microsoft.EntityFrameworkCore;
using Datos;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("ConexionPostgreSQL")
    )
);

var app = builder.Build();

app.MapControllers();

app.Run();
