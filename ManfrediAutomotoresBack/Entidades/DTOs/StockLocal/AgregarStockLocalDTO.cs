using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.StockLocal
{
    public class AgregarStockLocalDTO
    {
        public int IdDetalleCompra { get; set; }
        public EstadoStockLocal Estado { get; set; }
    }
}
