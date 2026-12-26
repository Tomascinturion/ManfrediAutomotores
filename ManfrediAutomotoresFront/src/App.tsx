import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { Toaster } from "@/components/ui/sonner";

import MainLayout from "@/layouts/MainLayout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Ventas from "@/pages/Ventas";
import RegistrarVenta from "@/pages/RegistrarVentas";
import Clientes from "@/pages/Clientes";
import Proveedores from "@/pages/Proveedores";
import StockLocal from "@/pages/Stock";
import Compras from "@/pages/Compras";
import RegistrarCompra from "@/pages/RegistrarCompra";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="bottom-right" richColors duration={3500} />

        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/ventas" element={<Ventas />} />
              <Route path="/ventas/registrar" element={<RegistrarVenta />} />
              <Route path="/clientes" element={<Clientes />} />
              <Route path="/proveedores" element={<Proveedores />} />
              <Route path="/stock-local" element={<StockLocal />} />
              <Route path="/compras" element={<Compras />} />
              <Route path="/compras/registrar" element={<RegistrarCompra />} />
              <Route path="/compras/editar/:id" element={<RegistrarCompra />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
