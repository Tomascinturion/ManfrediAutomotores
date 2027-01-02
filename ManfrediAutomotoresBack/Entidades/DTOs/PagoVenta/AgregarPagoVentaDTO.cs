using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.PagoVenta
{
    public class AgregarPagoVentaDTO
    {
        public DateTime FechaPago { get; set; }
        public decimal Monto { get; set; }
        public string MetodoPago { get; set; } = null!;
        public int? IdMetodoPagoProveedor { get; set; }
    }
}
