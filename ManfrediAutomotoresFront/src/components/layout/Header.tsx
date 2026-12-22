import { useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";

export default function Header() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  function handleLogout() {
    logout();
    setMenuAbierto(false);
    navigate("/login", { replace: true });
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-white px-8">
      <div>
        <h1 className="text-lg font-semibold text-gray-800">
          Manfredi Automotores
        </h1>
        <p className="text-sm text-gray-500">Sistema de gestión</p>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuAbierto(!menuAbierto)}
          className="flex items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-gray-100"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100">
            <UserRound size={19} className="text-red-800" />
          </div>

          <div className="text-left">
            <p className="text-sm font-semibold text-gray-800">Administrador</p>
            <p className="text-xs text-gray-500">Cuenta de usuario</p>
          </div>

          <ChevronDown
            size={16}
            className={`text-gray-500 transition-transform ${
              menuAbierto ? "rotate-180" : ""
            }`}
          />
        </button>

        {menuAbierto && (
          <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
            <div className="flex items-center gap-3 bg-gray-50 px-4 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                <UserRound size={20} className="text-red-800" />
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Administrador
                </p>
                <p className="text-xs text-gray-500">Sesión iniciada</p>
              </div>
            </div>

            <div className="border-t border-gray-100 p-2">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-red-50 hover:text-red-700"
              >
                <LogOut size={17} />
                Cerrar sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
