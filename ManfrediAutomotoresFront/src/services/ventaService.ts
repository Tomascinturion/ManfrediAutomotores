import api from "./api";

import type {
  Venta,
  PagoVenta,
  AgregarVentaDTO,
  ModificarVentaDTO,
  AgregarPagoVentaExistenteDTO,
} from "@/types/venta";

// Obtener todas las ventas
export async function obtenerVentas(): Promise<Venta[]> {
  const respuesta = await api.get<Venta[]>("/Venta");
  return respuesta.data;
}

// Obtener una venta por ID
export async function obtenerVentaPorId(id: number): Promise<Venta> {
  const respuesta = await api.get<Venta>(`/Venta/${id}`);
  return respuesta.data;
}

// Registrar una venta
export async function crearVenta(datos: AgregarVentaDTO): Promise<void> {
  await api.post("/Venta", datos);
}

// Modificar una venta
export async function modificarVenta(
  id: number,
  datos: ModificarVentaDTO,
): Promise<void> {
  await api.put(`/Venta/${id}`, datos);
}

// Registrar un pago en una venta existente
export async function agregarPagoVenta(
  datos: AgregarPagoVentaExistenteDTO,
): Promise<void> {
  await api.post("/PagoVenta", datos);
}

// Obtener los pagos de una venta
export async function obtenerPagosVenta(idVenta: number): Promise<PagoVenta[]> {
  const respuesta = await api.get<PagoVenta[]>(`/PagoVenta/Venta/${idVenta}`);

  return respuesta.data;
}
