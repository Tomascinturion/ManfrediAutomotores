import api from "./api";
import type {
  Compra,
  AgregarCompraDTO,
  ModificarCompraDTO,
} from "@/types/compra";

export async function obtenerCompras(): Promise<Compra[]> {
  const respuesta = await api.get<Compra[]>("/Compra");
  return respuesta.data;
}

export async function obtenerCompraPorId(id: number): Promise<Compra> {
  const respuesta = await api.get<Compra>(`/Compra/${id}`);
  return respuesta.data;
}

export async function agregarCompra(datos: AgregarCompraDTO): Promise<void> {
  await api.post("/Compra", datos);
}

export async function modificarCompra(
  id: number,
  datos: ModificarCompraDTO,
): Promise<void> {
  await api.put(`/Compra/${id}`, datos);
}

export async function eliminarCompra(id: number): Promise<void> {
  await api.delete(`/Compra/${id}`);
}
