import api from "./api";

export interface LoginDTO {
  usuario: string;
  password: string;
}

export interface RespuestaLoginDTO {
  token: string;
}

export async function iniciarSesion(
  datos: LoginDTO,
): Promise<RespuestaLoginDTO> {
  const respuesta = await api.post<RespuestaLoginDTO>(
    "/Autenticacion/Login",
    datos,
  );

  return respuesta.data;
}
