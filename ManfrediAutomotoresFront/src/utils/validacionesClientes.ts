import type { ModificarClienteDTO } from "@/types/cliente";

export type ErroresCliente = Partial<Record<keyof ModificarClienteDTO, string>>;

export function validarCampoCliente(
  campo: keyof ModificarClienteDTO,
  valor: string | number,
): string {
  const texto = String(valor).trim();

  switch (campo) {
    case "nombre":
      if (!texto) return "El nombre es obligatorio.";
      if (texto.length < 3 || texto.length > 100)
        return "El nombre debe contener entre 3 y 100 caracteres.";
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s'-]+$/.test(texto))
        return "El nombre solo puede contener letras.";
      return "";

    case "apellido":
      if (!texto) return "El apellido es obligatorio.";
      if (texto.length < 3 || texto.length > 100)
        return "El apellido debe contener entre 3 y 100 caracteres.";
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s'-]+$/.test(texto))
        return "El apellido solo puede contener letras.";
      return "";

    case "telefono":
      if (!texto) return "El teléfono es obligatorio.";
      if (texto.length < 6 || texto.length > 20)
        return "El teléfono debe contener entre 6 y 20 caracteres.";
      if (!/^[0-9+\s()-]+$/.test(texto))
        return "El teléfono contiene caracteres no válidos.";
      return "";

    case "dni":
      if (!texto) return "El DNI es obligatorio.";
      if (!/^\d{7,8}$/.test(texto))
        return "El DNI debe contener entre 7 y 8 dígitos.";
      return "";

    case "cuil":
      if (!texto) return "El CUIL es obligatorio.";
      if (!/^\d{11}$/.test(texto))
        return "El CUIL debe contener exactamente 11 dígitos.";
      return "";

    case "localidad":
      if (!texto) return "La localidad es obligatoria.";
      if (texto.length < 2 || texto.length > 100)
        return "La localidad debe contener entre 2 y 100 caracteres.";
      return "";

    case "domicilio":
      if (!texto) return "El domicilio es obligatorio.";
      if (texto.length < 3 || texto.length > 150)
        return "El domicilio debe contener entre 3 y 150 caracteres.";
      return "";

    case "cp":
      if (
        !Number.isInteger(valor) ||
        Number(valor) < 1000 ||
        Number(valor) > 9999
      )
        return "El código postal debe estar entre 1000 y 9999.";
      return "";

    case "estadoCivil":
      if (![0, 1, 2, 3].includes(Number(valor)))
        return "Seleccioná un estado civil válido.";
      return "";

    case "estadoLaboral":
      if (![0, 1, 2].includes(Number(valor)))
        return "Seleccioná un estado laboral válido.";
      return "";

    default:
      return "";
  }
}

export function validarCliente(datos: ModificarClienteDTO): ErroresCliente {
  const errores: ErroresCliente = {};

  (Object.keys(datos) as (keyof ModificarClienteDTO)[]).forEach((campo) => {
    const error = validarCampoCliente(campo, datos[campo]);

    if (error) {
      errores[campo] = error;
    }
  });

  return errores;
}
