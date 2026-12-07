using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class Proveedor
    {
        public int IdProveedor { get; set; }
        public string Nombre { get; set; } = null!;

        public ICollection<StockProveedor> Catalogos { get; set; } = new List<StockProveedor>();
        public ICollection<Compra> Compras { get; set; } = new List<Compra>();
    }
}
