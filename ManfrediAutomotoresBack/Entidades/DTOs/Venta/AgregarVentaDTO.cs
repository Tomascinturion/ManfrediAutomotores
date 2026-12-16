using System;
using System.Collections.Generic;
using System.Text;
using Entidades.DTOs.PagoVenta;

namespace Entidades.DTOs.Venta
{
    public class AgregarVentaDTO
    {
        public DateTime FechaVenta { get; set; }
        public decimal MontoVenta { get; set; }
        public decimal PrecioListaAplicado { get; set; }

        public ICollection<AgregarPagoVentaDTO> Pagos { get; set; } = new List<AgregarPagoVentaDTO>();
        public int IdCliente { get; set; }

        public int? IdStockProveedor { get; set; }
        public int? IdStockLocal { get; set; }
    }
}
