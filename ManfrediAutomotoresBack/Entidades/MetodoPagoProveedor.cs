using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class MetodoPagoProveedor
    {
        public int IdMetodoPagoProveedor { get; set; }

        public string Nombre { get; set; } = null!;

        public bool EsPagoDirecto { get; set; }

        public bool Activo { get; set; } = true;

        public Proveedor Proveedor { get; set; } = null!;

        public ICollection<PagoVenta> PagosVenta { get; set; }
            = new List<PagoVenta>();
        public ICollection<MovimientoCuentaProveedor> MovimientosCuentaProveedor { get; set; }
            = new List<MovimientoCuentaProveedor>();
    }
}
