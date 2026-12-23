import api, { establecerTokenCsrf } from "./api";

export interface LoginDTO {
  usuario: string;
  password: string;
}
export async function obtenerTokenCsrf(): Promise<void> {
  const respuesta = await api.get<{ token: string }>("/Autenticacion/Csrf");

  establecerTokenCsrf(respuesta.data.token);
}

export async function iniciarSesion(datos: LoginDTO): Promise<void> {
  await obtenerTokenCsrf();
  await api.post("/Autenticacion/Login", datos);
}

export async function cerrarSesion(): Promise<void> {
  await obtenerTokenCsrf();
  await api.post("/Autenticacion/Logout");
}

export async function consultarSesion(): Promise<void> {
  await obtenerTokenCsrf();
  await api.get("/Autenticacion/Estado");
}
