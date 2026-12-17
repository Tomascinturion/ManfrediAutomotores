using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.PagoVenta
{
    public class ModificarPagoVentaDTO
    {
            public DateTime FechaPago { get; set; }
            public decimal Monto { get; set; }
            public string MetodoPago { get; set; } = null!;
    }
}
