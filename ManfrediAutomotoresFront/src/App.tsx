import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "@/layouts/MainLayout";
import Dashboard from "@/pages/Dashboard";
import Ventas from "@/pages/Ventas";
import RegistrarVenta from "@/pages/RegistrarVentas";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas que utilizan el diseño principal */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/ventas" element={<Ventas />} />
          <Route path="/ventas/registrar" element={<RegistrarVenta />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
