using System;
using System.Collections.Generic;
using System.Text;
using Entidades.DTOs.PagoVenta;

namespace Entidades.DTOs.Venta
{
    public class LecturaVentaDTO
    {
        public int IdVenta { get; set; }
        public DateTime FechaVenta { get; set; }
        public decimal MontoVenta { get; set; }
        public decimal PrecioListaAplicado { get; set; }
        public ICollection<LecturaPagoVentaDTO> Pagos { get; set; } = new List<LecturaPagoVentaDTO>();
        public decimal TotalPagado { get; set; }
        public decimal SaldoPendiente { get; set; }
        public int IdCliente { get; set; }
        public string NombreCliente { get; set; } = null!;
        public string? ApellidoCliente { get; set; }
        public int? IdStockProveedor { get; set; }
        public int? IdStockLocal { get; set; }
        public string Marca { get; set; } = null!;
        public string Modelo { get; set; } = null!;

        public int? Anio { get; set; }
        public int? Kilometraje { get; set; }
        public string? Color { get; set; }
    }
}
