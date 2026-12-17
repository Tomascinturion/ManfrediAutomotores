using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.PagoVenta
{
    public class LecturaPagoVentaDTO
    {
            public int IdPagoVenta { get; set; }
            public DateTime FechaPago { get; set; }
            public decimal Monto { get; set; }
            public string MetodoPago { get; set; } = null!;
            public int IdVenta { get; set; }
    }
}
