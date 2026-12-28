import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bike,
  ShoppingCart,
  Wallet,
  ClipboardList,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

import { obtenerDatosDashboard } from "@/services/dashboardService";

import type { Venta } from "@/types/venta";
import type { Compra } from "@/types/compra";
import type { StockLocal } from "@/types/stock";
import type { Proveedor } from "@/types/proveedor";
import { EstadoStockLocal } from "@/types/stock";

const formatearMoneda = (valor: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);

const formatearFecha = (fecha: string) => {
  const [anio, mes, dia] = fecha.substring(0, 10).split("-");

  if (!anio || !mes || !dia) return fecha;

  return `${dia}/${mes}/${anio}`;
};

const obtenerMesActual = () => {
  const fecha = new Date();
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(
    2,
    "0",
  )}`;
};

const obtenerMensajeError = (error: unknown): string => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const respuesta = error.response;

    if (
      typeof respuesta === "object" &&
      respuesta !== null &&
      "data" in respuesta
    ) {
      const datos = respuesta.data;

      if (
        typeof datos === "object" &&
        datos !== null &&
        "message" in datos &&
        typeof datos.message === "string"
      ) {
        return datos.message;
      }

      if (
        typeof datos === "object" &&
        datos !== null &&
        "title" in datos &&
        typeof datos.title === "string"
      ) {
        return datos.title;
      }
    }
  }

  return "No se pudieron cargar los datos del dashboard. Verificá tu conexión e intentá nuevamente.";
};

export default function Dashboard() {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [compras, setCompras] = useState<Compra[]>([]);
  const [stockLocal, setStockLocal] = useState<StockLocal[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const mesActual = obtenerMesActual();

  // Cargar información desde el backend
  useEffect(() => {
    let activo = true;

    const cargarDatos = async () => {
      try {
        const datos = await obtenerDatosDashboard();

        if (!activo) return;

        setVentas(datos.ventas);
        setCompras(datos.compras);
        setStockLocal(datos.stockLocal);
        setProveedores(datos.proveedores);
        setError(null);
      } catch (error) {
        if (activo) {
          setError(obtenerMensajeError(error));
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarDatos();

    return () => {
      activo = false;
    };
  }, []);

  // Nombre del mes actual
  const nombreMes = new Date().toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric",
  });

  // Ventas del mes actual
  const ventasDelMes = useMemo(
    () =>
      ventas.filter((venta) => venta.fechaVenta.substring(0, 7) === mesActual),
    [ventas, mesActual],
  );

  // Compras del mes actual
  const comprasDelMes = useMemo(
    () =>
      compras.filter(
        (compra) => compra.fechaCompra.substring(0, 7) === mesActual,
      ),
    [compras, mesActual],
  );

  // Monto total vendido durante el mes
  const montoTotalVendido = ventasDelMes.reduce(
    (total, venta) => total + venta.montoVenta,
    0,
  );

  // Motos disponibles en stock local
  const motosDisponibles = stockLocal.filter(
    (moto) => moto.estado === EstadoStockLocal.Disponible,
  ).length;

  // Ventas de los últimos seis meses
  const ventasMensuales = useMemo(() => {
    const hoy = new Date();

    return Array.from({ length: 6 }, (_, i) => {
      const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - (5 - i), 1);

      const clave = `${fecha.getFullYear()}-${String(
        fecha.getMonth() + 1,
      ).padStart(2, "0")}`;

      const cantidad = ventas.filter(
        (venta) => venta.fechaVenta.substring(0, 7) === clave,
      ).length;

      const mes = fecha
        .toLocaleDateString("es-AR", { month: "short" })
        .replace(".", "");

      return {
        mes: mes.charAt(0).toUpperCase() + mes.slice(1),
        cantidad,
      };
    });
  }, [ventas]);

  const maxVentas = Math.max(
    1,
    ...ventasMensuales.map((item) => item.cantidad),
  );

  // Últimas cuatro ventas
  const ultimasVentas = useMemo(
    () =>
      [...ventas]
        .sort((a, b) => b.fechaVenta.localeCompare(a.fechaVenta))
        .slice(0, 4),
    [ventas],
  );

  // Últimas cuatro compras
  const ultimasCompras = useMemo(
    () =>
      [...compras]
        .sort((a, b) => b.fechaCompra.localeCompare(a.fechaCompra))
        .slice(0, 4),
    [compras],
  );

  // Obtener nombre del proveedor
  const obtenerNombreProveedor = (idProveedor: number | null) => {
    if (idProveedor === null) return "Particular";

    return (
      proveedores.find((p) => p.idProveedor === idProveedor)?.nombre ??
      `Proveedor #${idProveedor}`
    );
  };

  const indicadores = [
    {
      titulo: "Ventas del mes",
      valor: ventasDelMes.length.toString(),
      descripcion: "Operaciones registradas",
      icono: ShoppingCart,
    },
    {
      titulo: "Monto total",
      valor: formatearMoneda(montoTotalVendido),
      descripcion: "Total vendido en el mes",
      icono: Wallet,
    },
    {
      titulo: "Compras del mes",
      valor: comprasDelMes.length.toString(),
      descripcion: "Compras registradas",
      icono: ClipboardList,
    },
    {
      titulo: "Stock local",
      valor: motosDisponibles.toString(),
      descripcion: "Motocicletas disponibles",
      icono: Bike,
    },
  ];

  if (cargando) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
        <RefreshCw size={20} className="animate-spin" />
        <span className="text-sm">Cargando información del dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <p className="font-medium text-red-700">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Título */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Resumen operativo de {nombreMes}
        </p>
      </div>

      {/* Indicadores */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {indicadores.map((item) => {
          const Icono = item.icono;

          return (
            <div
              key={item.titulo}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {item.titulo}
                </p>

                <div className="rounded-lg bg-red-50 p-2 text-red-700">
                  <Icono size={21} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold text-gray-800">
                {item.valor}
              </p>

              <p className="mt-1 text-xs text-gray-500">{item.descripcion}</p>
            </div>
          );
        })}
      </div>

      {/* Gráfico y resumen */}
      <div className="grid grid-cols-1">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-800">
                Evolución de ventas
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Cantidad de ventas por mes
              </p>
            </div>

            <TrendingUp className="text-red-700" size={22} />
          </div>

          <div className="flex h-56 items-end justify-around gap-4 border-b border-gray-200 px-2">
            {ventasMensuales.map((item) => (
              <div
                key={item.mes}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs font-medium text-gray-600">
                  {item.cantidad}
                </span>

                <div
                  className="w-full max-w-12 rounded-t-md bg-red-700 transition-all hover:bg-red-800"
                  style={{
                    height: `${item.cantidad === 0 ? 0 : (item.cantidad / maxVentas) * 75}%`,
                    minHeight: item.cantidad > 0 ? "4px" : "0",
                  }}
                />

                <span className="text-xs text-gray-500">{item.mes}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Últimas ventas */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2 className="font-semibold text-gray-800">Últimas ventas</h2>
            <p className="mt-1 text-sm text-gray-500">Operaciones recientes</p>
          </div>

          <Link
            to="/ventas"
            className="text-sm font-medium text-red-700 hover:text-red-800"
          >
            Ver todas
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Fecha</th>
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Motocicleta</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {ultimasVentas.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-8 text-center text-gray-500"
                  >
                    Todavía no hay ventas registradas.
                  </td>
                </tr>
              ) : (
                ultimasVentas.map((venta) => (
                  <tr key={venta.idVenta}>
                    <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                      {formatearFecha(venta.fechaVenta)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                      {venta.nombreCliente} {venta.apellidoCliente ?? ""}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {venta.marca} {venta.modelo}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-gray-800">
                      {formatearMoneda(venta.montoVenta)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Últimas compras */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2 className="font-semibold text-gray-800">Últimas compras</h2>
            <p className="mt-1 text-sm text-gray-500">
              Compras recientes a proveedores y particulares
            </p>
          </div>

          <Link
            to="/compras"
            className="text-sm font-medium text-red-700 hover:text-red-800"
          >
            Ver todas
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Fecha</th>
                <th className="px-5 py-3 font-medium">Proveedor / Origen</th>
                <th className="px-5 py-3 text-center font-medium">Motos</th>
                <th className="px-5 py-3 text-right font-medium">Monto</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {ultimasCompras.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-8 text-center text-gray-500"
                  >
                    Todavía no hay compras registradas.
                  </td>
                </tr>
              ) : (
                ultimasCompras.map((compra) => (
                  <tr key={compra.idCompra}>
                    <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                      {formatearFecha(compra.fechaCompra)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                      {obtenerNombreProveedor(compra.idProveedor)}
                    </td>
                    <td className="px-5 py-4 text-center text-gray-600">
                      {compra.detalles.reduce(
                        (total, detalle) => total + detalle.cantidad,
                        0,
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-gray-800">
                      {formatearMoneda(compra.montoCompra)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
