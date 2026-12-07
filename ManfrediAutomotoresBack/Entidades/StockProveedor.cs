using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class StockProveedor
    {
        public int IdStockProveedor { get; set; }

        public string Marca { get; set; } = null!;
        public string Modelo { get; set; } = null!;
        public decimal PrecioLista { get; set; }
        public decimal PrecioReferencia { get; set; }

        public Proveedor Proveedor { get; set; } = null!;
        public ICollection<Venta> Ventas { get; set; } = new List<Venta>();
        public ICollection<DetalleCompra> DetallesCompra { get; set; } = new List<DetalleCompra>();
    }
}
