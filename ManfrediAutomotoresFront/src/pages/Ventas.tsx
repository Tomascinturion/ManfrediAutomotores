import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, CalendarDays, Eye } from "lucide-react";

const ventasIniciales = [
  {
    id: 1,
    fecha: "19/12/2026",
    cliente: "Lucas Fernández",
    motocicleta: "Honda XR 150L",
    total: 4850000,
    pagado: 4850000,
    estado: "Pagado",
  },
  {
    id: 2,
    fecha: "18/12/2026",
    cliente: "Sofía Rodríguez",
    motocicleta: "Honda Wave 110 S",
    total: 2690000,
    pagado: 1500000,
    estado: "Parcial",
  },
  {
    id: 3,
    fecha: "16/12/2026",
    cliente: "Matías Gómez",
    motocicleta: "Bajaj Rouser NS 200",
    total: 5120000,
    pagado: 5120000,
    estado: "Pagado",
  },
  {
    id: 4,
    fecha: "14/12/2026",
    cliente: "Valentina Pereyra",
    motocicleta: "Yamaha XTZ 125",
    total: 4380000,
    pagado: 2000000,
    estado: "Parcial",
  },
  {
    id: 5,
    fecha: "11/12/2026",
    cliente: "Tomás Álvarez",
    motocicleta: "Royal Enfield Hunter 350",
    total: 6950000,
    pagado: 0,
    estado: "Pendiente",
  },
];

const formatearMoneda = (valor: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);

export default function Ventas() {
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("Todos");
  const [mes, setMes] = useState("2026-12");

  const ventasFiltradas = useMemo(() => {
    return ventasIniciales.filter((venta) => {
      const coincideBusqueda =
        venta.cliente.toLowerCase().includes(busqueda.toLowerCase()) ||
        venta.motocicleta.toLowerCase().includes(busqueda.toLowerCase());

      const coincideEstado = estado === "Todos" || venta.estado === estado;

      const [, mesVenta, anio] = venta.fecha.split("/");
      const fechaVenta = `${anio}-${mesVenta}`;

      const coincideMes = !mes || fechaVenta === mes;

      return coincideBusqueda && coincideEstado && coincideMes;
    });
  }, [busqueda, estado, mes]);

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Ventas</h1>
          <p className="mt-1 text-sm text-gray-500">
            Administración y seguimiento de ventas realizadas.
          </p>
        </div>

        <Link
          to="/ventas/registrar"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800"
        >
          <Plus size={19} />
          Registrar venta
        </Link>
      </div>

      {/* Filtros */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Buscador */}
          <div className="lg:col-span-1">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Buscar venta
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por cliente o motocicleta..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          {/* Fecha */}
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
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          {/* Estado */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Estado
            </label>

            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Pagado">Pagado</option>
              <option value="Parcial">Pago parcial</option>
              <option value="Pendiente">Pendiente</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-800">Listado de ventas</h2>
            <p className="mt-1 text-sm text-gray-500">
              {ventasFiltradas.length} ventas encontradas
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="whitespace-nowrap px-5 py-4 font-medium">
                  Fecha
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium">
                  Cliente
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium">
                  Motocicleta
                </th>
                <th className="whitespace-nowrap px-5 py-4 text-right font-medium">
                  Total
                </th>
                <th className="whitespace-nowrap px-5 py-4 text-right font-medium">
                  Pagado
                </th>
                <th className="whitespace-nowrap px-5 py-4 text-center font-medium">
                  Estado
                </th>
                <th className="px-5 py-4 text-center font-medium">Acción</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {ventasFiltradas.map((venta) => (
                <tr key={venta.id} className="transition hover:bg-gray-50">
                  <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                    {venta.fecha}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                    {venta.cliente}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                    {venta.motocicleta}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-gray-800">
                    {formatearMoneda(venta.total)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right text-gray-600">
                    {formatearMoneda(venta.pagado)}
                  </td>

                  <td className="px-5 py-4 text-center">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        venta.estado === "Pagado"
                          ? "bg-green-100 text-green-700"
                          : venta.estado === "Parcial"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {venta.estado}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <button
                      type="button"
                      title="Ver detalle"
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-700"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}

              {ventasFiltradas.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-gray-500"
                  >
                    No se encontraron ventas con los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
