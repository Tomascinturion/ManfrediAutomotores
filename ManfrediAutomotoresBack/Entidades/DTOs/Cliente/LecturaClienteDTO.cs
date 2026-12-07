using System;
using System.Collections.Generic;
using System.Text;
using Entidades;

namespace Entidades.DTOs.Cliente
{
    public class LecturaClienteDTO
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
    }
}
