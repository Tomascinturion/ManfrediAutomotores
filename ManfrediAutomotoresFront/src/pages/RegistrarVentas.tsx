import { useMemo, useState } from "react";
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

type Cliente = {
  id: number;
  nombre: string;
  documento: string;
  telefono: string;
  direccion: string;
};

type Pago = {
  id: number;
  metodo: string;
  detalle: string;
  monto: string;
};

const clientesDisponibles: Cliente[] = [
  {
    id: 1,
    nombre: "Lucas Fernández",
    documento: "40.118.332",
    telefono: "",
    direccion: "",
  },
  {
    id: 2,
    nombre: "Sofía Rodríguez",
    documento: "38.221.450",
    telefono: "",
    direccion: "",
  },
  {
    id: 3,
    nombre: "Matías Gómez",
    documento: "42.115.890",
    telefono: "",
    direccion: "",
  },
  {
    id: 4,
    nombre: "Valentina Pereyra",
    documento: "39.550.120",
    telefono: "",
    direccion: "",
  },
];

const motosProveedor = [
  { id: 1, nombre: "Honda XR 150L", precio: 4850000 },
  { id: 2, nombre: "Bajaj Rouser NS 200", precio: 5120000 },
  { id: 3, nombre: "Royal Enfield Hunter 350", precio: 6950000 },
];

const motosLocales = [
  { id: 1, nombre: "Honda Wave 110 S - 2026", precio: 2690000 },
  { id: 2, nombre: "Yamaha XTZ 125 - 2025", precio: 4380000 },
];

const formatearMoneda = (valor: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);

