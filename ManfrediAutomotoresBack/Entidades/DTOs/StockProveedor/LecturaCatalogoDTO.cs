using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.StockProveedor
{
    public class LecturaCatalogoDTO
    {
        public int IdStockProveedor { get; set; }
        public int IdProveedor { get; set; }
        public string Marca { get; set; } = null!;
        public string Modelo { get; set; } = null!;
        public decimal PrecioLista { get; set; }
        public decimal PrecioReferencia { get; set; }
    }
}
