using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class Cliente
    {
        public int IdCliente { get; set; }

        public string Nombre { get; set; } = null!;
        public string Apellido { get; set; } = null!;
        public string Telefono { get; set; } = null!;
        public string DNI { get; set; } = null!;
        public string Cuil { get; set; } = null!;
        public string Localidad { get; set; } = null!;
        public string Domicilio { get; set; } = null!;
        public int CP { get; set; }

        public EstadoCivil EstadoCivil { get; set; }
        public EstadoLaboral EstadoLaboral { get; set; }

        public ICollection<Venta> Ventas { get; set; } = new List<Venta>();
    }

    public enum EstadoCivil
    {
        Soltero,
        Casado,
        Divorciado,
        Viudo
    }

    public enum EstadoLaboral
    {
        Empleado,
        Desempleado,
        Independiente
    }
}
