import { useEffect, useMemo, useState } from "react";
import { Pencil, Trash2, Plus, ChevronDown, ChevronRight } from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import SearchInput from "@/components/common/SearchInput";
import Modal from "@/components/common/Modal";
import DataTable from "@/components/common/DataTable";
import ConfirmacionModal from "@/components/common/ConfirmacionModal";
import { notificar } from "@/components/common/Notificaciones";

import {
  obtenerProveedores,
  crearProveedor,
  modificarProveedor,
  eliminarProveedor,
} from "@/services/proveedorService";

import {
  obtenerStockProveedor,
  agregarMotoCatalogo,
  modificarMotoCatalogo,
  eliminarMotoCatalogo,
} from "@/services/stockService";

import type { Proveedor, CrearProveedorDTO } from "@/types/proveedor";
import type { StockProveedor, AgregarCatalogoDTO } from "@/types/stock";

type TipoModal = "proveedor" | "moto";

type Confirmacion = {
  tipo: "proveedor" | "moto";
  proveedor?: Proveedor;
  moto?: StockProveedor;
};

async function cargarDatosProveedores() {
  const [proveedores, catalogo] = await Promise.all([
    obtenerProveedores(),
    obtenerStockProveedor(),
  ]);

  return { proveedores, catalogo };
}

function obtenerMensajeError(
  error: unknown,
  mensajePredeterminado: string,
): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const respuesta = error.response;

    if (
      typeof respuesta === "object" &&
      respuesta !== null &&
      "data" in respuesta
    ) {
      const data = respuesta.data;

      if (
        typeof data === "object" &&
        data !== null &&
        "mensaje" in data &&
        typeof data.mensaje === "string"
      ) {
        return data.mensaje;
      }
    }
  }

  return mensajePredeterminado;
}

