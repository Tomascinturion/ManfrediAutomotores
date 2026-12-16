using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.Venta
{
    public class ModificarVentaDTO
    {
        public DateTime FechaVenta { get; set; }
        public decimal MontoVenta { get; set; }
        public decimal PrecioListaAplicado { get; set; }
        public int IdCliente { get; set; }
        public int? IdStockProveedor { get; set; }
        public int? IdStockLocal { get; set; }
    }
}
