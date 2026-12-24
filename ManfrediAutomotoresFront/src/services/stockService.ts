import api from "./api";
import type {
  StockLocal,
  StockProveedor,
  EstadoStockLocal,
  AgregarCatalogoDTO,
  ModificarCatalogoDTO,
} from "@/types/stock";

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

export async function modificarEstadoStockLocal(
  id: number,
  estado: EstadoStockLocal,
): Promise<void> {
  await api.put(`/StockLocal/${id}`, { estado });
}

export async function agregarMotoCatalogo(
  datos: AgregarCatalogoDTO,
): Promise<void> {
  await api.post("/StockProveedor", datos);
}

export async function modificarMotoCatalogo(
  id: number,
  datos: ModificarCatalogoDTO,
): Promise<void> {
  await api.put(`/StockProveedor/${id}`, datos);
}

export async function eliminarMotoCatalogo(id: number): Promise<void> {
  await api.delete(`/StockProveedor/${id}`);
}
