import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, CalendarDays, RefreshCw, Wallet, X } from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import SearchInput from "@/components/common/SearchInput";
import DataTable, { type DataTableColumn } from "@/components/common/DataTable";
import Modal from "@/components/common/Modal";
import { notificar } from "@/components/common/Notificaciones";

import { obtenerVentas, agregarPagoVenta } from "@/services/ventaService";

import type { Venta } from "@/types/venta";

type EstadoVenta = "Pagado" | "Parcial" | "Pendiente";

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

const obtenerFechaActual = () => {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
};

const obtenerEstadoVenta = (venta: Venta): EstadoVenta => {
  if (venta.saldoPendiente <= 0) return "Pagado";
  if (venta.totalPagado > 0) return "Parcial";
  return "Pendiente";
};

function obtenerClaseEstado(estado: EstadoVenta) {
  switch (estado) {
    case "Pagado":
      return "bg-green-100 text-green-700";
    case "Parcial":
      return "bg-yellow-100 text-yellow-700";
    case "Pendiente":
      return "bg-red-100 text-red-700";
  }
}

function obtenerMensajeError(error: unknown): string {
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

  return "Ocurrió un error. Verificá los datos e intentá nuevamente.";
}

export default function Ventas() {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("Todos");

  const [mes, setMes] = useState(() => {
    const fechaActual = new Date();
    const anio = fechaActual.getFullYear();
    const mesActual = String(fechaActual.getMonth() + 1).padStart(2, "0");

    return `${anio}-${mesActual}`;
  });

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado del modal de pagos
  const [ventaSeleccionada, setVentaSeleccionada] = useState<Venta | null>(
    null,
  );

  const [fechaPago, setFechaPago] = useState(obtenerFechaActual());
  const [montoPago, setMontoPago] = useState("");
  const [metodoPago, setMetodoPago] = useState("Efectivo");
  const [guardandoPago, setGuardandoPago] = useState(false);

  // Cargar ventas
  const cargarVentas = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);

      const datos = await obtenerVentas();
      setVentas(datos);
    } catch (error) {
      setError(obtenerMensajeError(error));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;

    const cargar = async () => {
      try {
        const datos = await obtenerVentas();

        if (activo) {
          setVentas(datos);
          setError(null);
        }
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

    cargar();

    return () => {
      activo = false;
    };
  }, []);

  // Filtrar ventas
  const ventasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return ventas.filter((venta) => {
      const nombreCliente =
        `${venta.nombreCliente} ${venta.apellidoCliente ?? ""}`.trim();

      const motocicleta = `${venta.marca} ${venta.modelo}`;

      const coincideBusqueda =
        nombreCliente.toLowerCase().includes(termino) ||
        motocicleta.toLowerCase().includes(termino);

      const estadoVenta = obtenerEstadoVenta(venta);

      const coincideEstado = estado === "Todos" || estadoVenta === estado;

      const fechaVenta = venta.fechaVenta.substring(0, 7);
      const coincideMes = !mes || fechaVenta === mes;

      return coincideBusqueda && coincideEstado && coincideMes;
    });
  }, [ventas, busqueda, estado, mes]);

  // Abrir modal de pagos
  const abrirPagos = (venta: Venta) => {
    setVentaSeleccionada(venta);
    setFechaPago(obtenerFechaActual());
    setMontoPago("");
    setMetodoPago("Efectivo");
  };

  const cerrarPagos = () => {
    if (guardandoPago) return;

    setVentaSeleccionada(null);
    setMontoPago("");
  };

  // Registrar un nuevo pago
  const guardarPago = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!ventaSeleccionada) return;

    const monto = Number(montoPago);

    if (!fechaPago) {
      notificar.advertencia("Ingresá la fecha del pago.");
      return;
    }

    if (!montoPago || !Number.isFinite(monto) || monto <= 0) {
      notificar.advertencia("Ingresá un importe válido.");
      return;
    }

    if (monto > ventaSeleccionada.saldoPendiente) {
      notificar.advertencia(
        "El importe supera el saldo pendiente.",
        `Saldo disponible: ${formatearMoneda(ventaSeleccionada.saldoPendiente)}`,
      );
      return;
    }

    if (!metodoPago.trim()) {
      notificar.advertencia("Seleccioná un método de pago.");
      return;
    }

    try {
      setGuardandoPago(true);

      await agregarPagoVenta({
        fechaPago,
        monto,
        metodoPago,
        idVenta: ventaSeleccionada.idVenta,
      });

      // Actualizar el listado con los datos del servidor
      const datosActualizados = await obtenerVentas();

      setVentas(datosActualizados);

      const ventaActualizada = datosActualizados.find(
        (venta) => venta.idVenta === ventaSeleccionada.idVenta,
      );

      if (ventaActualizada) {
        setVentaSeleccionada(ventaActualizada);
      }

      setMontoPago("");
      setFechaPago(obtenerFechaActual());

      notificar.exito(
        "Pago registrado correctamente",
        `Se registró un pago de ${formatearMoneda(monto)}.`,
      );
    } catch (error) {
      notificar.error(
        "No se pudo registrar el pago",
        obtenerMensajeError(error),
      );
    } finally {
      setGuardandoPago(false);
    }
  };

  // Columnas de la tabla
  const columnas: DataTableColumn<Venta>[] = [
    {
      header: "Fecha",
      accessor: (venta) => (
        <span className="whitespace-nowrap text-gray-500">
          {formatearFecha(venta.fechaVenta)}
        </span>
      ),
    },
    {
      header: "Cliente",
      accessor: (venta) => (
        <div className="min-w-37.5">
          <p className="font-medium text-gray-800">
            {venta.nombreCliente} {venta.apellidoCliente ?? ""}
          </p>
          <p className="mt-0.5 text-xs text-gray-400">
            Cliente #{venta.idCliente}
          </p>
        </div>
      ),
    },
    {
      header: "Motocicleta",
      accessor: (venta) => (
        <div className="min-w-40">
          <p className="font-medium text-gray-700">
            {venta.marca} {venta.modelo}
          </p>

          {venta.anio && (
            <p className="mt-0.5 text-xs text-gray-400">
              Año {venta.anio}
              {venta.color ? ` · ${venta.color}` : ""}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Total",
      headerClassName: "text-right",
      className: "whitespace-nowrap text-right font-semibold text-gray-800",
      accessor: (venta) => formatearMoneda(venta.montoVenta),
    },
    {
      header: "Pagado",
      headerClassName: "text-right",
      className: "whitespace-nowrap text-right text-gray-600",
      accessor: (venta) => formatearMoneda(venta.totalPagado),
    },
    {
      header: "Pendiente",
      headerClassName: "text-right",
      className: "whitespace-nowrap text-right text-gray-600",
      accessor: (venta) => formatearMoneda(venta.saldoPendiente),
    },
    {
      header: "Estado",
      headerClassName: "text-center",
      className: "text-center",
      accessor: (venta) => {
        const estadoVenta = obtenerEstadoVenta(venta);

        return (
          <span
            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${obtenerClaseEstado(estadoVenta)}`}
          >
            {estadoVenta}
          </span>
        );
      },
    },
    {
      header: "Acciones",
      className: "text-center",
      headerClassName: "text-center",
      accessor: (venta) => (
        <button
          type="button"
          onClick={() => abrirPagos(venta)}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
        >
          <Wallet size={15} />
          Gestionar pagos
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* ENCABEZADO */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <PageHeader
          title="Ventas"
          description="Administración y seguimiento de ventas realizadas."
        />

        <Link
          to="/ventas/registrar"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800"
        >
          <Plus size={19} />
          Registrar venta
        </Link>
      </div>

      {/* FILTROS */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Buscar venta
            </label>

            <SearchInput
              value={busqueda}
              onChange={setBusqueda}
              placeholder="Buscar por cliente o motocicleta..."
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Mes
            </label>

            <div className="relative">
              <CalendarDays
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="month"
                value={mes}
                onChange={(e) => setMes(e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Estado
            </label>

            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Pagado">Pagado</option>
              <option value="Parcial">Pago parcial</option>
              <option value="Pendiente">Pendiente</option>
            </select>
          </div>
        </div>
      </div>

      {/* LISTADO */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-800">Listado de ventas</h2>

            <p className="mt-1 text-sm text-gray-500">
              {cargando
                ? "Cargando registros..."
                : `${ventasFiltradas.length} de ${ventas.length} ventas encontradas`}
            </p>
          </div>

          <button
            type="button"
            onClick={cargarVentas}
            disabled={cargando}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={16} className={cargando ? "animate-spin" : ""} />
            Actualizar
          </button>
        </div>

        {error ? (
          <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>

            <button
              type="button"
              onClick={cargarVentas}
              disabled={cargando}
              className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <DataTable
            columns={columnas}
            data={ventasFiltradas}
            getRowKey={(venta) => venta.idVenta}
            loading={cargando}
            emptyMessage="No se encontraron ventas con los filtros seleccionados."
          />
        )}
      </div>

      {/* MODAL DE PAGOS */}
      <Modal
        isOpen={!!ventaSeleccionada}
        onClose={cerrarPagos}
        title="Gestionar pagos"
        description={
          ventaSeleccionada
            ? `Venta #${ventaSeleccionada.idVenta} · ${ventaSeleccionada.nombreCliente} ${ventaSeleccionada.apellidoCliente ?? ""}`
            : undefined
        }
        closeDisabled={guardandoPago}
      >
        {ventaSeleccionada && (
          <div className="space-y-6">
            {/* RESUMEN DE LA VENTA */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="text-xs font-medium text-gray-500">
                  Total de venta
                </p>
                <p className="mt-1 text-lg font-bold text-gray-800">
                  {formatearMoneda(ventaSeleccionada.montoVenta)}
                </p>
              </div>

              <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                <p className="text-xs font-medium text-green-700">
                  Total abonado
                </p>
                <p className="mt-1 text-lg font-bold text-green-800">
                  {formatearMoneda(ventaSeleccionada.totalPagado)}
                </p>
              </div>

              <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-xs font-medium text-red-700">
                  Saldo pendiente
                </p>
                <p className="mt-1 text-lg font-bold text-red-800">
                  {formatearMoneda(ventaSeleccionada.saldoPendiente)}
                </p>
              </div>
            </div>

            {/* HISTORIAL DE PAGOS */}
            <div>
              <h3 className="mb-3 font-semibold text-gray-800">
                Historial de pagos
              </h3>

              {ventaSeleccionada.pagos.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center">
                  <Wallet size={28} className="mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-500">
                    Esta venta todavía no tiene pagos registrados.
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-lg border border-gray-200">
                  <div className="max-h-52 overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
                        <tr>
                          <th className="px-4 py-3 font-medium">Fecha</th>
                          <th className="px-4 py-3 font-medium">Método</th>
                          <th className="px-4 py-3 text-right font-medium">
                            Importe
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {ventaSeleccionada.pagos.map((pago) => (
                          <tr key={pago.idPagoVenta}>
                            <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                              {formatearFecha(pago.fechaPago)}
                            </td>
                            <td className="px-4 py-3 text-gray-700">
                              {pago.metodoPago}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-gray-800">
                              {formatearMoneda(pago.monto)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* REGISTRAR NUEVO PAGO */}
            {ventaSeleccionada.saldoPendiente > 0 ? (
              <form
                onSubmit={guardarPago}
                className="space-y-4 border-t border-gray-200 pt-5"
              >
                <div>
                  <h3 className="font-semibold text-gray-800">
                    Registrar nuevo pago
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Podés registrar pagos parciales hasta completar el saldo.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Fecha del pago
                    </label>
                    <input
                      type="date"
                      value={fechaPago}
                      onChange={(e) => setFechaPago(e.target.value)}
                      required
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Importe
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      max={ventaSeleccionada.saldoPendiente}
                      value={montoPago}
                      onChange={(e) => setMontoPago(e.target.value)}
                      placeholder="Ingresar importe"
                      required
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    />
                    <p className="mt-1 text-xs text-gray-400">
                      Máximo:{" "}
                      {formatearMoneda(ventaSeleccionada.saldoPendiente)}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Método de pago
                  </label>
                  <select
                    value={metodoPago}
                    onChange={(e) => setMetodoPago(e.target.value)}
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  >
                    <option value="Efectivo">Efectivo</option>
                    <option value="Transferencia bancaria">
                      Transferencia bancaria
                    </option>
                    <option value="Cheque">Cheque</option>
                    <option value="Tarjeta de débito">Tarjeta de débito</option>
                    <option value="Tarjeta de crédito">
                      Tarjeta de crédito
                    </option>
                    <option value="Mercado Pago">Mercado Pago</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={cerrarPagos}
                    disabled={guardandoPago}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cerrar
                  </button>

                  <button
                    type="submit"
                    disabled={guardandoPago}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus size={17} />
                    {guardandoPago ? "Registrando..." : "Registrar pago"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
                <div>
                  <p className="font-semibold text-green-800">
                    Venta completamente pagada
                  </p>
                  <p className="mt-1 text-sm text-green-700">
                    No quedan pagos pendientes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={cerrarPagos}
                  className="rounded-lg border border-green-300 p-2 text-green-700 transition hover:bg-green-100"
                  aria-label="Cerrar"
                >
                  <X size={18} />
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
