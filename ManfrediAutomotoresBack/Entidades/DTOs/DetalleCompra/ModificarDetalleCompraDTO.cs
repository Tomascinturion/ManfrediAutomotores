using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.DetalleCompra
{
    public class ModificarDetalleCompraDTO
    {
        public int? IdDetalleCompra { get; set; }
        public int Cantidad { get; set; }
        public decimal PrecioUnitario { get; set; }

        public string Marca { get; set; } = null!;
        public string Modelo { get; set; } = null!;
        public int Anio { get; set; }
        public int Kilometraje { get; set; }
        public string Color { get; set; } = null!;

        public bool ParaStockLocal { get; set; }
        public int? IdStockProveedor { get; set; }
    }
}
