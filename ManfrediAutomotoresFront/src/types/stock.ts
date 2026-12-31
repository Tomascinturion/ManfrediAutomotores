export interface StockProveedor {
  idStockProveedor: number;
  idProveedor: number;
  marca: string;
  modelo: string;
  precioLista: number;
  precioReferencia: number;
}

export const EstadoStockLocal = {
  Disponible: 0,
  Vendido: 1,
  Reservado: 2,
} as const;

export type EstadoStockLocal =
  (typeof EstadoStockLocal)[keyof typeof EstadoStockLocal];

export interface StockLocal {
  idStockLocal: number;
  idDetalleCompra: number;
  marca: string;
  modelo: string;
  anio: number;
  color: string;
  nombreProveedor: string;
  precioReferencia: number;
  estado: EstadoStockLocal;
}

export interface AgregarCatalogoDTO {
  idProveedor: number;
  marca: string;
  modelo: string;
  precioLista: number;
  precioReferencia: number;
}

export interface ModificarCatalogoDTO {
  idProveedor: number;
  marca: string;
  modelo: string;
  precioLista: number;
  precioReferencia: number;
}
