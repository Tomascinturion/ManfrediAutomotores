export interface PagoVenta {
  idPagoVenta: number;
  fechaPago: string;
  monto: number;
  metodoPago: string;
}

export interface Venta {
  idVenta: number;
  fechaVenta: string;
  montoVenta: number;
  precioListaAplicado: number;

  pagos: PagoVenta[];
  totalPagado: number;
  saldoPendiente: number;

  idCliente: number;
  nombreCliente: string;
  apellidoCliente: string | null;

  idStockProveedor: number | null;
  idStockLocal: number | null;

  marca: string;
  modelo: string;
  anio: number | null;
  kilometraje: number | null;
  color: string | null;
}

export interface AgregarVentaDTO {
  fechaVenta: string;
  montoVenta: number;
  precioListaAplicado: number;
  pagos: {
    fechaPago: string;
    monto: number;
    metodoPago: string;
  }[];
  idCliente: number;
  idStockProveedor: number | null;
  idStockLocal: number | null;
}

export interface ModificarVentaDTO {
  fechaVenta: string;
  montoVenta: number;
  precioListaAplicado: number;
  idCliente: number;
  idStockProveedor: number | null;
  idStockLocal: number | null;
}

export interface AgregarPagoVentaExistenteDTO {
  fechaPago: string;
  monto: number;
  metodoPago: string;
  idVenta: number;
}
