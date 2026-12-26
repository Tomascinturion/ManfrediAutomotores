import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import SearchInput from "@/components/common/SearchInput";
import DataTable from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import ConfirmacionModal from "@/components/common/ConfirmacionModal";
import { notificar } from "@/components/common/Notificaciones";

import { obtenerCompras, eliminarCompra } from "@/services/compraService";
import { obtenerProveedores } from "@/services/proveedorService";

import type { Compra } from "@/types/compra";
import type { Proveedor } from "@/types/proveedor";
import { useNavigate } from "react-router-dom";

type FiltroOrigen = "todos" | "proveedor" | "particular";

export default function Compras() {
  const navigate = useNavigate();
  const [compras, setCompras] = useState<Compra[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroOrigen, setFiltroOrigen] = useState<FiltroOrigen>("todos");
  const [mesSeleccionado, setMesSeleccionado] = useState("");
  const [cargando, setCargando] = useState(true);

  const [compraSeleccionada, setCompraSeleccionada] = useState<Compra | null>(
    null,
  );

  const [compraAEliminar, setCompraAEliminar] = useState<Compra | null>(null);

  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      try {
        const [comprasObtenidas, proveedoresObtenidos] = await Promise.all([
          obtenerCompras(),
          obtenerProveedores(),
        ]);

        if (activo) {
          setCompras(comprasObtenidas);
          setProveedores(proveedoresObtenidos);
        }
      } catch (error) {
        console.error(error);

        if (activo) {
          notificar.error("No se pudieron cargar las compras");
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    void cargar();

    return () => {
      activo = false;
    };
  }, []);

  const obtenerNombreProveedor = useCallback(
    (idProveedor: number | null) => {
      if (idProveedor === null) return "Particular";

      return (
        proveedores.find((p) => p.idProveedor === idProveedor)?.nombre ??
        "Proveedor desconocido"
      );
    },
    [proveedores],
  );

  const comprasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return compras.filter((compra) => {
      const nombreProveedor = obtenerNombreProveedor(
        compra.idProveedor,
      ).toLowerCase();

      const coincideBusqueda =
        !texto ||
        nombreProveedor.includes(texto) ||
        compra.detalles.some(
          (detalle) =>
            detalle.marca.toLowerCase().includes(texto) ||
            detalle.modelo.toLowerCase().includes(texto),
        );

      const coincideOrigen =
        filtroOrigen === "todos" ||
        (filtroOrigen === "proveedor" && compra.idProveedor !== null) ||
        (filtroOrigen === "particular" && compra.idProveedor === null);

      const fecha = new Date(compra.fechaCompra);
      const mesCompra = `${fecha.getFullYear()}-${String(
        fecha.getMonth() + 1,
      ).padStart(2, "0")}`;

      const coincideMes = !mesSeleccionado || mesCompra === mesSeleccionado;

      return coincideBusqueda && coincideOrigen && coincideMes;
    });
  }, [
    compras,
    busqueda,
    filtroOrigen,
    mesSeleccionado,
    obtenerNombreProveedor,
  ]);

  async function confirmarEliminacion() {
    if (!compraAEliminar) return;

    try {
      setEliminando(true);

      await eliminarCompra(compraAEliminar.idCompra);

      setCompras((actuales) =>
        actuales.filter(
          (compra) => compra.idCompra !== compraAEliminar.idCompra,
        ),
      );

      setCompraAEliminar(null);
      notificar.exito("Compra eliminada correctamente");
    } catch (error) {
      console.error(error);
      notificar.error(
        "No se pudo eliminar la compra",
        "Puede tener unidades ya vendidas o reservadas asociadas.",
      );
    } finally {
      setEliminando(false);
    }
  }

  const columnas = [
    {
      header: "Fecha",
      accessor: (compra: Compra) =>
        new Date(compra.fechaCompra).toLocaleDateString("es-AR"),
    },
    {
      header: "Proveedor / Origen",
      accessor: (compra: Compra) => (
        <span
          className={
            compra.idProveedor === null
              ? "text-gray-500"
              : "font-medium text-gray-800"
          }
        >
          {obtenerNombreProveedor(compra.idProveedor)}
        </span>
      ),
    },
    {
      header: "Motos",
      accessor: (compra: Compra) =>
        compra.detalles.reduce((total, detalle) => total + detalle.cantidad, 0),
      className: "text-center",
    },
    {
      header: "Monto total",
      accessor: (compra: Compra) =>
        compra.montoCompra.toLocaleString("es-AR", {
          style: "currency",
          currency: "ARS",
          maximumFractionDigits: 2,
        }),
    },
    {
      header: "Acciones",
      accessor: (compra: Compra) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCompraSeleccionada(compra)}
            title="Ver detalle"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          >
            <Eye size={18} />
          </button>

          <button
            type="button"
            onClick={() => navigate(`/compras/editar/${compra.idCompra}`)}
            title="Editar compra"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-orange-50 hover:text-orange-600"
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            onClick={() => setCompraAEliminar(compra)}
            title="Eliminar compra"
            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Listado de compras"
        description="Consultá y administrá las compras de motos."
      />

      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex-1">
            <SearchInput
              value={busqueda}
              onChange={setBusqueda}
              placeholder="Buscar por proveedor, marca o modelo..."
            />
          </div>

          <select
            value={filtroOrigen}
            onChange={(e) => setFiltroOrigen(e.target.value as FiltroOrigen)}
            className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-red-700"
          >
            <option value="todos">Todos los orígenes</option>
            <option value="proveedor">Proveedores</option>
            <option value="particular">Particulares</option>
          </select>

          <div className="flex items-center gap-2">
            <label
              htmlFor="filtro-mes"
              className="whitespace-nowrap text-sm font-medium text-gray-600"
            >
              Mes:
            </label>
            <input
              id="filtro-mes"
              type="month"
              value={mesSeleccionado}
              onChange={(e) => setMesSeleccionado(e.target.value)}
              className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-red-700"
            />
            {mesSeleccionado && (
              <button
                type="button"
                onClick={() => setMesSeleccionado("")}
                className="text-sm text-gray-500 hover:text-red-700"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 pt-3 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            {comprasFiltradas.length}{" "}
            {comprasFiltradas.length === 1
              ? "compra encontrada"
              : "compras encontradas"}
          </p>

          <button
            type="button"
            onClick={() => navigate("/compras/registrar")}
            className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            <Plus size={18} />
            Registrar compra
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <DataTable
          columns={columnas}
          data={comprasFiltradas}
          getRowKey={(compra) => compra.idCompra}
          loading={cargando}
          emptyMessage="No se encontraron compras."
        />
      </div>

      <Modal
        isOpen={compraSeleccionada !== null}
        onClose={() => setCompraSeleccionada(null)}
        title="Detalle de compra"
        description={
          compraSeleccionada
            ? `Compra del ${new Date(
                compraSeleccionada.fechaCompra,
              ).toLocaleDateString("es-AR")}`
            : undefined
        }
      >
        {compraSeleccionada && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Proveedor / Origen</p>
                <p className="font-medium text-gray-800">
                  {obtenerNombreProveedor(compraSeleccionada.idProveedor)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Monto total</p>
                <p className="font-semibold text-gray-800">
                  {compraSeleccionada.montoCompra.toLocaleString("es-AR", {
                    style: "currency",
                    currency: "ARS",
                  })}
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-gray-800">
                Motos de la compra
              </h3>

              <div className="space-y-3">
                {compraSeleccionada.detalles.map((detalle) => (
                  <div
                    key={detalle.idDetalleCompra}
                    className="rounded-lg border border-gray-200 p-4"
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row">
                      <div>
                        <p className="font-semibold text-gray-800">
                          {detalle.marca} {detalle.modelo}
                        </p>
                        <p className="text-sm text-gray-500">
                          Año {detalle.anio} · {detalle.color} ·{" "}
                          {detalle.kilometraje.toLocaleString("es-AR")} km
                        </p>
                      </div>

                      <p className="text-sm font-medium text-gray-700">
                        Cantidad: {detalle.cantidad}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-sm">
                      <span className="text-gray-500">
                        {detalle.paraStockLocal
                          ? "Ingresa a stock local"
                          : "No ingresa a stock local"}
                      </span>
                      <span className="font-medium text-gray-800">
                        {detalle.precioUnitario.toLocaleString("es-AR", {
                          style: "currency",
                          currency: "ARS",
                        })}{" "}
                        c/u
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmacionModal
        isOpen={compraAEliminar !== null}
        onClose={() => setCompraAEliminar(null)}
        onConfirm={confirmarEliminacion}
        title="Eliminar compra"
        description="¿Estás seguro de que querés eliminar esta compra? Esta acción no se puede deshacer."
        confirmText="Eliminar compra"
        isLoading={eliminando}
        variant="danger"
      />
    </div>
  );
}
