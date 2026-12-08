using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class Compra
    {
        public int IdCompra { get; set; }

        public DateTime FechaCompra { get; set; }
        public decimal MontoCompra { get; set; }

        public Proveedor? Proveedor { get; set; }
        public DateTime? FechaModificacion { get; set; }
        public string? MotivoModificacion { get; set; }

        public ICollection<DetalleCompra> Detalles { get; set; } = new List<DetalleCompra>();
    }
}
