using Entidades;

public class Venta
{
    public int IdVenta { get; set; }
    public DateTime FechaVenta { get; set; }
    public decimal MontoVenta { get; set; }
    public decimal PrecioListaAplicado { get; set; }

    public ICollection<PagoVenta> Pagos { get; set; } = new List<PagoVenta>();
    public Cliente Cliente { get; set; } = null!;

    public StockProveedor? StockProveedor { get; set; }
    public StockLocal? StockLocal { get; set; }
}