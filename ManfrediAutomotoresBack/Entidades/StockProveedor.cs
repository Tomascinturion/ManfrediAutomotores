using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class StockProveedor
    {
        public string Marca { get; set; }
        public string Modelo { get; set; }
        public decimal PrecioLista { get; set; }
        public decimal PrecioReferencia { get; set; }
        public Proveedor Proveedor { get; set; }

    }
}
