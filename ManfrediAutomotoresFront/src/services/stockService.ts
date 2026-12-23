import api from "./api";
import type { StockLocal, StockProveedor } from "@/types/stock";

export async function obtenerStockProveedor(): Promise<StockProveedor[]> {
  const respuesta = await api.get<StockProveedor[]>("/StockProveedor");
  return respuesta.data;
}

export async function obtenerStockLocal(): Promise<StockLocal[]> {
  const respuesta = await api.get<StockLocal[]>("/StockLocal");
  return respuesta.data;
}

export async function obtenerStockLocalDisponible(): Promise<StockLocal[]> {
  const stock = await obtenerStockLocal();

  return stock.filter((moto) => moto.estado === 0);
}
