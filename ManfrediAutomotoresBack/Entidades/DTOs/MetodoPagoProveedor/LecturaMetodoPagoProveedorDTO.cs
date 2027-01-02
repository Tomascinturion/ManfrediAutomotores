using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.MetodoPagoProveedor
{
    public class LecturaMetodoPagoProveedorDTO
    {
        public int IdMetodoPagoProveedor { get; set; }
        public int IdProveedor { get; set; }
        public string Nombre { get; set; } = null!;
        public bool EsPagoDirecto { get; set; }
        public bool Activo { get; set; }
    }
}
