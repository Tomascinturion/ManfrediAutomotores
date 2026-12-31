import { useEffect, useMemo, useState } from "react";
import { Pencil, Search } from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import DataTable from "@/components/common/DataTable";
import ConfirmacionModal from "@/components/common/ConfirmacionModal";
import { notificar } from "@/components/common/Notificaciones";

import {
  obtenerStockLocal,
  modificarEstadoStockLocal,
} from "@/services/stockService";

import {
  EstadoStockLocal,
  type EstadoStockLocal as EstadoStockLocalTipo,
  type StockLocal as StockLocalTipo,
} from "@/types/stock";

type FiltroEstado =
  | "activos"
  | "disponible"
  | "reservado"
  | "vendido"
  | "todos";

export default function StockLocal() {
  const [stock, setStock] = useState<StockLocalTipo[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<FiltroEstado>("activos");

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [motoSeleccionada, setMotoSeleccionada] =
    useState<StockLocalTipo | null>(null);

  async function cargarStock() {
    try {
      const datos = await obtenerStockLocal();
      setStock(datos);
    } catch (error) {
      console.error("Error al cargar stock local:", error);
      notificar.error(
        "No se pudo cargar el stock local",
        "Intentá nuevamente.",
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    let activo = true;

    async function iniciarCarga() {
      try {
        const datos = await obtenerStockLocal();

        if (activo) {
          setStock(datos);
        }
      } catch (error) {
        console.error("Error al cargar stock local:", error);

        if (activo) {
          notificar.error(
            "No se pudo cargar el stock local",
            "Intentá nuevamente.",
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    iniciarCarga();

    return () => {
      activo = false;
    };
  }, []);
  const stockFiltrado = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return stock.filter((moto) => {
      const coincideBusqueda =
        !texto ||
        moto.marca.toLowerCase().includes(texto) ||
        moto.modelo.toLowerCase().includes(texto) ||
        moto.anio.toString().includes(texto) ||
        moto.nombreProveedor.toLowerCase().includes(texto) ||
        moto.color.toLowerCase().includes(texto);

      const coincideEstado =
        filtro === "todos" ||
        (filtro === "activos" && moto.estado !== EstadoStockLocal.Vendido) ||
        (filtro === "disponible" &&
          moto.estado === EstadoStockLocal.Disponible) ||
        (filtro === "reservado" &&
          moto.estado === EstadoStockLocal.Reservado) ||
        (filtro === "vendido" && moto.estado === EstadoStockLocal.Vendido);

      return coincideBusqueda && coincideEstado;
    });
  }, [stock, busqueda, filtro]);

  function obtenerNombreEstado(estado: EstadoStockLocalTipo) {
    switch (estado) {
      case EstadoStockLocal.Disponible:
        return "Disponible";
      case EstadoStockLocal.Reservado:
        return "Reservada";
      case EstadoStockLocal.Vendido:
        return "Vendida";
      default:
        return "Desconocido";
    }
  }

  function obtenerColorEstado(estado: EstadoStockLocalTipo) {
    switch (estado) {
      case EstadoStockLocal.Disponible:
        return "bg-green-100 text-green-700";
      case EstadoStockLocal.Reservado:
        return "bg-amber-100 text-amber-700";
      case EstadoStockLocal.Vendido:
        return "bg-gray-100 text-gray-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  }

  async function confirmarCambioEstado() {
    if (!motoSeleccionada) return;

    const nuevoEstado =
      motoSeleccionada.estado === EstadoStockLocal.Disponible
        ? EstadoStockLocal.Reservado
        : EstadoStockLocal.Disponible;

    try {
      setGuardando(true);

      await modificarEstadoStockLocal(
        motoSeleccionada.idStockLocal,
        nuevoEstado,
      );

      notificar.exito(
        "Estado actualizado",
        `${motoSeleccionada.marca} ${motoSeleccionada.modelo}: ${obtenerNombreEstado(nuevoEstado)}.`,
      );

      setMotoSeleccionada(null);
      await cargarStock();
    } catch (error) {
      console.error("Error al modificar estado:", error);

      notificar.error(
        "No se pudo modificar el estado",
        "La motocicleta no pudo actualizarse. Verificá los datos e intentá nuevamente.",
      );
    } finally {
      setGuardando(false);
    }
  }

  const columnas = [
    {
      header: "Motocicleta",
      accessor: (moto: StockLocalTipo) => (
        <div>
          <p className="font-semibold text-gray-900">
            {moto.marca} {moto.modelo}
          </p>
        </div>
      ),
    },
    {
      header: "Proveedor",
      accessor: (moto: StockLocalTipo) => (
        <span className="text-sm text-gray-700">{moto.nombreProveedor}</span>
      ),
    },
    {
      header: "Precio de referencia",
      accessor: (moto: StockLocalTipo) => (
        <span className="font-medium text-gray-800">
          {moto.precioReferencia > 0
            ? moto.precioReferencia.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
                maximumFractionDigits: 0,
              })
            : "Sin precio"}
        </span>
      ),
    },
    {
      header: "Año",
      accessor: (moto: StockLocalTipo) => moto.anio,
    },
    {
      header: "Color",
      accessor: (moto: StockLocalTipo) => moto.color,
    },
    {
      header: "Estado",
      accessor: (moto: StockLocalTipo) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${obtenerColorEstado(moto.estado)}`}
        >
          {obtenerNombreEstado(moto.estado)}
        </span>
      ),
    },
    {
      header: "Acciones",
      accessor: (moto: StockLocalTipo) =>
        moto.estado === EstadoStockLocal.Vendido ? (
          <span className="text-xs text-gray-400">Sin acciones</span>
        ) : (
          <button
            type="button"
            onClick={() => setMotoSeleccionada(moto)}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-red-50 hover:text-red-700"
            title="Modificar estado"
          >
            <Pencil size={16} />
            Cambiar estado
          </button>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock local"
        description="Administración de las motocicletas pertenecientes al concesionario."
      />
      {/* FILTROS */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por marca, modelo, año o color..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-red-700 focus:ring-2 focus:ring-red-700/10"
            />
          </div>

          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value as FiltroEstado)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-700 lg:w-52"
          >
            <option value="activos">Disponibles y reservadas</option>
            <option value="disponible">Solo disponibles</option>
            <option value="reservado">Solo reservadas</option>
            <option value="vendido">Solo vendidas</option>
            <option value="todos">Todos los estados</option>
          </select>
        </div>
      </div>

      {/* TABLA */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-800">Motocicletas</h2>
          <p className="mt-1 text-sm text-gray-500">
            {stockFiltrado.length}{" "}
            {stockFiltrado.length === 1
              ? "unidad encontrada"
              : "unidades encontradas"}
          </p>
        </div>

        <div className="p-4">
          <DataTable
            columns={columnas}
            data={stockFiltrado}
            getRowKey={(moto) => moto.idStockLocal}
            loading={cargando}
            emptyMessage="No hay motocicletas que coincidan con los filtros seleccionados."
          />
        </div>
      </div>

      {/* CONFIRMACIÓN */}
      <ConfirmacionModal
        isOpen={motoSeleccionada !== null}
        onClose={() => {
          if (!guardando) setMotoSeleccionada(null);
        }}
        onConfirm={confirmarCambioEstado}
        isLoading={guardando}
        title="¿Cambiar estado de la motocicleta?"
        description={
          motoSeleccionada
            ? `¿Querés cambiar ${motoSeleccionada.marca} ${motoSeleccionada.modelo} de ${obtenerNombreEstado(motoSeleccionada.estado)} a ${obtenerNombreEstado(
                motoSeleccionada.estado === EstadoStockLocal.Disponible
                  ? EstadoStockLocal.Reservado
                  : EstadoStockLocal.Disponible,
              )}?`
            : ""
        }
        confirmText="Sí, cambiar estado"
        cancelText="Cancelar"
        variant="warning"
      />
    </div>
  );
}
