using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class StockLocal
    {
        public int IdStockLocal { get; set; }

        public DetalleCompra DetalleCompra { get; set; } = null!;
        public EstadoStockLocal Estado { get; set; }

        public Venta? Venta { get; set; }
    }

    public enum EstadoStockLocal
    {
        Disponible,
        Vendido,
        Reservado
    }
}
