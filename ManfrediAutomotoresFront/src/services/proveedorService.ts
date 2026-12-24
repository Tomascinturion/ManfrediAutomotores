import api from "./api";
import type {
  Proveedor,
  CrearProveedorDTO,
  ModificarProveedorDTO,
} from "@/types/proveedor";

export async function obtenerProveedores(): Promise<Proveedor[]> {
  const respuesta = await api.get<Proveedor[]>("/Proveedor");
  return respuesta.data;
}

export async function obtenerProveedorPorId(id: number): Promise<Proveedor> {
  const respuesta = await api.get<Proveedor>(`/Proveedor/${id}`);
  return respuesta.data;
}

export async function crearProveedor(datos: CrearProveedorDTO): Promise<void> {
  await api.post("/Proveedor", datos);
}

export async function modificarProveedor(
  id: number,
  datos: ModificarProveedorDTO,
): Promise<void> {
  await api.put(`/Proveedor/${id}`, datos);
}

export async function eliminarProveedor(id: number): Promise<void> {
  await api.delete(`/Proveedor/${id}`);
}
