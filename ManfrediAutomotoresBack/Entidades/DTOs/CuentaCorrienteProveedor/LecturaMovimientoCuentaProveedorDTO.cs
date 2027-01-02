using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.CuentaCorrienteProveedor
{
    public class LecturaMovimientoCuentaProveedorDTO
    {
        public int IdMovimientoCuentaProveedor { get; set; }

        public DateTime Fecha { get; set; }

        public TipoMovimientoProveedor Tipo { get; set; }

        public decimal Monto { get; set; }

        public string? Descripcion { get; set; }

        public int IdProveedor { get; set; }

        public string NombreProveedor { get; set; } = null!;

        public int? IdMetodoPagoProveedor { get; set; }

        public string? NombreMetodoPago { get; set; }

    }
}
