using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class StockLocal
    {
        public DetalleCompra DetalleCompra { get; set; }
        public EstadoStockLocal Estado { get; set; }
    }
    public enum EstadoStockLocal
    {
        Disponible,
        Vendido,
        Reservado
    }
}
