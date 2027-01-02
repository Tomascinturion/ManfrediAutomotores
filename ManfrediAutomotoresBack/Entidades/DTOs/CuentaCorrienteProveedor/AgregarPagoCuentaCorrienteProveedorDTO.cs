using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.CuentaCorrienteProveedor
{
    public class AgregarPagoCuentaCorrienteProveedorDTO
    {
        public decimal Monto { get; set; }

        public DateTime Fecha { get; set; }

        public string? Descripcion { get; set; }

        public int? IdMetodoPagoProveedor { get; set; }
    }
}
