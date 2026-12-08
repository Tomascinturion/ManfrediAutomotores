using System;
using System.Collections.Generic;
using System.Text;
using Entidades.DTOs.DetalleCompra;

namespace Entidades.DTOs.Compra
{
    public class LecturaCompraDTO
    {
        public int IdCompra { get; set; }
        public DateTime FechaCompra { get; set; }
        public decimal MontoCompra { get; set; }
        public int? IdProveedor { get; set; }
        public ICollection<LecturaDetalleCompraDTO> Detalles { get; set; } = new List<LecturaDetalleCompraDTO>();
    }
}
