import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bike,
  CalendarDays,
  Plus,
  Save,
  ShoppingCart,
  Trash2,
} from "lucide-react";

import { obtenerProveedores } from "@/services/proveedorService";
import {
  agregarCompra,
  modificarCompra,
  obtenerCompraPorId,
} from "@/services/compraService";
import { notificar } from "@/components/common/Notificaciones";

import type { Proveedor } from "@/types/proveedor";
import type {
  Compra,
  AgregarDetalleCompraDTO,
  ModificarDetalleCompraDTO,
} from "@/types/compra";
import { obtenerStockProveedor } from "@/services/stockService";
import type { StockProveedor } from "@/types/stock";
type TipoOrigen = "proveedor" | "particular";

interface MotoFormulario {
  id: number;
  idDetalleCompra: number | null;
  idStockProveedor: number | null;
  marca: string;
  modelo: string;
  anio: string;
  kilometraje: string;
  color: string;
  cantidad: string;
  precioUnitario: string;
  paraStockLocal: boolean;
}

const nuevaMoto = (id: number): MotoFormulario => ({
  id,
  idDetalleCompra: null,
  idStockProveedor: null,
  marca: "",
  modelo: "",
  anio: new Date().getFullYear().toString(),
  kilometraje: "0",
  color: "",
  cantidad: "1",
  precioUnitario: "",
  paraStockLocal: true,
});

const formatoMoneda = (monto: number) =>
  monto.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 2,
  });

const fechaActual = () => {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
};

const obtenerFechaInput = (fecha: string) => {
  if (!fecha) return fechaActual();

  // Evita que la conversión UTC cambie el día mostrado en el formulario.
  return fecha.substring(0, 10);
};

const clasesInput =
  "h-10 w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-red-700 focus:ring-2 focus:ring-red-100";

const clasesLabel = "mb-1.5 block text-xs font-medium text-gray-600";

