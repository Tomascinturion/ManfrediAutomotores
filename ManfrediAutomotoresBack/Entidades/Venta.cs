namespace Entidades
{
    public class Venta
    {
        public DateTime FechaVenta { get; set; }
        public decimal MontoVenta { get; set; }
        public decimal PrecioListaAplicado { get; set; }
        public ICollection<PagoVenta> Pagos { get; set; }
        public Cliente Cliente { get; set; }

        public StockProveedor StockProveedor { get; set; }
        public StockLocal StockLocal { get; set; }
    }
}
