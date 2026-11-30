using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class PagoProveedor
    {
        public DateTime FechaPago { get; set; }
        public decimal Monto { get; set; }
        public string Observaciones { get; set; }
        public MedioPagoProveedor MedioPago { get; set; }
        public Proveedor Proveedor { get; set; }
    }
}
