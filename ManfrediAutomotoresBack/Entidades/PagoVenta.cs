using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class PagoVenta
    {
        public DateTime FechaPago { get; set; }
        public decimal Monto { get; set; }
        public string MetodoPago { get; set; }
        public Venta Venta { get; set; }
    }
}
