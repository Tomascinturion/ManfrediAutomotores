export interface DetalleCompra {
  idDetalleCompra: number;
  cantidad: number;
  precioUnitario: number;
  marca: string;
  modelo: string;
  anio: number;
  kilometraje: number;
  color: string;
  paraStockLocal: boolean;
  idStockProveedor: number | null;
}

export interface Compra {
  idCompra: number;
  fechaCompra: string;
  montoCompra: number;
  idProveedor: number | null;
  detalles: DetalleCompra[];
}

export interface AgregarDetalleCompraDTO {
  cantidad: number;
  precioUnitario: number;
  marca: string;
  modelo: string;
  anio: number;
  kilometraje: number;
  color: string;
  paraStockLocal: boolean;
  idStockProveedor: number | null;
}

export interface ModificarDetalleCompraDTO extends AgregarDetalleCompraDTO {
  idDetalleCompra: number | null;
}

export interface AgregarCompraDTO {
  fechaCompra: string;
  montoCompra: number;
  idProveedor: number | null;
  detalles: AgregarDetalleCompraDTO[];
}

export interface ModificarCompraDTO {
  fechaCompra: string;
  montoCompra: number;
  idProveedor: number | null;
  motivoModificacion: string;
  detalles: ModificarDetalleCompraDTO[];
}