export default function RegistrarVenta() {
  const navigate = useNavigate();

  // Clientes
  const [clientes, setClientes] = useState<Cliente[]>(clientesDisponibles);
  const [clienteId, setClienteId] = useState("");
  const [mostrarFormularioCliente, setMostrarFormularioCliente] =
    useState(false);

  const [nuevoCliente, setNuevoCliente] = useState({
    nombre: "",
    documento: "",
    telefono: "",
    direccion: "",
  });

  // Motocicleta
  const [origen, setOrigen] = useState("proveedor");
  const [motoId, setMotoId] = useState("");
  const [fecha, setFecha] = useState(() => {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
  });

  // Pagos
  const [pagos, setPagos] = useState<Pago[]>([
    {
      id: 1,
      metodo: "Transferencia bancaria",
      detalle: "",
      monto: "",
    },
  ]);

  const motosDisponibles =
    origen === "proveedor" ? motosProveedor : motosLocales;

  const motoSeleccionada = motosDisponibles.find(
    (moto) => moto.id.toString() === motoId,
  );

  const total = motoSeleccionada?.precio ?? 0;

  const totalAbonado = useMemo(
    () =>
      pagos.reduce(
        (acumulado, pago) => acumulado + (Number(pago.monto) || 0),
        0,
      ),
    [pagos],
  );

  const saldoPendiente = total - totalAbonado;

  // Cambiar origen de la motocicleta
  function cambiarOrigen(nuevoOrigen: string) {
    setOrigen(nuevoOrigen);
    setMotoId("");
  }

  // Registrar un cliente nuevo
  function registrarCliente() {
    const nombre = nuevoCliente.nombre.trim();
    const documento = nuevoCliente.documento.trim();

    if (!nombre) {
      alert("Ingresá el nombre del cliente.");
      return;
    }

    if (!documento) {
      alert("Ingresá el DNI del cliente.");
      return;
    }

    const documentoNormalizado = documento.replace(/\D/g, "");

    const documentoExistente = clientes.some(
      (cliente) =>
        cliente.documento.replace(/\D/g, "") === documentoNormalizado,
    );

    if (documentoExistente) {
      alert("Ya existe un cliente con ese DNI.");
      return;
    }

    const cliente: Cliente = {
      id: Math.max(0, ...clientes.map((c) => c.id)) + 1,
      ...nuevoCliente,
      nombre,
      documento,
    };

    setClientes((actuales) => [...actuales, cliente]);
    setClienteId(cliente.id.toString());

    setNuevoCliente({
      nombre: "",
      documento: "",
      telefono: "",
      direccion: "",
    });

    setMostrarFormularioCliente(false);
  }

  // Agregar un pago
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

  // Actualizar un pago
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

  // Eliminar un pago
  function eliminarPago(id: number) {
    setPagos((actuales) => actuales.filter((pago) => pago.id !== id));
  }

  // Validar y guardar la venta
  function guardarVenta() {
    if (!clienteId) {
      alert("Seleccioná un cliente.");
      return;
    }

    if (!motoId) {
      alert("Seleccioná una motocicleta.");
      return;
    }

    if (!fecha) {
      alert("Seleccioná la fecha de venta.");
      return;
    }

    if (pagos.some((pago) => Number(pago.monto) < 0)) {
      alert("Los importes de los pagos no pueden ser negativos.");
      return;
    }

    if (totalAbonado > total) {
      alert("El monto abonado no puede superar el total de la venta.");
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
      alert("Especificá cuál es el otro método de pago.");
      return;
    }

    alert("Formulario validado. Próximo paso: conectar con la API.");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Encabezado */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate("/ventas")}
          className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-gray-800">Registrar venta</h1>
          <p className="mt-1 text-sm text-gray-500">
            Cargá los datos de la nueva operación.
          </p>
        </div>
      </div>

      {/* Cliente */}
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

        {!mostrarFormularioCliente ? (
          <>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Cliente
              </label>

              <select
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
              >
                <option value="">Seleccionar cliente...</option>

                {clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nombre} - DNI {cliente.documento}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setMostrarFormularioCliente(true)}
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-red-700 hover:text-red-800"
            >
              <Plus size={17} />
              Registrar cliente nuevo
            </button>
          </>
        ) : (
          <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">Nuevo cliente</h3>

              <button
                type="button"
                onClick={() => setMostrarFormularioCliente(false)}
                className="text-sm text-gray-500 hover:text-gray-800"
              >
                Cancelar
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nombre y apellido *
                </label>

                <input
                  type="text"
                  value={nuevoCliente.nombre}
                  onChange={(e) =>
                    setNuevoCliente({
                      ...nuevoCliente,
                      nombre: e.target.value,
                    })
                  }
                  placeholder="Ej: Juan Pérez"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  DNI *
                </label>

                <input
                  type="text"
                  value={nuevoCliente.documento}
                  onChange={(e) =>
                    setNuevoCliente({
                      ...nuevoCliente,
                      documento: e.target.value,
                    })
                  }
                  placeholder="Ej: 40118332"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Teléfono
                </label>

                <input
                  type="text"
                  value={nuevoCliente.telefono}
                  onChange={(e) =>
                    setNuevoCliente({
                      ...nuevoCliente,
                      telefono: e.target.value,
                    })
                  }
                  placeholder="Ej: 3493 123456"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Dirección
                </label>

                <input
                  type="text"
                  value={nuevoCliente.direccion}
                  onChange={(e) =>
                    setNuevoCliente({
                      ...nuevoCliente,
                      direccion: e.target.value,
                    })
                  }
                  placeholder="Dirección del cliente"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={registrarCliente}
                className="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800"
              >
                Guardar y seleccionar cliente
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Motocicleta */}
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
              onChange={(e) => cambiarOrigen(e.target.value)}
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

            <select
              value={motoId}
              onChange={(e) => setMotoId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
            >
              <option value="">Seleccionar motocicleta...</option>

              {motosDisponibles.map((moto) => (
                <option key={moto.id} value={moto.id}>
                  {moto.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        {motoSeleccionada && (
          <div className="mt-5 rounded-lg border border-red-100 bg-red-50 p-4">
            <p className="text-sm text-red-800">Motocicleta seleccionada</p>

            <p className="mt-1 font-semibold text-gray-800">
              {motoSeleccionada.nombre}
            </p>

            <p className="mt-2 text-sm text-gray-600">
              Precio de referencia:{" "}
              <span className="font-semibold text-gray-800">
                {formatearMoneda(motoSeleccionada.precio)}
              </span>
            </p>
          </div>
        )}

        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Fecha de venta
          </label>

          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 md:w-1/2"
          />
        </div>
      </section>

      {/* Pagos */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-red-50 p-2 text-red-700">
            <Wallet size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-800">3. Pagos iniciales</h2>
            <p className="text-sm text-gray-500">
              Registrá los pagos que realiza el cliente al momento de la venta.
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

      {/* Resumen */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 font-semibold text-gray-800">
          Resumen de la operación
        </h2>

        <div className="space-y-4">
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

      {/* Acciones */}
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
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800"
        >
          <Save size={18} />
          Guardar venta
        </button>
      </div>
    </div>
  );
}