export default function RegistrarCompra() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const modoEdicion = Boolean(id);
  const idCompra = Number(id);
  const [motosCatalogo, setMotosCatalogo] = useState<StockProveedor[]>([]);
  const [tipoOrigen, setTipoOrigen] = useState<TipoOrigen>("proveedor");
  const [idProveedor, setIdProveedor] = useState("");
  const [fechaCompra, setFechaCompra] = useState(fechaActual());
  const [motivoModificacion, setMotivoModificacion] = useState("");

  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [cargando, setCargando] = useState(true);
  const [cargandoCompra, setCargandoCompra] = useState(modoEdicion);

  const [motocicletas, setMotocicletas] = useState<MotoFormulario[]>([
    nuevaMoto(1),
  ]);

  const [guardando, setGuardando] = useState(false);
  function cargarCompraEnFormulario(compra: Compra) {
    setFechaCompra(obtenerFechaInput(compra.fechaCompra));

    if (compra.idProveedor === null) {
      setTipoOrigen("particular");
      setIdProveedor("");
    } else {
      setTipoOrigen("proveedor");
      setIdProveedor(String(compra.idProveedor));
    }

    setMotocicletas(
      compra.detalles.map((detalle, index) => ({
        id: index + 1,
        idDetalleCompra: detalle.idDetalleCompra,
        idStockProveedor: detalle.idStockProveedor ?? null,
        marca: detalle.marca,
        modelo: detalle.modelo,
        anio: String(detalle.anio),
        kilometraje: String(detalle.kilometraje),
        color: detalle.color,
        cantidad: String(detalle.cantidad),
        precioUnitario: String(detalle.precioUnitario),
        paraStockLocal: detalle.paraStockLocal,
      })),
    );
  }
  useEffect(() => {
    let activo = true;

    async function cargarDatos() {
      try {
        const [proveedoresObtenidos, motosObtenidas] = await Promise.all([
          obtenerProveedores(),
          obtenerStockProveedor(),
        ]);

        if (activo) {
          setProveedores(proveedoresObtenidos);
          setMotosCatalogo(motosObtenidas);
        }

        if (modoEdicion) {
          if (!Number.isInteger(idCompra) || idCompra <= 0) {
            throw new Error("El identificador de compra no es válido");
          }

          const compra: Compra = await obtenerCompraPorId(idCompra);

          if (!activo) return;

          cargarCompraEnFormulario(compra);
        }
      } catch (error) {
        console.error(error);

        if (activo) {
          notificar.error(
            modoEdicion
              ? "No se pudo cargar la compra"
              : "No se pudieron cargar los proveedores",
          );

          if (modoEdicion) {
            navigate("/compras");
          }
        }
      } finally {
        if (activo) {
          setCargando(false);
          setCargandoCompra(false);
        }
      }
    }

    void cargarDatos();

    return () => {
      activo = false;
    };
  }, [idCompra, modoEdicion, navigate]);

  const montoTotal = useMemo(
    () =>
      motocicletas.reduce((total, moto) => {
        const cantidad = Number(moto.cantidad) || 0;
        const precio = Number(moto.precioUnitario) || 0;

        return total + cantidad * precio;
      }, 0),
    [motocicletas],
  );

  function actualizarMoto(
    idMoto: number,
    campo: keyof Omit<MotoFormulario, "id" | "idDetalleCompra">,
    valor: string | boolean,
  ) {
    setMotocicletas((actuales) =>
      actuales.map((moto) =>
        moto.id === idMoto ? { ...moto, [campo]: valor } : moto,
      ),
    );
  }

  function agregarMotocicleta() {
    setMotocicletas((actuales) => [
      ...actuales,
      nuevaMoto(Math.max(0, ...actuales.map((moto) => moto.id)) + 1),
    ]);
  }

  function eliminarMotocicleta(idMoto: number) {
    setMotocicletas((actuales) =>
      actuales.filter((moto) => moto.id !== idMoto),
    );
  }

  function validarFormulario(): boolean {
    if (!fechaCompra) {
      notificar.advertencia("Seleccioná la fecha de compra");
      return false;
    }

    if (tipoOrigen === "proveedor" && !idProveedor) {
      notificar.advertencia("Seleccioná un proveedor");
      return false;
    }

    if (tipoOrigen === "proveedor" && proveedores.length === 0) {
      notificar.advertencia("No hay proveedores registrados");
      return false;
    }

    if (motocicletas.length === 0) {
      notificar.advertencia("Agregá al menos una motocicleta");
      return false;
    }

    if (modoEdicion && !motivoModificacion.trim()) {
      notificar.advertencia("Ingresá el motivo de la modificación");
      return false;
    }

    for (let i = 0; i < motocicletas.length; i++) {
      const moto = motocicletas[i];
      const numero = i + 1;

      if (!moto.marca.trim() || !moto.modelo.trim() || !moto.color.trim()) {
        notificar.advertencia(
          `Completá marca, modelo y color de la motocicleta ${numero}`,
        );
        return false;
      }

      const anio = Number(moto.anio);
      const kilometraje = Number(moto.kilometraje);
      const cantidad = Number(moto.cantidad);
      const precio = Number(moto.precioUnitario);

      if (
        !Number.isInteger(anio) ||
        anio < 1900 ||
        anio > new Date().getFullYear() + 1
      ) {
        notificar.advertencia(
          `El año de la motocicleta ${numero} no es válido`,
        );
        return false;
      }

      if (!Number.isInteger(kilometraje) || kilometraje < 0) {
        notificar.advertencia(
          `El kilometraje de la motocicleta ${numero} no es válido`,
        );
        return false;
      }

      if (!Number.isInteger(cantidad) || cantidad <= 0) {
        notificar.advertencia(
          `La cantidad de la motocicleta ${numero} debe ser mayor a cero`,
        );
        return false;
      }

      if (!Number.isFinite(precio) || precio <= 0) {
        notificar.advertencia(
          `El precio unitario de la motocicleta ${numero} debe ser mayor a cero`,
        );
        return false;
      }
    }

    return true;
  }
  function seleccionarMotoCatalogo(idMoto: number, idStock: string) {
    const stockProveedor = motosCatalogo.find(
      (moto) => moto.idStockProveedor === Number(idStock),
    );

    setMotocicletas((actuales) =>
      actuales.map((moto) =>
        moto.id === idMoto
          ? {
              ...moto,
              idStockProveedor: stockProveedor?.idStockProveedor ?? null,
              marca: stockProveedor?.marca ?? "",
              modelo: stockProveedor?.modelo ?? "",
              precioUnitario: stockProveedor
                ? stockProveedor.precioLista.toString()
                : "",
            }
          : moto,
      ),
    );
  }

  async function guardarCompra() {
    if (!validarFormulario()) return;

    try {
      setGuardando(true);

      const fecha = `${fechaCompra}T00:00:00.000Z`;
      const proveedor = tipoOrigen === "proveedor" ? Number(idProveedor) : null;

      if (modoEdicion) {
        const detalles: ModificarDetalleCompraDTO[] = motocicletas.map(
          (moto) => ({
            idDetalleCompra: moto.idDetalleCompra,
            cantidad: Number(moto.cantidad),
            precioUnitario: Number(moto.precioUnitario),
            marca: moto.marca.trim(),
            modelo: moto.modelo.trim(),
            anio: Number(moto.anio),
            kilometraje: Number(moto.kilometraje),
            color: moto.color.trim(),
            paraStockLocal: moto.paraStockLocal,
            idStockProveedor:
              tipoOrigen === "proveedor" ? moto.idStockProveedor : null,
          }),
        );

        await modificarCompra(idCompra, {
          fechaCompra: fecha,
          montoCompra: montoTotal,
          idProveedor: proveedor,
          motivoModificacion: motivoModificacion.trim(),
          detalles,
        });

        notificar.exito("Compra modificada correctamente");
      } else {
        const detalles: AgregarDetalleCompraDTO[] = motocicletas.map(
          (moto) => ({
            cantidad: Number(moto.cantidad),
            precioUnitario: Number(moto.precioUnitario),
            marca: moto.marca.trim(),
            modelo: moto.modelo.trim(),
            anio: Number(moto.anio),
            kilometraje: Number(moto.kilometraje),
            color: moto.color.trim(),
            paraStockLocal: moto.paraStockLocal,
            idStockProveedor:
              tipoOrigen === "proveedor" ? moto.idStockProveedor : null,
          }),
        );

        await agregarCompra({
          fechaCompra: fecha,
          montoCompra: montoTotal,
          idProveedor: proveedor,
          detalles,
        });

        notificar.exito("Compra registrada correctamente");
      }

      navigate("/compras");
    } catch (error) {
      console.error(error);

      notificar.error(
        modoEdicion
          ? "No se pudo modificar la compra"
          : "No se pudo registrar la compra",
        "Revisá los datos. Si la compra ya generó unidades de stock local, es posible que el sistema no permita modificarla.",
      );
    } finally {
      setGuardando(false);
    }
  }

  if (cargando || cargandoCompra) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-gray-500">
        Cargando datos de la compra...
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-6">
      {/* Encabezado */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate("/compras")}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
          title="Volver a compras"
        >
          <ArrowLeft size={19} />
        </button>

        <div>
          <div className="mb-1 flex items-center gap-2 text-xs text-gray-500">
            <span>Compras</span>
            <span>/</span>
            <span className="text-gray-700">
              {modoEdicion ? "Editar compra" : "Registrar compra"}
            </span>
          </div>

          <h1 className="text-xl font-semibold text-gray-900">
            {modoEdicion ? "Editar compra" : "Registrar nueva compra"}
          </h1>
        </div>
      </div>

      {/* Origen de la compra */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
          <ShoppingCart size={19} className="text-orange-600" />
          <h2 className="font-semibold text-gray-800">
            1. Origen de la compra
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className={clasesLabel} htmlFor="tipo-origen">
              Tipo de origen
            </label>
            <select
              id="tipo-origen"
              value={tipoOrigen}
              onChange={(e) => {
                const nuevoOrigen = e.target.value as TipoOrigen;

                setTipoOrigen(nuevoOrigen);
                setIdProveedor("");

                if (nuevoOrigen === "particular") {
                  setMotocicletas((actuales) =>
                    actuales.map((moto) => ({
                      ...moto,
                      idStockProveedor: null,
                    })),
                  );
                }
              }}
              className={clasesInput}
            >
              <option value="proveedor">Proveedor mayorista</option>
              <option value="particular">Particular</option>
            </select>
          </div>

          <div>
            <label className={clasesLabel} htmlFor="proveedor">
              Proveedor / Vendedor
            </label>

            {tipoOrigen === "proveedor" ? (
              <select
                id="proveedor"
                value={idProveedor}
                onChange={(e) => {
                  setIdProveedor(e.target.value);

                  setMotocicletas((actuales) =>
                    actuales.map((moto) => ({
                      ...moto,
                      idStockProveedor: null,
                    })),
                  );
                }}
                disabled={cargando}
                className={clasesInput}
              >
                <option value="">Seleccionar proveedor</option>
                {proveedores.map((proveedor) => (
                  <option
                    key={proveedor.idProveedor}
                    value={proveedor.idProveedor}
                  >
                    {proveedor.nombre}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value="Particular"
                disabled
                className={`${clasesInput} bg-gray-50 text-gray-500`}
              />
            )}
          </div>

          <div>
            <label className={clasesLabel} htmlFor="fecha-compra">
              Fecha de compra
            </label>
            <div className="relative">
              <CalendarDays
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                id="fecha-compra"
                type="date"
                value={fechaCompra}
                onChange={(e) => setFechaCompra(e.target.value)}
                className={`${clasesInput} pl-9`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Motivo de modificación */}
      {modoEdicion && (
        <section className="rounded-xl border border-orange-200 bg-orange-50 p-5">
          <label
            htmlFor="motivo-modificacion"
            className="mb-2 block text-sm font-semibold text-gray-800"
          >
            Motivo de la modificación
          </label>
          <textarea
            id="motivo-modificacion"
            value={motivoModificacion}
            onChange={(e) => setMotivoModificacion(e.target.value)}
            placeholder="Explicá brevemente por qué se modifica esta compra..."
            rows={3}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
          <p className="mt-1 text-xs text-gray-500">
            Este dato quedará registrado junto con la fecha de modificación.
          </p>
        </section>
      )}

      {/* Motocicletas */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-3 border-b border-gray-100 pb-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Bike size={19} className="text-orange-600" />
            <h2 className="font-semibold text-gray-800">
              2. Motocicletas de la compra
            </h2>
          </div>

          <button
            type="button"
            onClick={agregarMotocicleta}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <Plus size={16} />
            Agregar motocicleta
          </button>
        </div>

        <div className="space-y-4">
          {motocicletas.map((moto, index) => (
            <div
              key={moto.id}
              className="rounded-lg border border-gray-200 bg-gray-50 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-700">
                  Motocicleta {index + 1}
                </p>

                <button
                  type="button"
                  onClick={() => eliminarMotocicleta(moto.id)}
                  disabled={motocicletas.length === 1}
                  title="Eliminar motocicleta"
                  className="rounded-md p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              {tipoOrigen === "proveedor" && (
                <div className="mb-4">
                  <label className={clasesLabel}>
                    Modelo del catálogo de proveedor
                  </label>

                  <select
                    value={moto.idStockProveedor ?? ""}
                    onChange={(e) =>
                      seleccionarMotoCatalogo(moto.id, e.target.value)
                    }
                    className={clasesInput}
                  >
                    <option value="">Seleccionar modelo del catálogo...</option>

                    {motosCatalogo
                      .filter(
                        (item) => item.idProveedor === Number(idProveedor),
                      )
                      .map((item) => (
                        <option
                          key={item.idStockProveedor}
                          value={item.idStockProveedor}
                        >
                          {item.marca} {item.modelo}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <div>
                  <label className={clasesLabel}>Marca</label>
                  <input
                    value={moto.marca}
                    onChange={(e) =>
                      actualizarMoto(moto.id, "marca", e.target.value)
                    }
                    placeholder="Honda"
                    className={clasesInput}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={clasesLabel}>Modelo</label>
                  <input
                    value={moto.modelo}
                    onChange={(e) =>
                      actualizarMoto(moto.id, "modelo", e.target.value)
                    }
                    placeholder="Wave 110S"
                    className={clasesInput}
                  />
                </div>

                <div>
                  <label className={clasesLabel}>Año</label>
                  <input
                    type="number"
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    value={moto.anio}
                    onChange={(e) =>
                      actualizarMoto(moto.id, "anio", e.target.value)
                    }
                    className={clasesInput}
                  />
                </div>

                <div>
                  <label className={clasesLabel}>Kilometraje</label>
                  <input
                    type="number"
                    min="0"
                    value={moto.kilometraje}
                    onChange={(e) =>
                      actualizarMoto(moto.id, "kilometraje", e.target.value)
                    }
                    className={clasesInput}
                  />
                </div>

                <div>
                  <label className={clasesLabel}>Color</label>
                  <input
                    value={moto.color}
                    onChange={(e) =>
                      actualizarMoto(moto.id, "color", e.target.value)
                    }
                    placeholder="Rojo"
                    className={clasesInput}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className={clasesLabel}>Cantidad</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={moto.cantidad}
                    onChange={(e) =>
                      actualizarMoto(moto.id, "cantidad", e.target.value)
                    }
                    className={clasesInput}
                  />
                </div>

                <div>
                  <label className={clasesLabel}>Precio unitario ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={moto.precioUnitario}
                    onChange={(e) =>
                      actualizarMoto(moto.id, "precioUnitario", e.target.value)
                    }
                    placeholder="0"
                    className={clasesInput}
                  />
                </div>

                <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={moto.paraStockLocal}
                    onChange={(e) =>
                      actualizarMoto(
                        moto.id,
                        "paraStockLocal",
                        e.target.checked,
                      )
                    }
                    className="h-4 w-4 accent-orange-600"
                  />
                  Ingresar automáticamente al stock local
                </label>
              </div>

              <div className="mt-3 flex justify-end border-t border-gray-200 pt-3">
                <p className="text-sm text-gray-600">
                  Subtotal:{" "}
                  <span className="font-semibold text-gray-900">
                    {formatoMoneda(
                      (Number(moto.cantidad) || 0) *
                        (Number(moto.precioUnitario) || 0),
                    )}
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Total y acciones */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-sm text-gray-500">Monto total calculado</p>
          <p className="text-2xl font-semibold text-gray-900">
            {formatoMoneda(montoTotal)}
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/compras")}
            disabled={guardando}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={() => void guardarCompra()}
            disabled={guardando || cargando}
            className="flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {guardando
              ? "Guardando..."
              : modoEdicion
                ? "Guardar cambios"
                : "Guardar compra"}
          </button>
        </div>
      </section>
    </div>
  );
}
