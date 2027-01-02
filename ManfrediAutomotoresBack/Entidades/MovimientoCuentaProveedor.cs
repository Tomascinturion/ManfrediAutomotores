using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class MovimientoCuentaProveedor
    {
        public int IdMovimientoCuentaProveedor { get; set; }

        public DateTime Fecha { get; set; }

        public TipoMovimientoProveedor Tipo { get; set; }

        public decimal Monto { get; set; }

        public string? Descripcion { get; set; }

        public Proveedor Proveedor { get; set; } = null!;

        public MetodoPagoProveedor? MetodoPagoProveedor { get; set; }
        public Compra? Compra { get; set; }

        public Venta? Venta { get; set; }
    }
    public enum TipoMovimientoProveedor
    {
        Cargo = 0,
        Pago = 1
    }
}
