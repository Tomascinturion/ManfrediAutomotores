using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.StockLocal
{
    public class LecturaStockLocalDTO
    {
        public int IdStockLocal { get; set; }
        public int IdDetalleCompra { get; set; }

        public string Marca { get; set; } = null!;
        public string Modelo { get; set; } = null!;
        public int Anio { get; set; }
        public string Color { get; set; } = null!;

        public string NombreProveedor { get; set; } = null!;

        public EstadoStockLocal Estado { get; set; }
        public decimal PrecioReferencia { get; set; }
    }
}
