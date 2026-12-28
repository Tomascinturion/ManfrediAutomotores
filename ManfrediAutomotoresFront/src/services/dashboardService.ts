import { obtenerVentas } from "@/services/ventaService";
import { obtenerCompras } from "@/services/compraService";
import { obtenerStockLocal } from "@/services/stockService";
import api from "@/services/api";

import type { Venta } from "@/types/venta";
import type { Compra } from "@/types/compra";
import type { StockLocal } from "@/types/stock";
import type { Proveedor } from "@/types/proveedor";

export interface DatosDashboard {
  ventas: Venta[];
  compras: Compra[];
  stockLocal: StockLocal[];
  proveedores: Proveedor[];
}

export async function obtenerDatosDashboard(): Promise<DatosDashboard> {
  const [ventas, compras, stockLocal, proveedores] = await Promise.all([
    obtenerVentas(),
    obtenerCompras(),
    obtenerStockLocal(),
    api
      .get<Proveedor[]>("/Proveedor")
      .then((respuesta) => respuesta.data)
      .catch(() => [] as Proveedor[]),
  ]);

  return {
    ventas,
    compras,
    stockLocal,
    proveedores,
  };
}
