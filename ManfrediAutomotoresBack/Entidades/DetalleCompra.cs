using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class DetalleCompra
    {
        public int Cantidad { get; set; }
        public decimal PrecioUnitario { get; set; }
        public string Marca { get; set; }
        public string Modelo { get; set; }
        public int Anio { get; set; }
        public int Kilometraje { get; set; }
        public string Color { get; set; }
        public bool ParaStockLocal { get; set; }
        public Compra Compra { get; set; }
        public StockProveedor StockProveedor { get; set; }
    }
}
