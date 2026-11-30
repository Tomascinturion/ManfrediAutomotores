using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class Compra
    {
        public DateTime FechaCompra { get; set; }
        public decimal MontoCompra { get; set; }
        public Proveedor? Proveedor { get; set; }
        public ICollection<DetalleCompra> Detalles { get; set; }

    }
}
