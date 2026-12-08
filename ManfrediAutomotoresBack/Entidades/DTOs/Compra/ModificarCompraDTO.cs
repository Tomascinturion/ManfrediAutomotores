using System;
using System.Collections.Generic;
using System.Text;
using Entidades.DTOs.DetalleCompra;

namespace Entidades.DTOs.Compra
{
    public class ModificarCompraDTO
    {
        public DateTime FechaCompra { get; set; }
        public decimal MontoCompra { get; set; }
        public int? IdProveedor { get; set; }
        public string MotivoModificacion { get; set; } = null!;
        public ICollection<ModificarDetalleCompraDTO> Detalles { get; set; } = new List<ModificarDetalleCompraDTO>();
    }
}
