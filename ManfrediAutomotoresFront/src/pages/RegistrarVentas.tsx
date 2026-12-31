import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  UserRound,
  Bike,
  Wallet,
  Save,
} from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import Modal from "@/components/common/Modal";
import SearchInput from "@/components/common/SearchInput";
import { notificar } from "@/components/common/Notificaciones";

import { obtenerClientes, crearCliente } from "@/services/clienteService";
import {
  obtenerStockProveedor,
  obtenerStockLocalDisponible,
} from "@/services/stockService";
import { crearVenta } from "@/services/ventaService";
import { obtenerProveedores } from "@/services/proveedorService";
import type { Proveedor } from "@/types/proveedor";

import type {
  Cliente,
  CrearClienteDTO,
  ModificarClienteDTO,
} from "@/types/cliente";

import { EstadoCivil, EstadoLaboral } from "@/types/cliente";

import type { StockProveedor, StockLocal } from "@/types/stock";

import {
  validarCliente,
  validarCampoCliente,
} from "@/utils/validacionesClientes";

type PagoFormulario = {
  id: number;
  metodo: string;
  detalle: string;
  monto: string;
};

const obtenerFechaActual = () => {
  const hoy = new Date();

  return [
    hoy.getFullYear(),
    String(hoy.getMonth() + 1).padStart(2, "0"),
    String(hoy.getDate()).padStart(2, "0"),
  ].join("-");
};

const formatearMoneda = (valor: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);

function obtenerMensajeError(error: unknown): string {
  const errorAxios = error as {
    response?: {
      data?: {
        message?: string;
        title?: string;
        detail?: string;
        errors?: Record<string, string[]>;
      };
    };
  };

  const datos = errorAxios.response?.data;

  if (datos?.errors) {
    const mensajes = Object.values(datos.errors).flat();

    if (mensajes.length > 0) {
      return mensajes.join("\n");
    }
  }

  return (
    datos?.message ||
    datos?.detail ||
    datos?.title ||
    "Ocurrió un error. Intentá nuevamente."
  );
}

const clienteInicial: CrearClienteDTO = {
  nombre: "",
  apellido: "",
  telefono: "",
  dni: "",
  cuil: "",
  localidad: "",
  domicilio: "",
  cp: 0,
  estadoCivil: EstadoCivil.Soltero,
  estadoLaboral: EstadoLaboral.Empleado,
};

