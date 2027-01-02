using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.CuentaCorrienteProveedor
{
    public class ResumenCuentaCorrienteProveedorDTO
    {
        public int IdProveedor { get; set; }

        public string NombreProveedor { get; set; } = null!;

        public decimal TotalCargos { get; set; }

        public decimal TotalPagos { get; set; }

        public decimal SaldoPendiente { get; set; }
    }
}
