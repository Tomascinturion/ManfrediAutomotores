using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class PagoVenta
    {
        public int IdPagoVenta { get; set; }

        public DateTime FechaPago { get; set; }
        public decimal Monto { get; set; }
        public string MetodoPago { get; set; } = null!;
        public MetodoPagoProveedor? MetodoPagoProveedor { get; set; }
        public Venta Venta { get; set; } = null!;
    }
}