export default function Proveedores() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [catalogo, setCatalogo] = useState<StockProveedor[]>([]);

  const [busqueda, setBusqueda] = useState("");
  const [proveedoresAbiertos, setProveedoresAbiertos] = useState<number[]>([]);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [tipoModal, setTipoModal] = useState<TipoModal>("proveedor");

  const [idProveedorSeleccionado, setIdProveedorSeleccionado] = useState<
    number | null
  >(null);

  const [idMotoSeleccionada, setIdMotoSeleccionada] = useState<number | null>(
    null,
  );

  const [nombre, setNombre] = useState("");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [precioLista, setPrecioLista] = useState("");
  const [precioReferencia, setPrecioReferencia] = useState("");

  const [error, setError] = useState("");
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null);

  async function cargarDatos() {
    try {
      setCargando(true);

      const datos = await cargarDatosProveedores();

      setProveedores(datos.proveedores);
      setCatalogo(datos.catalogo);
    } catch (error: unknown) {
      console.error("Error al cargar proveedores:", error);

      notificar.error(
        "Error al cargar los datos",
        obtenerMensajeError(
          error,
          "No se pudieron cargar los proveedores y sus catálogos.",
        ),
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    let activo = true;

    async function iniciarCarga() {
      try {
        const datos = await cargarDatosProveedores();

        if (activo) {
          setProveedores(datos.proveedores);
          setCatalogo(datos.catalogo);
        }
      } catch (error: unknown) {
        console.error("Error al cargar proveedores:", error);

        if (activo) {
          notificar.error(
            "Error al cargar los datos",
            obtenerMensajeError(
              error,
              "No se pudieron cargar los proveedores y sus catálogos.",
            ),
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

  const proveedoresFiltrados = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    if (!texto) return proveedores;

    return proveedores.filter((proveedor) => {
      const coincideNombre = proveedor.nombre.toLowerCase().includes(texto);

      const coincideMoto = catalogo.some(
        (moto) =>
          moto.idProveedor === proveedor.idProveedor &&
          (moto.marca.toLowerCase().includes(texto) ||
            moto.modelo.toLowerCase().includes(texto)),
      );

      return coincideNombre || coincideMoto;
    });
  }, [proveedores, catalogo, busqueda]);

  function obtenerMotos(idProveedor: number) {
    return catalogo.filter((moto) => moto.idProveedor === idProveedor);
  }

  function alternarProveedor(id: number) {
    setProveedoresAbiertos((actuales) =>
      actuales.includes(id)
        ? actuales.filter((item) => item !== id)
        : [...actuales, id],
    );
  }

  function abrirModalProveedor(proveedor?: Proveedor) {
    setTipoModal("proveedor");
    setIdProveedorSeleccionado(proveedor?.idProveedor ?? null);
    setNombre(proveedor?.nombre ?? "");
    setError("");
    setModalAbierto(true);
  }

  function abrirModalMoto(idProveedor: number, moto?: StockProveedor) {
    setTipoModal("moto");
    setIdProveedorSeleccionado(idProveedor);
    setIdMotoSeleccionada(moto?.idStockProveedor ?? null);

    setMarca(moto?.marca ?? "");
    setModelo(moto?.modelo ?? "");
    setPrecioLista(moto?.precioLista.toString() ?? "");
    setPrecioReferencia(moto?.precioReferencia.toString() ?? "");

    setError("");
    setModalAbierto(true);
  }

  function cerrarModal() {
    if (guardando) return;

    setModalAbierto(false);
    setError("");
  }

  async function guardarProveedor() {
    const datos: CrearProveedorDTO = {
      nombre: nombre.trim(),
    };

    if (!datos.nombre) {
      setError("Ingresá el nombre del proveedor.");
      return;
    }

    try {
      setGuardando(true);
      setError("");

      const esEdicion = idProveedorSeleccionado !== null;

      if (esEdicion) {
        await modificarProveedor(idProveedorSeleccionado, datos);
      } else {
        await crearProveedor(datos);
      }

      setModalAbierto(false);

      notificar.exito(
        esEdicion ? "Proveedor actualizado" : "Proveedor creado",
        "Los datos del proveedor se guardaron correctamente.",
      );

      await cargarDatos();
    } catch (error: unknown) {
      console.error("Error al guardar proveedor:", error);

      notificar.error(
        "No se pudo guardar el proveedor",
        obtenerMensajeError(error, "Ocurrió un error al guardar el proveedor."),
      );
    } finally {
      setGuardando(false);
    }
  }

  async function guardarMoto() {
    if (idProveedorSeleccionado === null) return;

    const lista = Number(precioLista);
    const referencia = Number(precioReferencia);

    if (!marca.trim() || !modelo.trim()) {
      setError("Completá la marca y el modelo.");
      return;
    }

    if (
      !Number.isFinite(lista) ||
      lista <= 0 ||
      !Number.isFinite(referencia) ||
      referencia <= 0
    ) {
      setError("Los precios deben ser mayores a cero.");
      return;
    }

    const datos: AgregarCatalogoDTO = {
      idProveedor: idProveedorSeleccionado,
      marca: marca.trim(),
      modelo: modelo.trim(),
      precioLista: lista,
      precioReferencia: referencia,
    };

    try {
      setGuardando(true);
      setError("");

      const esEdicion = idMotoSeleccionada !== null;

      if (esEdicion) {
        await modificarMotoCatalogo(idMotoSeleccionada, datos);
      } else {
        await agregarMotoCatalogo(datos);
      }

      setModalAbierto(false);

      if (!proveedoresAbiertos.includes(idProveedorSeleccionado)) {
        setProveedoresAbiertos((actuales) => [
          ...actuales,
          idProveedorSeleccionado,
        ]);
      }

      notificar.exito(
        esEdicion ? "Modelo actualizado" : "Modelo agregado",
        "El catálogo se actualizó correctamente.",
      );

      await cargarDatos();
    } catch (error: unknown) {
      console.error("Error al guardar modelo:", error);

      notificar.error(
        "No se pudo guardar el modelo",
        obtenerMensajeError(
          error,
          "Ocurrió un error al guardar la moto en el catálogo.",
        ),
      );
    } finally {
      setGuardando(false);
    }
  }

  async function guardar() {
    if (tipoModal === "proveedor") {
      await guardarProveedor();
    } else {
      await guardarMoto();
    }
  }

  function solicitarEliminarProveedor(proveedor: Proveedor) {
    const tieneMotos = obtenerMotos(proveedor.idProveedor).length > 0;

    if (tieneMotos) {
      notificar.advertencia(
        "No se puede eliminar el proveedor",
        "Primero tenés que eliminar los modelos de su catálogo.",
      );
      return;
    }

    setConfirmacion({
      tipo: "proveedor",
      proveedor,
    });
  }

  function solicitarEliminarMoto(moto: StockProveedor) {
    setConfirmacion({
      tipo: "moto",
      moto,
    });
  }

  function cerrarConfirmacion() {
    if (eliminando) return;

    setConfirmacion(null);
  }

  async function confirmarEliminacion() {
    if (!confirmacion) return;

    try {
      setEliminando(true);

      if (confirmacion.tipo === "proveedor" && confirmacion.proveedor) {
        await eliminarProveedor(confirmacion.proveedor.idProveedor);

        notificar.exito(
          "Proveedor eliminado",
          "El proveedor se eliminó correctamente.",
        );
      } else if (confirmacion.tipo === "moto" && confirmacion.moto) {
        await eliminarMotoCatalogo(confirmacion.moto.idStockProveedor);

        notificar.exito(
          "Modelo eliminado",
          "La moto se eliminó correctamente del catálogo.",
        );
      }

      setConfirmacion(null);
      await cargarDatos();
    } catch (error: unknown) {
      console.error("Error al eliminar:", error);

      const mensajePredeterminado =
        confirmacion.tipo === "proveedor"
          ? "No se pudo eliminar el proveedor. Puede tener compras asociadas."
          : "No se pudo eliminar el modelo. Puede tener ventas o compras registradas.";

      notificar.error(
        "No se pudo eliminar",
        obtenerMensajeError(error, mensajePredeterminado),
      );
    } finally {
      setEliminando(false);
    }
  }

  const columnas = [
    {
      header: "Marca",
      accessor: (moto: StockProveedor) => (
        <span className="font-medium text-gray-900">{moto.marca}</span>
      ),
    },
    {
      header: "Modelo",
      accessor: (moto: StockProveedor) => moto.modelo,
    },
    {
      header: "Precio lista",
      accessor: (moto: StockProveedor) =>
        `$ ${moto.precioLista.toLocaleString("es-AR")}`,
    },
    {
      header: "Precio referencia",
      accessor: (moto: StockProveedor) =>
        `$ ${moto.precioReferencia.toLocaleString("es-AR")}`,
    },
    {
      header: "Acciones",
      accessor: (moto: StockProveedor) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => abrirModalMoto(moto.idProveedor, moto)}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
            title="Editar moto"
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            onClick={() => solicitarEliminarMoto(moto)}
            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
            title="Eliminar moto"
          >
            <Trash2 size={17} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Proveedores"
        description="Administración de proveedores y sus respectivos catálogos de motos."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-md">
          <SearchInput
            value={busqueda}
            onChange={setBusqueda}
            placeholder="Buscar proveedor, marca o modelo..."
          />
        </div>

        <button
          type="button"
          onClick={() => abrirModalProveedor()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-900"
        >
          <Plus size={18} />
          Agregar proveedor
        </button>
      </div>

      {cargando ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-500">
          Cargando proveedores...
        </div>
      ) : proveedoresFiltrados.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-500">
          No se encontraron proveedores.
        </div>
      ) : (
        <div className="space-y-3">
          {proveedoresFiltrados.map((proveedor) => {
            const abierto =
              proveedoresAbiertos.includes(proveedor.idProveedor) ||
              busqueda.trim().length > 0;

            const textoBusqueda = busqueda.trim().toLowerCase();

            const coincideNombreProveedor = proveedor.nombre
              .toLowerCase()
              .includes(textoBusqueda);

            const todasLasMotos = obtenerMotos(proveedor.idProveedor);

            // Si buscamos por nombre de proveedor, mostramos todo su catálogo.
            // Si buscamos por marca o modelo, mostramos solamente las coincidencias.
            const motos =
              !textoBusqueda || coincideNombreProveedor
                ? todasLasMotos
                : todasLasMotos.filter(
                    (moto) =>
                      moto.marca.toLowerCase().includes(textoBusqueda) ||
                      moto.modelo.toLowerCase().includes(textoBusqueda),
                  );

            return (
              <div
                key={proveedor.idProveedor}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 p-4 sm:px-5">
                  <button
                    type="button"
                    onClick={() => alternarProveedor(proveedor.idProveedor)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="text-gray-500">
                      {abierto ? (
                        <ChevronDown size={20} />
                      ) : (
                        <ChevronRight size={20} />
                      )}
                    </span>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-gray-900">
                        {proveedor.nombre}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {motos.length}{" "}
                        {motos.length === 1 ? "modelo" : "modelos"} en catálogo
                        {textoBusqueda && !coincideNombreProveedor
                          ? " encontrados"
                          : " en catálogo"}
                      </p>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => abrirModalProveedor(proveedor)}
                      className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                      title="Editar proveedor"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => solicitarEliminarProveedor(proveedor)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      title="Eliminar proveedor"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                {abierto && (
                  <div className="border-t border-gray-100 bg-gray-50/60 p-4 sm:p-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h4 className="text-sm font-semibold text-gray-700">
                        Catálogo de motos
                      </h4>

                      <button
                        type="button"
                        onClick={() => abrirModalMoto(proveedor.idProveedor)}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-900"
                      >
                        <Plus size={16} />
                        Agregar moto
                      </button>
                    </div>

                    <DataTable
                      columns={columnas}
                      data={motos}
                      getRowKey={(moto) => moto.idStockProveedor}
                      loading={false}
                      emptyMessage="Este proveedor todavía no tiene motos en su catálogo."
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalAbierto}
        onClose={cerrarModal}
        closeDisabled={guardando}
        title={
          tipoModal === "proveedor"
            ? idProveedorSeleccionado
              ? "Editar proveedor"
              : "Nuevo proveedor"
            : idMotoSeleccionada
              ? "Editar moto del catálogo"
              : "Agregar moto al catálogo"
        }
        description={
          tipoModal === "proveedor"
            ? "Completá el nombre del proveedor."
            : "Ingresá los datos del modelo y sus precios."
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            guardar();
          }}
          className="space-y-4"
        >
          {tipoModal === "proveedor" ? (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Nombre del proveedor
              </label>

              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Honda Argentina"
                autoFocus
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-800 focus:ring-2 focus:ring-red-800/10"
              />
            </div>
          ) : (
            <>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Marca
                </label>

                <input
                  type="text"
                  value={marca}
                  onChange={(e) => setMarca(e.target.value)}
                  placeholder="Ej: Honda"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-800 focus:ring-2 focus:ring-red-800/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Modelo
                </label>

                <input
                  type="text"
                  value={modelo}
                  onChange={(e) => setModelo(e.target.value)}
                  placeholder="Ej: CB 300F"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-800 focus:ring-2 focus:ring-red-800/10"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Precio de lista
                  </label>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={precioLista}
                    onChange={(e) => setPrecioLista(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-800 focus:ring-2 focus:ring-red-800/10"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Precio de referencia
                  </label>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={precioReferencia}
                    onChange={(e) => setPrecioReferencia(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-800 focus:ring-2 focus:ring-red-800/10"
                  />
                </div>
              </div>
            </>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={cerrarModal}
              disabled={guardando}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={guardando}
              className="rounded-lg bg-red-800 px-4 py-2 text-sm font-medium text-white hover:bg-red-900 disabled:opacity-50"
            >
              {guardando ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmacionModal
        isOpen={confirmacion !== null}
        onClose={cerrarConfirmacion}
        onConfirm={confirmarEliminacion}
        isLoading={eliminando}
        title={
          confirmacion?.tipo === "proveedor"
            ? "¿Eliminar proveedor?"
            : "¿Eliminar modelo?"
        }
        description={
          confirmacion?.tipo === "proveedor"
            ? `¿Estás seguro de que querés eliminar a ${confirmacion.proveedor?.nombre}? Esta acción no se puede deshacer.`
            : `¿Estás seguro de que querés eliminar ${confirmacion?.moto?.marca} ${confirmacion?.moto?.modelo} del catálogo?`
        }
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
}
