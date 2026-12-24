import { toast } from "sonner";

export const notificar = {
  exito: (mensaje: string, descripcion?: string) => {
    toast.success(mensaje, {
      description: descripcion,
    });
  },

  error: (mensaje: string, descripcion?: string) => {
    toast.error(mensaje, {
      description: descripcion,
    });
  },

  advertencia: (mensaje: string, descripcion?: string) => {
    toast.warning(mensaje, {
      description: descripcion,
    });
  },

  informacion: (mensaje: string, descripcion?: string) => {
    toast.info(mensaje, {
      description: descripcion,
    });
  },
};
