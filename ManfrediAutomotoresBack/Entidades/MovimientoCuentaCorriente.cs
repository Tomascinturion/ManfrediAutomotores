using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class MovimientoCuentaCorriente
    {
        public DateTime Fecha { get; set; }
        public decimal Monto { get; set; }
        public string Descripcion { get; set; }
        public TipoMovimiento TipoMovimiento { get; set; }
        public Proveedor Proveedor { get; set; }
        public Venta Venta { get; set; }
        public Compra Compra { get; set; }
    }
    public enum TipoMovimiento
    {
        Debito,
        Credito,
        Ajuste
    }
}
