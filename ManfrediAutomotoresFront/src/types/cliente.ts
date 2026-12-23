export const EstadoCivil = {
  Soltero: 0,
  Casado: 1,
  Divorciado: 2,
  Viudo: 3,
} as const;

export type EstadoCivil = (typeof EstadoCivil)[keyof typeof EstadoCivil];

export const EstadoLaboral = {
  Empleado: 0,
  Desempleado: 1,
  Independiente: 2,
} as const;

export type EstadoLaboral = (typeof EstadoLaboral)[keyof typeof EstadoLaboral];

export interface Cliente {
  idCliente: number;
  nombre: string;
  apellido: string;
  telefono: string;
  dni: string;
  cuil: string;
  localidad: string;
  domicilio: string;
  cp: number;
  estadoCivil: EstadoCivil;
  estadoLaboral: EstadoLaboral;
}

export interface CrearClienteDTO {
  nombre: string;
  apellido: string;
  telefono: string;
  dni: string;
  cuil: string;
  localidad: string;
  domicilio: string;
  cp: number;
  estadoCivil: EstadoCivil;
  estadoLaboral: EstadoLaboral;
}

export type ModificarClienteDTO = CrearClienteDTO;

export function obtenerNombreEstadoCivil(estado: EstadoCivil): string {
  return (
    Object.keys(EstadoCivil).find(
      (key) => EstadoCivil[key as keyof typeof EstadoCivil] === estado,
    ) ?? "Desconocido"
  );
}

export function obtenerNombreEstadoLaboral(estado: EstadoLaboral): string {
  return (
    Object.keys(EstadoLaboral).find(
      (key) => EstadoLaboral[key as keyof typeof EstadoLaboral] === estado,
    ) ?? "Desconocido"
  );
}
