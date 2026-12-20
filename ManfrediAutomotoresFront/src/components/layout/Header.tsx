import { UserRound } from "lucide-react";

export default function Header() {
  return (
    <header className="flex h-20 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-8 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold text-gray-800">
          Manfredi Automotores
        </h2>
        <p className="text-sm text-gray-500">Sistema de gestión</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-800">
          <UserRound size={20} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-800">Administrador</p>
          <p className="text-xs text-gray-500">Usuario del sistema</p>
        </div>
      </div>
    </header>
  );
}
