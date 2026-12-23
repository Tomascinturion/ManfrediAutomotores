import { createContext } from "react";
import type { LoginDTO } from "@/services/authService";

interface AuthContextType {
  isAuthenticated: boolean;
  cargando: boolean;
  login: (datos: LoginDTO) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
