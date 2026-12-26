import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingCart,
  ClipboardList,
  Bike,
  Users,
  Truck,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/context/useAuth";
import { cn } from "@/lib/utils";

const menuItems = [
  {
    title: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Ventas",
    path: "/ventas",
    icon: ShoppingCart,
  },
  {
    title: "Compras",
    path: "/compras",
    icon: ClipboardList,
  },
  {
    title: "Stock local",
    path: "/stock-local",
    icon: Bike,
  },
  {
    title: "Clientes",
    path: "/clientes",
    icon: Users,
  },
  {
    title: "Proveedores",
    path: "/proveedores",
    icon: Truck,
  },
];

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col bg-red-800 text-white">
      {/* Logo y nombre */}
      <div className="flex h-20 items-center justify-center border-b border-red-700 px-4">
        <div className="text-center">
          <h1 className="text-xl font-bold tracking-wide">MANFREDI</h1>
          <p className="text-xs tracking-[0.25em] text-red-200">AUTOMOTORES</p>
        </div>
      </div>

      {/* Navegación */}
      <nav className="flex-1 space-y-2 px-3 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-red-200">
          Menú principal
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-white text-red-800 shadow-sm"
                    : "text-red-100 hover:bg-red-700 hover:text-white",
                )
              }
            >
              <Icon size={20} />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Cerrar sesión */}
      <div className="border-t border-red-700 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-100 transition-colors hover:bg-red-700 hover:text-white"
        >
          <LogOut size={20} />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
