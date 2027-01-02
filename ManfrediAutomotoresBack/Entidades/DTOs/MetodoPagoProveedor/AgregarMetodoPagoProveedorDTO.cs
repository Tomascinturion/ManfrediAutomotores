using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.MetodoPagoProveedor
{
    public class AgregarMetodoPagoProveedorDTO
    {
        public string Nombre { get; set; } = null!;

        public bool EsPagoDirecto { get; set; }
    }
}
