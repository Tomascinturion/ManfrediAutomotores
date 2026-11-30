using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class Proveedor
    {
        public int IdProveedor { get; set; }
        public string Nombre { get; set; }

        public ICollection<StockProveedor> Catalogos { get; set; } = new List<StockProveedor>();
        public ICollection<Compra> Compras { get; set; } = new List<Compra>();
        public ICollection<PagoProveedor> Pagos { get; set; } = new List<PagoProveedor>();
        public ICollection<MovimientoCuentaCorriente> Movimientos { get; set; } = new List<MovimientoCuentaCorriente>();
        public ICollection<CierreMensualProveedor> CierresMensuales { get; set; } = new List<CierreMensualProveedor>();
    }
}
