import api from "./api";
import type {
  Cliente,
  CrearClienteDTO,
  ModificarClienteDTO,
} from "@/types/cliente";

// Obtener todos los clientes
export async function obtenerClientes(): Promise<Cliente[]> {
  const respuesta = await api.get<Cliente[]>("/Cliente");
  return respuesta.data;
}

// Obtener un cliente por ID
export async function obtenerClientePorId(id: number): Promise<Cliente> {
  const respuesta = await api.get<Cliente>(`/Cliente/${id}`);
  return respuesta.data;
}

// Crear un cliente
export async function crearCliente(datos: CrearClienteDTO): Promise<void> {
  await api.post("/Cliente", datos);
}

// Modificar un cliente
export async function modificarCliente(
  id: number,
  datos: ModificarClienteDTO,
): Promise<void> {
  await api.put(`/Cliente/${id}`, datos);
}
