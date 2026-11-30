using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class Cliente
    { 
        public string Nombre { get; set; }
        public string Apellido { get; set; }
        public string Telefono { get; set; }
        public string DNI { get; set; }
        public string Cuil { get; set; }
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
