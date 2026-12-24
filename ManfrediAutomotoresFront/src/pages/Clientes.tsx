import {
  useEffect,
  useMemo,
  useState,
  useCallback,
  type FormEvent,
} from "react";

import { Pencil, Save } from "lucide-react";
import axios from "axios";

import {
  validarCampoCliente,
  validarCliente,
  type ErroresCliente,
} from "@/utils/validacionesClientes";

import { obtenerClientes, modificarCliente } from "@/services/clienteService";

import {
  type Cliente,
  type ModificarClienteDTO,
  EstadoCivil,
  EstadoLaboral,
} from "@/types/cliente";

import SearchInput from "@/components/common/SearchInput";
import PageHeader from "@/components/common/PageHeader";
import Modal from "@/components/common/Modal";
import DataTable, { type DataTableColumn } from "@/components/common/DataTable";
import { notificar } from "@/components/common/Notificaciones";

export default function Clientes() {
  // --------------------------------------------------
  // ESTADOS
  // --------------------------------------------------

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [busqueda, setBusqueda] = useState("");

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [clienteSeleccionado, setClienteSeleccionado] =
    useState<Cliente | null>(null);

  const [formulario, setFormulario] = useState<ModificarClienteDTO>({
    nombre: "",
    apellido: "",
    telefono: "",
    dni: "",
    cuil: "",
    localidad: "",
    domicilio: "",
    cp: 1000,
    estadoCivil: EstadoCivil.Soltero,
    estadoLaboral: EstadoLaboral.Empleado,
  });

  const [errores, setErrores] = useState<ErroresCliente>({});

  const [camposTocados, setCamposTocados] = useState<
    Partial<Record<keyof ModificarClienteDTO, boolean>>
  >({});

  const [guardando, setGuardando] = useState(false);
  const [mensajeError, setMensajeError] = useState("");

  // --------------------------------------------------
  // CARGAR CLIENTES
  // --------------------------------------------------

  const cargarClientes = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await obtenerClientes();

      setClientes(datos);
    } catch {
      setError("No se pudieron cargar los clientes. Intentá nuevamente.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      try {
        setError("");

        const datos = await obtenerClientes();

        if (activo) {
          setClientes(datos);
        }
      } catch {
        if (activo) {
          const mensaje =
            "No se pudieron cargar los clientes. Intentá nuevamente.";

          setError(mensaje);
          notificar.error("Error al cargar clientes", mensaje);
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargar();

    return () => {
      activo = false;
    };
  }, []);

  // --------------------------------------------------
  // FILTRAR CLIENTES
  // --------------------------------------------------

  const clientesFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    if (!termino) {
      return clientes;
    }

    return clientes.filter((cliente) => {
      const nombreCompleto =
        `${cliente.nombre} ${cliente.apellido}`.toLowerCase();

      return nombreCompleto.includes(termino) || cliente.dni.includes(termino);
    });
  }, [clientes, busqueda]);

  // --------------------------------------------------
  // EDICIÓN DE CLIENTES
  // --------------------------------------------------

  function abrirEdicion(cliente: Cliente) {
    setClienteSeleccionado(cliente);

    setFormulario({
      nombre: cliente.nombre,
      apellido: cliente.apellido,
      telefono: cliente.telefono,
      dni: cliente.dni,
      cuil: cliente.cuil,
      localidad: cliente.localidad,
      domicilio: cliente.domicilio,
      cp: cliente.cp,
      estadoCivil: cliente.estadoCivil,
      estadoLaboral: cliente.estadoLaboral,
    });

    setErrores({});
    setCamposTocados({});
    setMensajeError("");
  }

  function cerrarEdicion() {
    if (guardando) return;

    setClienteSeleccionado(null);
    setErrores({});
    setCamposTocados({});
    setMensajeError("");
  }

  // --------------------------------------------------
  // ACTUALIZAR CAMPOS
  // --------------------------------------------------

  function actualizarCampo(
    campo: keyof ModificarClienteDTO,
    valor: string | number,
  ) {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
    }));

    // Si el usuario ya salió del campo anteriormente,
    // volvemos a validar mientras escribe.
    if (camposTocados[campo]) {
      setErrores((actual) => ({
        ...actual,
        [campo]: validarCampoCliente(campo, valor),
      }));
    }

    // Si corrige algún dato, limpiamos el error general.
    setMensajeError("");
  }

  function validarAlSalir(campo: keyof ModificarClienteDTO) {
    setCamposTocados((actual) => ({
      ...actual,
      [campo]: true,
    }));

    setErrores((actual) => ({
      ...actual,
      [campo]: validarCampoCliente(campo, formulario[campo]),
    }));
  }

  // --------------------------------------------------
  // MOSTRAR ERRORES
  // --------------------------------------------------

  function mostrarError(campo: keyof ModificarClienteDTO) {
    const mensaje = errores[campo];

    if (!mensaje) return null;

    return (
      <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
        <span>{mensaje}</span>
      </p>
    );
  }

  function clasesCampo(campo: keyof ModificarClienteDTO) {
    return `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 ${
      errores[campo]
        ? "border-red-500 focus:border-red-600 focus:ring-red-100"
        : "border-gray-300 focus:border-red-600 focus:ring-red-100"
    }`;
  }

  // --------------------------------------------------
  // GUARDAR MODIFICACIONES
  // --------------------------------------------------

  async function guardarCambios(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!clienteSeleccionado || guardando) {
      return;
    }

    // Validamos todos los campos antes de enviar al backend.
    const nuevosErrores = validarCliente(formulario);

    setErrores(nuevosErrores);

    // Marcamos todos los campos como tocados para mostrar
    // los errores que todavía no se habían visualizado.
    setCamposTocados({
      nombre: true,
      apellido: true,
      telefono: true,
      dni: true,
      cuil: true,
      localidad: true,
      domicilio: true,
      cp: true,
      estadoCivil: true,
      estadoLaboral: true,
    });

    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    try {
      setGuardando(true);
      setMensajeError("");

      await modificarCliente(clienteSeleccionado.idCliente, formulario);

      notificar.exito(
        "Cliente actualizado correctamente",
        `${formulario.nombre} ${formulario.apellido}`,
      );

      // Cerramos el modal y actualizamos el listado.
      setClienteSeleccionado(null);
      setErrores({});
      setCamposTocados({});

      await cargarClientes();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const respuesta = error.response?.data;

        if (respuesta?.mensaje) {
          setMensajeError(respuesta.mensaje);
        } else if (respuesta?.errors) {
          const erroresServidor = Object.values(
            respuesta.errors as Record<string, string[]>,
          )
            .flat()
            .join(" ");

          setMensajeError(
            erroresServidor || "Hay datos que no cumplen las validaciones.",
          );
        } else if (error.response?.status === 400) {
          setMensajeError("Los datos enviados no son válidos.");
        } else if (error.response?.status === 401) {
          setMensajeError("Tu sesión expiró. Volvé a iniciar sesión.");
        } else if (error.response?.status === 403) {
          setMensajeError("No tenés permisos para modificar este cliente.");
        } else if (error.response?.status === 404) {
          setMensajeError("No se encontró el cliente que intentás modificar.");
        } else if (error.response?.status && error.response.status >= 500) {
          setMensajeError("Ocurrió un error interno en el servidor.");
        } else {
          setMensajeError("No se pudieron guardar los cambios.");
        }
      } else {
        setMensajeError("Ocurrió un error inesperado.");
      }

      // Nueva notificación
      notificar.error("No se pudieron guardar los cambios");
    } finally {
      setGuardando(false);
    }
  }

  // --------------------------------------------------
  // RENDERIZADO
  // --------------------------------------------------

  const columnas: DataTableColumn<Cliente>[] = [
    {
      header: "Nombre y apellido",
      accessor: (cliente) => (
        <span className="font-medium text-gray-800">
          {cliente.nombre} {cliente.apellido}
        </span>
      ),
    },
    {
      header: "DNI",
      accessor: (cliente) => cliente.dni,
    },
    {
      header: "Teléfono",
      accessor: (cliente) => cliente.telefono,
    },
    {
      header: "Localidad",
      accessor: (cliente) => cliente.localidad,
    },
    {
      header: "Acción",
      headerClassName: "text-center",
      className: "text-center",
      accessor: (cliente) => (
        <button
          type="button"
          title="Editar cliente"
          onClick={() => abrirEdicion(cliente)}
          className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-700"
        >
          <Pencil size={18} />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* ENCABEZADO */}

      <PageHeader
        title="Clientes"
        description="Administración y consulta de clientes registrados."
      />

      {/* BUSCADOR */}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Buscar cliente
        </label>

        <SearchInput
          value={busqueda}
          onChange={setBusqueda}
          placeholder="Buscar por nombre, apellido o DNI..."
        />
      </div>

      {/* LISTADO */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800">Listado de clientes</h2>

          <p className="mt-1 text-sm text-gray-500">
            {clientesFiltrados.length} clientes encontrados
          </p>
        </div>

        {error ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={cargarClientes}
              className="mt-3 text-sm font-semibold text-red-700 hover:text-red-800"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <DataTable
            columns={columnas}
            data={clientesFiltrados}
            getRowKey={(cliente) => cliente.idCliente}
            loading={cargando}
            emptyMessage="No se encontraron clientes."
          />
        )}
      </div>

      {/* MODAL DE EDICIÓN */}

      <Modal
        isOpen={clienteSeleccionado !== null}
        onClose={cerrarEdicion}
        title="Editar cliente"
        description="Modificá los datos del cliente seleccionado."
        closeDisabled={guardando}
      >
        <form onSubmit={guardarCambios} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* NOMBRE */}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Nombre
              </label>

              <input
                value={formulario.nombre}
                maxLength={100}
                onChange={(e) => actualizarCampo("nombre", e.target.value)}
                onBlur={() => validarAlSalir("nombre")}
                className={clasesCampo("nombre")}
              />

              {mostrarError("nombre")}
            </div>

            {/* APELLIDO */}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Apellido
              </label>

              <input
                value={formulario.apellido}
                maxLength={100}
                onChange={(e) => actualizarCampo("apellido", e.target.value)}
                onBlur={() => validarAlSalir("apellido")}
                className={clasesCampo("apellido")}
              />

              {mostrarError("apellido")}
            </div>

            {/* DNI */}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                DNI
              </label>

              <input
                value={formulario.dni}
                inputMode="numeric"
                maxLength={8}
                onChange={(e) => actualizarCampo("dni", e.target.value)}
                onBlur={() => validarAlSalir("dni")}
                className={clasesCampo("dni")}
              />

              {mostrarError("dni")}
            </div>

            {/* CUIL */}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                CUIL
              </label>

              <input
                value={formulario.cuil}
                inputMode="numeric"
                maxLength={11}
                onChange={(e) => actualizarCampo("cuil", e.target.value)}
                onBlur={() => validarAlSalir("cuil")}
                className={clasesCampo("cuil")}
              />

              {mostrarError("cuil")}
            </div>

            {/* TELÉFONO */}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Teléfono
              </label>

              <input
                value={formulario.telefono}
                maxLength={20}
                onChange={(e) => actualizarCampo("telefono", e.target.value)}
                onBlur={() => validarAlSalir("telefono")}
                className={clasesCampo("telefono")}
              />

              {mostrarError("telefono")}
            </div>

            {/* LOCALIDAD */}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Localidad
              </label>

              <input
                value={formulario.localidad}
                maxLength={100}
                onChange={(e) => actualizarCampo("localidad", e.target.value)}
                onBlur={() => validarAlSalir("localidad")}
                className={clasesCampo("localidad")}
              />

              {mostrarError("localidad")}
            </div>

            {/* DOMICILIO */}

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Domicilio
              </label>

              <input
                value={formulario.domicilio}
                maxLength={150}
                onChange={(e) => actualizarCampo("domicilio", e.target.value)}
                onBlur={() => validarAlSalir("domicilio")}
                className={clasesCampo("domicilio")}
              />

              {mostrarError("domicilio")}
            </div>

            {/* CÓDIGO POSTAL */}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Código postal
              </label>

              <input
                type="number"
                value={formulario.cp === 0 ? "" : formulario.cp}
                onChange={(e) => {
                  const valor = e.target.value;

                  actualizarCampo(
                    "cp",
                    valor === "" || Number(valor) === 0 ? 0 : Number(valor),
                  );
                }}
                onBlur={() => validarAlSalir("cp")}
                className={clasesCampo("cp")}
              />

              {mostrarError("cp")}
            </div>

            {/* ESTADO CIVIL */}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Estado civil
              </label>

              <select
                value={formulario.estadoCivil}
                onChange={(e) =>
                  actualizarCampo("estadoCivil", Number(e.target.value))
                }
                onBlur={() => validarAlSalir("estadoCivil")}
                className={clasesCampo("estadoCivil")}
              >
                {Object.entries(EstadoCivil).map(([nombre, valor]) => (
                  <option key={nombre} value={valor}>
                    {nombre}
                  </option>
                ))}
              </select>

              {mostrarError("estadoCivil")}
            </div>

            {/* ESTADO LABORAL */}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Estado laboral
              </label>

              <select
                value={formulario.estadoLaboral}
                onChange={(e) =>
                  actualizarCampo("estadoLaboral", Number(e.target.value))
                }
                onBlur={() => validarAlSalir("estadoLaboral")}
                className={clasesCampo("estadoLaboral")}
              >
                {Object.entries(EstadoLaboral).map(([nombre, valor]) => (
                  <option key={nombre} value={valor}>
                    {nombre}
                  </option>
                ))}
              </select>

              {mostrarError("estadoLaboral")}
            </div>
          </div>

          {/* ERROR GENERAL DEL BACKEND */}

          {mensajeError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="text-sm text-red-700">{mensajeError}</p>
            </div>
          )}

          {/* BOTONES */}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={cerrarEdicion}
              disabled={guardando}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />

              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
