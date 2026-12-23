import { useEffect, useState, type ReactNode } from "react";
import {
  iniciarSesion,
  cerrarSesion,
  type LoginDTO,
  consultarSesion,
} from "@/services/authService";
import { AuthContext } from "./authContextValue";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function verificarSesion() {
      try {
        await consultarSesion();
        setIsAuthenticated(true);
      } catch {
        setIsAuthenticated(false);
      } finally {
        setCargando(false);
      }
    }

    verificarSesion();
  }, []);
  async function login(datos: LoginDTO) {
    await iniciarSesion(datos);
    setIsAuthenticated(true);
  }

  async function logout() {
    try {
      await cerrarSesion();
    } finally {
      setIsAuthenticated(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        cargando,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
