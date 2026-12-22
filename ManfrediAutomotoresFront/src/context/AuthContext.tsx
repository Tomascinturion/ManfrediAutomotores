import { useState, type ReactNode } from "react";
import { iniciarSesion, type LoginDTO } from "@/services/authService";
import { AuthContext } from "./authContextValue";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    sessionStorage.getItem("token"),
  );

  async function login(datos: LoginDTO) {
    const respuesta = await iniciarSesion(datos);

    sessionStorage.setItem("token", respuesta.token);
    setToken(respuesta.token);
  }

  function logout() {
    sessionStorage.removeItem("token");
    setToken(null);
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
