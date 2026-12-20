import { Outlet } from "react-router-dom";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

export default function MainLayout() {
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Menú lateral */}
      <Sidebar />

      {/* Contenido principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra superior */}
        <Header />

        {/* Página seleccionada */}
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