export default function RegistrarVenta() {
  const navigate = useNavigate();

  // ==================================================
  // DATOS DE LA API
  // ==================================================

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [motosProveedor, setMotosProveedor] = useState<StockProveedor[]>([]);
  const [motosLocales, setMotosLocales] = useState<StockLocal[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  useEffect(() => {
    async function cargarDatos() {
      try {
        setCargandoDatos(true);
        setErrorCarga("");

        const [clientesApi, proveedorApi, localesApi, proveedoresApi] =
          await Promise.all([
            obtenerClientes(),
            obtenerStockProveedor(),
            obtenerStockLocalDisponible(),
            obtenerProveedores(),
          ]);

        setClientes(clientesApi);
        setMotosProveedor(proveedorApi);
        setMotosLocales(localesApi);
        setProveedores(proveedoresApi);
      } catch (error) {
        const mensaje = obtenerMensajeError(error);
        setErrorCarga(mensaje);
        notificar.error("No se pudieron cargar los datos", mensaje);
      } finally {
        setCargandoDatos(false);
      }
    }

    cargarDatos();
  }, []);

  // ==================================================
  // CLIENTES
  // ==================================================

  const [clienteId, setClienteId] = useState("");
  const [busquedaCliente, setBusquedaCliente] = useState("");
  const [selectorClienteAbierto, setSelectorClienteAbierto] = useState(false);

  const [modalClienteAbierto, setModalClienteAbierto] = useState(false);
  const [guardandoCliente, setGuardandoCliente] = useState(false);

  const [nuevoCliente, setNuevoCliente] =
    useState<CrearClienteDTO>(clienteInicial);

  const [erroresCliente, setErroresCliente] = useState<
    Partial<Record<keyof ModificarClienteDTO, string>>
  >({});

  const clientesFiltrados = useMemo(() => {
    const busqueda = busquedaCliente.trim().toLowerCase();

    if (!busqueda) return clientes;

    return clientes.filter((cliente) => {
      const nombreCompleto =
        `${cliente.nombre} ${cliente.apellido}`.toLowerCase();

      return (
        nombreCompleto.includes(busqueda) ||
        cliente.dni.includes(busqueda) ||
        cliente.cuil.includes(busqueda)
      );
    });
  }, [clientes, busquedaCliente]);

  function actualizarCampoCliente<K extends keyof CrearClienteDTO>(
    campo: K,
    valor: CrearClienteDTO[K],
  ) {
    setNuevoCliente((actual) => ({
      ...actual,
      [campo]: valor,
    }));

    const mensaje = validarCampoCliente(
      campo as keyof ModificarClienteDTO,
      valor as string | number,
    );

    setErroresCliente((actual) => ({
      ...actual,
      [campo]: mensaje || undefined,
    }));
  }

  function abrirModalCliente() {
    setNuevoCliente({ ...clienteInicial });
    setErroresCliente({});
    setModalClienteAbierto(true);
  }

  async function registrarCliente() {
    const errores = validarCliente(nuevoCliente as ModificarClienteDTO);

    setErroresCliente(errores);

    if (Object.values(errores).some(Boolean)) {
      return;
    }

    try {
      setGuardandoCliente(true);

      const datos: CrearClienteDTO = {
        ...nuevoCliente,
        nombre: nuevoCliente.nombre.trim(),
        apellido: nuevoCliente.apellido.trim(),
        telefono: nuevoCliente.telefono.trim(),
        dni: nuevoCliente.dni.trim(),
        cuil: nuevoCliente.cuil.trim(),
        localidad: nuevoCliente.localidad.trim(),
        domicilio: nuevoCliente.domicilio.trim(),
        cp: Number(nuevoCliente.cp),
      };

      await crearCliente(datos);

      const clientesActualizados = await obtenerClientes();

      setClientes(clientesActualizados);

      const clienteCreado = clientesActualizados.find(
        (cliente) => cliente.dni === datos.dni,
      );

      if (clienteCreado) {
        setClienteId(clienteCreado.idCliente.toString());
      }

      setBusquedaCliente("");
      setModalClienteAbierto(false);
      setNuevoCliente({ ...clienteInicial });
      setErroresCliente({});

      notificar.exito(
        "Cliente registrado correctamente",
        `${datos.nombre} ${datos.apellido}`,
      );
    } catch (error) {
      notificar.error(
        "No se pudo registrar el cliente",
        obtenerMensajeError(error),
      );
    } finally {
      setGuardandoCliente(false);
    }
  }

  // ==================================================
  // MOTOCICLETAS
  // ==================================================

  const [origen, setOrigen] = useState<"proveedor" | "local">("proveedor");
  const [motoId, setMotoId] = useState("");

  const [busquedaMoto, setBusquedaMoto] = useState("");
  const [selectorMotoAbierto, setSelectorMotoAbierto] = useState(false);

  const [fecha, setFecha] = useState(obtenerFechaActual());
  const [montoVenta, setMontoVenta] = useState("");

  const motoProveedorSeleccionada =
    origen === "proveedor"
      ? motosProveedor.find(
          (moto) => moto.idStockProveedor.toString() === motoId,
        )
      : undefined;

  const motoLocalSeleccionada =
    origen === "local"
      ? motosLocales.find((moto) => moto.idStockLocal.toString() === motoId)
      : undefined;

  const motosFiltradas = useMemo(() => {
    const busqueda = busquedaMoto.trim().toLowerCase();

    if (origen === "proveedor") {
      return motosProveedor.filter((moto) =>
        `${moto.marca} ${moto.modelo}`.toLowerCase().includes(busqueda),
      );
    }

    return motosLocales.filter((moto) =>
      `${moto.marca} ${moto.modelo} ${moto.anio} ${moto.color}`
        .toLowerCase()
        .includes(busqueda),
    );
  }, [origen, motosProveedor, motosLocales, busquedaMoto]);
  const nombreMoto = motoProveedorSeleccionada
    ? `${motoProveedorSeleccionada.marca} ${motoProveedorSeleccionada.modelo}`
    : motoLocalSeleccionada
      ? `${motoLocalSeleccionada.marca} ${motoLocalSeleccionada.modelo}`
      : "";

  const precioListaAplicado = motoProveedorSeleccionada?.precioLista ?? 0;

  function cambiarOrigen(nuevoOrigen: "proveedor" | "local") {
    setOrigen(nuevoOrigen);
    setMotoId("");
    setMontoVenta("");
    setBusquedaMoto("");
    setSelectorMotoAbierto(false);
  }

  function seleccionarMoto(id: string) {
    setMotoId(id);
    setBusquedaMoto("");
    setSelectorMotoAbierto(false);

    if (origen === "proveedor") {
      const moto = motosProveedor.find(
        (item) => item.idStockProveedor.toString() === id,
      );

      setMontoVenta(moto ? moto.precioReferencia.toString() : "");
    } else {
      setMontoVenta("");
    }
  }

  // ==================================================
  // PAGOS
  // ==================================================

  const [pagos, setPagos] = useState<PagoFormulario[]>([
    {
      id: 1,
      metodo: "Transferencia bancaria",
      detalle: "",
      monto: "",
    },
  ]);

  const total = Number(montoVenta) || 0;

  const totalAbonado = useMemo(
    () =>
      pagos.reduce(
        (acumulado, pago) => acumulado + (Number(pago.monto) || 0),
        0,
      ),
    [pagos],
  );

  const saldoPendiente = total - totalAbonado;

  function agregarPago() {
    setPagos((actuales) => [
      ...actuales,
      {
        id: Date.now(),
        metodo: "Efectivo",
        detalle: "",
        monto: "",
      },
    ]);
  }

  function actualizarPago(
    id: number,
    campo: "metodo" | "detalle" | "monto",
    valor: string,
  ) {
    setPagos((actuales) =>
      actuales.map((pago) =>
        pago.id === id
          ? {
              ...pago,
              [campo]: valor,
              ...(campo === "metodo" && valor !== "Otro"
                ? { detalle: "" }
                : {}),
            }
          : pago,
      ),
    );
  }

  function eliminarPago(id: number) {
    setPagos((actuales) => actuales.filter((pago) => pago.id !== id));
  }

  // ==================================================
  // GUARDAR VENTA
  // ==================================================

  const [guardandoVenta, setGuardandoVenta] = useState(false);

  async function guardarVenta() {
    if (!clienteId) {
      notificar.advertencia("Seleccioná un cliente.");
      return;
    }

    if (!motoId) {
      notificar.advertencia("Seleccioná una motocicleta.");
      return;
    }

    if (!fecha) {
      notificar.advertencia("Seleccioná la fecha de venta.");
      return;
    }

    if (!Number.isFinite(total) || total <= 0) {
      notificar.advertencia("El monto de la venta debe ser mayor a cero.");
      return;
    }

    if (
      pagos.some(
        (pago) =>
          pago.monto.trim() !== "" &&
          (!Number.isFinite(Number(pago.monto)) || Number(pago.monto) <= 0),
      )
    ) {
      notificar.advertencia(
        "Los importes de los pagos deben ser mayores a cero.",
      );
      return;
    }

    if (totalAbonado > total) {
      notificar.advertencia(
        "El monto abonado no puede superar el total de la venta.",
      );
      return;
    }

    if (
      pagos.some(
        (pago) =>
          Number(pago.monto) > 0 &&
          pago.metodo === "Otro" &&
          !pago.detalle.trim(),
      )
    ) {
      notificar.advertencia("Especificá cuál es el otro método de pago.");
      return;
    }

    const pagosValidos = pagos
      .filter((pago) => Number(pago.monto) > 0)
      .map((pago) => ({
        fechaPago: fecha,
        monto: Number(pago.monto),
        metodoPago:
          pago.metodo === "Otro" ? `Otro: ${pago.detalle.trim()}` : pago.metodo,
      }));

    try {
      setGuardandoVenta(true);

      await crearVenta({
        fechaVenta: fecha,
        montoVenta: total,
        precioListaAplicado,
        idCliente: Number(clienteId),
        idStockProveedor: origen === "proveedor" ? Number(motoId) : null,
        idStockLocal: origen === "local" ? Number(motoId) : null,
        pagos: pagosValidos,
      });

      notificar.exito(
        "Venta registrada correctamente",
        `${nombreMoto} · ${formatearMoneda(total)}`,
      );

      navigate("/ventas");
    } catch (error) {
      notificar.error(
        "No se pudo registrar la venta",
        obtenerMensajeError(error),
      );
    } finally {
      setGuardandoVenta(false);
    }
  }

  // ==================================================
  // CARGA
  // ==================================================

  if (cargandoDatos) {
    return (
      <div className="flex min-h-75 items-center justify-center">
        <p className="text-sm text-gray-500">
          Cargando datos del formulario...
        </p>
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-800">
          No se pudieron cargar los datos
        </h2>

        <p className="mt-2 whitespace-pre-line text-sm text-red-700">
          {errorCarga}
        </p>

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

  // ==================================================
  // VISTA
  // ==================================================

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* ENCABEZADO */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate("/ventas")}
          className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
        >
          <ArrowLeft size={20} />
        </button>

        <PageHeader
          title="Registrar venta"
          description="Cargá los datos de la nueva operación."
        />
      </div>

      {/* DISTRIBUCIÓN PRINCIPAL */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* COLUMNA IZQUIERDA */}
        <div className="min-w-0 space-y-6">
          {/* CLIENTE */}
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-red-50 p-2 text-red-700">
                <UserRound size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-gray-800">1. Cliente</h2>
                <p className="text-sm text-gray-500">
                  Seleccioná un cliente existente o registrá uno nuevo.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setSelectorClienteAbierto((abierto) => !abierto)
                  }
                  className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-3 text-left text-sm transition hover:border-gray-400 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-100"
                >
                  <span
                    className={clienteId ? "text-gray-800" : "text-gray-400"}
                  >
                    {clienteId
                      ? (() => {
                          const seleccionado = clientes.find(
                            (cliente) =>
                              cliente.idCliente.toString() === clienteId,
                          );

                          return seleccionado
                            ? `${seleccionado.nombre} ${seleccionado.apellido} - DNI ${seleccionado.dni}`
                            : "Seleccionar cliente...";
                        })()
                      : "Seleccionar cliente..."}
                  </span>

                  <span className="text-gray-400">
                    {selectorClienteAbierto ? "▲" : "▼"}
                  </span>
                </button>

                {selectorClienteAbierto && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
                    <div className="border-b border-gray-100 p-3">
                      <SearchInput
                        value={busquedaCliente}
                        onChange={setBusquedaCliente}
                        placeholder="Buscar por nombre, DNI o CUIL..."
                      />
                    </div>

                    <div className="max-h-60 overflow-y-auto p-2">
                      {clientesFiltrados.length > 0 ? (
                        clientesFiltrados.map((cliente) => (
                          <button
                            key={cliente.idCliente}
                            type="button"
                            onClick={() => {
                              setClienteId(cliente.idCliente.toString());
                              setBusquedaCliente("");
                              setSelectorClienteAbierto(false);
                            }}
                            className={`w-full rounded-lg px-3 py-3 text-left transition hover:bg-red-50 ${
                              clienteId === cliente.idCliente.toString()
                                ? "bg-red-50"
                                : ""
                            }`}
                          >
                            <p className="text-sm font-medium text-gray-800">
                              {cliente.nombre} {cliente.apellido}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              DNI: {cliente.dni} · CUIL: {cliente.cuil}
                            </p>
                          </button>
                        ))
                      ) : (
                        <p className="px-3 py-6 text-center text-sm text-gray-500">
                          No se encontraron clientes.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={abrirModalCliente}
                className="inline-flex items-center gap-2 text-sm font-medium text-red-700 hover:text-red-800"
              >
                <Plus size={17} />
                Registrar cliente nuevo
              </button>
            </div>
          </section>

          {/* MODAL CLIENTE */}
          <Modal
            isOpen={modalClienteAbierto}
            onClose={() => {
              if (!guardandoCliente) {
                setModalClienteAbierto(false);
              }
            }}
            title="Registrar nuevo cliente"
            description="Completá los datos para dar de alta al cliente."
            closeDisabled={guardandoCliente}
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Nombre *
                  </label>
                  <input
                    value={nuevoCliente.nombre}
                    onChange={(e) =>
                      actualizarCampoCliente("nombre", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                  />
                  {erroresCliente.nombre && (
                    <p className="mt-1 text-xs text-red-600">
                      {erroresCliente.nombre}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Apellido *
                  </label>
                  <input
                    value={nuevoCliente.apellido}
                    onChange={(e) =>
                      actualizarCampoCliente("apellido", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                  />
                  {erroresCliente.apellido && (
                    <p className="mt-1 text-xs text-red-600">
                      {erroresCliente.apellido}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    DNI *
                  </label>
                  <input
                    value={nuevoCliente.dni}
                    onChange={(e) =>
                      actualizarCampoCliente("dni", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                  />
                  {erroresCliente.dni && (
                    <p className="mt-1 text-xs text-red-600">
                      {erroresCliente.dni}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    CUIL *
                  </label>
                  <input
                    value={nuevoCliente.cuil}
                    onChange={(e) =>
                      actualizarCampoCliente("cuil", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                  />
                  {erroresCliente.cuil && (
                    <p className="mt-1 text-xs text-red-600">
                      {erroresCliente.cuil}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Teléfono *
                  </label>
                  <input
                    value={nuevoCliente.telefono}
                    onChange={(e) =>
                      actualizarCampoCliente("telefono", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                  />
                  {erroresCliente.telefono && (
                    <p className="mt-1 text-xs text-red-600">
                      {erroresCliente.telefono}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Localidad *
                  </label>
                  <input
                    value={nuevoCliente.localidad}
                    onChange={(e) =>
                      actualizarCampoCliente("localidad", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                  />
                  {erroresCliente.localidad && (
                    <p className="mt-1 text-xs text-red-600">
                      {erroresCliente.localidad}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Domicilio *
                  </label>
                  <input
                    value={nuevoCliente.domicilio}
                    onChange={(e) =>
                      actualizarCampoCliente("domicilio", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                  />
                  {erroresCliente.domicilio && (
                    <p className="mt-1 text-xs text-red-600">
                      {erroresCliente.domicilio}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Código postal *
                  </label>
                  <input
                    type="number"
                    value={nuevoCliente.cp || ""}
                    onChange={(e) =>
                      actualizarCampoCliente("cp", Number(e.target.value))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                  />
                  {erroresCliente.cp && (
                    <p className="mt-1 text-xs text-red-600">
                      {erroresCliente.cp}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Estado civil *
                  </label>
                  <select
                    value={nuevoCliente.estadoCivil}
                    onChange={(e) =>
                      actualizarCampoCliente(
                        "estadoCivil",
                        Number(
                          e.target.value,
                        ) as CrearClienteDTO["estadoCivil"],
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-red-600"
                  >
                    <option value={EstadoCivil.Soltero}>Soltero</option>
                    <option value={EstadoCivil.Casado}>Casado</option>
                    <option value={EstadoCivil.Divorciado}>Divorciado</option>
                    <option value={EstadoCivil.Viudo}>Viudo</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Estado laboral *
                  </label>
                  <select
                    value={nuevoCliente.estadoLaboral}
                    onChange={(e) =>
                      actualizarCampoCliente(
                        "estadoLaboral",
                        Number(
                          e.target.value,
                        ) as CrearClienteDTO["estadoLaboral"],
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-red-600"
                  >
                    <option value={EstadoLaboral.Empleado}>Empleado</option>
                    <option value={EstadoLaboral.Desempleado}>
                      Desempleado
                    </option>
                    <option value={EstadoLaboral.Independiente}>
                      Independiente
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  disabled={guardandoCliente}
                  onClick={() => setModalClienteAbierto(false)}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  disabled={guardandoCliente}
                  onClick={registrarCliente}
                  className="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {guardandoCliente ? "Guardando..." : "Guardar cliente"}
                </button>
              </div>
            </div>
          </Modal>

          {/* MOTOCICLETA */}
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-red-50 p-2 text-red-700">
                <Bike size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-gray-800">2. Motocicleta</h2>
                <p className="text-sm text-gray-500">
                  Seleccioná el origen y la unidad que vas a vender.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Origen de la motocicleta
                </label>

                <select
                  value={origen}
                  onChange={(e) =>
                    cambiarOrigen(e.target.value as "proveedor" | "local")
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                >
                  <option value="proveedor">Stock de proveedor</option>
                  <option value="local">Stock local</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Motocicleta disponible
                </label>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectorMotoAbierto((abierto) => !abierto)
                    }
                    className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-3 text-left text-sm transition hover:border-gray-400 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-100"
                  >
                    <span
                      className={motoId ? "text-gray-800" : "text-gray-400"}
                    >
                      {motoId
                        ? `${nombreMoto}${
                            motoProveedorSeleccionada
                              ? ` - ${formatearMoneda(motoProveedorSeleccionada.precioReferencia)}`
                              : motoLocalSeleccionada
                                ? ` - ${motoLocalSeleccionada.anio}`
                                : ""
                          }`
                        : "Buscar o seleccionar motocicleta..."}
                    </span>

                    <span className="text-gray-400">
                      {selectorMotoAbierto ? "▲" : "▼"}
                    </span>
                  </button>

                  {selectorMotoAbierto && (
                    <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
                      <div className="border-b border-gray-100 p-3">
                        <SearchInput
                          value={busquedaMoto}
                          onChange={setBusquedaMoto}
                          placeholder="Buscar por marca o modelo..."
                        />
                      </div>

                      <div className="max-h-64 overflow-y-auto p-2">
                        {motosFiltradas.length > 0 ? (
                          motosFiltradas.map((moto) => {
                            const id =
                              origen === "proveedor"
                                ? (moto as StockProveedor).idStockProveedor
                                : (moto as StockLocal).idStockLocal;

                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => seleccionarMoto(id.toString())}
                                className={`w-full rounded-lg px-3 py-3 text-left transition hover:bg-red-50 ${
                                  motoId === id.toString() ? "bg-red-50" : ""
                                }`}
                              >
                                <p className="text-sm font-medium text-gray-800">
                                  {moto.marca} {moto.modelo}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                  {origen === "proveedor" ? (
                                    <>
                                      Proveedor:{" "}
                                      {proveedores.find(
                                        (p) =>
                                          p.idProveedor ===
                                          (moto as StockProveedor).idProveedor,
                                      )?.nombre ?? "Sin proveedor"}
                                      {" · "}
                                      Precio de referencia:{" "}
                                      {formatearMoneda(
                                        (moto as StockProveedor)
                                          .precioReferencia,
                                      )}
                                    </>
                                  ) : (
                                    `Año: ${(moto as StockLocal).anio} · Color: ${
                                      (moto as StockLocal).color
                                    }`
                                  )}
                                </p>
                              </button>
                            );
                          })
                        ) : (
                          <p className="px-3 py-6 text-center text-sm text-gray-500">
                            No se encontraron motocicletas.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {origen === "proveedor" && motosProveedor.length === 0 && (
                  <p className="mt-2 text-sm text-gray-500">
                    No hay modelos de proveedor cargados.
                  </p>
                )}

                {origen === "local" && motosLocales.length === 0 && (
                  <p className="mt-2 text-sm text-gray-500">
                    No hay motocicletas disponibles en el stock local.
                  </p>
                )}
              </div>
            </div>

            {motoId && (
              <div className="mt-5 rounded-lg border border-red-100 bg-red-50 p-4">
                <p className="text-sm text-red-800">Motocicleta seleccionada</p>

                <p className="mt-1 font-semibold text-gray-800">{nombreMoto}</p>

                {motoProveedorSeleccionada && (
                  <p className="mt-2 text-sm text-gray-600">
                    Precio de referencia:{" "}
                    <span className="font-semibold text-gray-800">
                      {formatearMoneda(
                        motoProveedorSeleccionada.precioReferencia,
                      )}
                    </span>
                    <p className="mt-1 text-sm text-gray-600">
                      Proveedor:{" "}
                      <span className="font-semibold text-gray-800">
                        {proveedores.find(
                          (p) =>
                            p.idProveedor ===
                            motoProveedorSeleccionada.idProveedor,
                        )?.nombre ?? "Sin proveedor"}
                      </span>
                    </p>
                  </p>
                )}

                {motoLocalSeleccionada && (
                  <p className="mt-2 text-sm text-gray-600">
                    Año: {motoLocalSeleccionada.anio} · Color:{" "}
                    {motoLocalSeleccionada.color}
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Precio de venta ($)
                </label>

                <input
                  type="number"
                  min="1"
                  value={montoVenta}
                  onChange={(e) => setMontoVenta(e.target.value)}
                  placeholder="Ingresá el precio de venta"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Fecha de venta
                </label>

                <input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>
          </section>

          {/* PAGOS */}
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-red-50 p-2 text-red-700">
                <Wallet size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-gray-800">
                  3. Pagos iniciales
                </h2>
                <p className="text-sm text-gray-500">
                  Registrá los pagos que realiza el cliente al momento de la
                  venta.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {pagos.map((pago, index) => (
                <div
                  key={pago.id}
                  className="grid grid-cols-1 items-end gap-3 rounded-lg border border-gray-200 p-4 md:grid-cols-[1fr_1fr_auto]"
                >
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Método de pago {index + 1}
                    </label>

                    <select
                      value={pago.metodo}
                      onChange={(e) =>
                        actualizarPago(pago.id, "metodo", e.target.value)
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-red-600"
                    >
                      <option value="Efectivo">Efectivo</option>
                      <option value="Transferencia bancaria">
                        Transferencia bancaria
                      </option>
                      <option value="Mercado Pago">Mercado Pago</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Otro">Otro</option>
                    </select>

                    {pago.metodo === "Otro" && (
                      <input
                        type="text"
                        value={pago.detalle}
                        onChange={(e) =>
                          actualizarPago(pago.id, "detalle", e.target.value)
                        }
                        placeholder="Especificá el método de pago"
                        className="mt-3 w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                      />
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Monto abonado ($)
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={pago.monto}
                      onChange={(e) =>
                        actualizarPago(pago.id, "monto", e.target.value)
                      }
                      placeholder="Ej: 1500000"
                      className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={pagos.length === 1}
                    onClick={() => eliminarPago(pago.id)}
                    className="flex h-11 items-center justify-center rounded-lg border border-gray-200 px-3 text-gray-500 transition hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-30"
                    title="Eliminar pago"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={agregarPago}
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-red-700 hover:text-red-800"
            >
              <Plus size={17} />
              Agregar otro pago
            </button>
          </section>
        </div>

        {/* COLUMNA DERECHA */}
        <aside className="min-w-0 space-y-6 lg:sticky lg:top-6">
          {/* RESUMEN */}
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 font-semibold text-gray-800">
              Resumen de la operación
            </h2>

            <div className="space-y-4">
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-gray-500">Motocicleta</span>
                <span className="text-right font-medium text-gray-800">
                  {nombreMoto || "Sin seleccionar"}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Total de la venta</span>
                <span className="font-semibold text-gray-800">
                  {formatearMoneda(total)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Total abonado</span>
                <span className="font-semibold text-green-700">
                  {formatearMoneda(totalAbonado)}
                </span>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-800">
                    Saldo pendiente
                  </span>
                  <span className="text-xl font-bold text-red-700">
                    {formatearMoneda(saldoPendiente)}
                  </span>
                </div>
              </div>

              {totalAbonado > total && (
                <p className="text-sm font-medium text-red-700">
                  El importe abonado supera el total de la venta.
                </p>
              )}
            </div>
          </section>

          {/* ACCIONES */}
          <div className="flex flex-col-reverse justify-end gap-3 pb-4 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate("/ventas")}
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={guardarVenta}
              disabled={guardandoVenta}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />
              {guardandoVenta ? "Guardando venta..." : "Guardar venta"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
