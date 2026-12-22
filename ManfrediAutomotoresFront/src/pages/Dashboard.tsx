import {
  Bike,
  ShoppingCart,
  Wallet,
  ClipboardList,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

const indicadores = [
  {
    titulo: "Ventas del mes",
    valor: "14",
    descripcion: "Operaciones registradas",
    icono: ShoppingCart,
  },
  {
    titulo: "Monto total",
    valor: "$ 58.400.000",
    descripcion: "Total vendido en diciembre",
    icono: Wallet,
  },
  {
    titulo: "Compras del mes",
    valor: "7",
    descripcion: "Compras registradas",
    icono: ClipboardList,
  },
  {
    titulo: "Stock local",
    valor: "18",
    descripcion: "Motocicletas disponibles",
    icono: Bike,
  },
];

const ventasMensuales = [
  { mes: "Jul", cantidad: 6 },
  { mes: "Ago", cantidad: 9 },
  { mes: "Sep", cantidad: 12 },
  { mes: "Oct", cantidad: 14 },
  { mes: "Nov", cantidad: 13 },
  { mes: "Dic", cantidad: 11 },
];

const ultimasVentas = [
  {
    fecha: "19/12/2026",
    cliente: "Lucas Fernández",
    motocicleta: "Honda XR 150L",
    total: "$ 4.850.000",
  },
  {
    fecha: "18/12/2026",
    cliente: "Sofía Rodríguez",
    motocicleta: "Honda Wave 110 S",
    total: "$ 2.690.000",
  },
  {
    fecha: "16/12/2026",
    cliente: "Matías Gómez",
    motocicleta: "Bajaj Rouser NS 200",
    total: "$ 5.120.000",
  },
  {
    fecha: "14/12/2026",
    cliente: "Valentina Pereyra",
    motocicleta: "Yamaha XTZ 125",
    total: "$ 4.380.000",
  },
];

const ultimasCompras = [
  {
    fecha: "11/12/2026",
    proveedor: "Motos del Centro S.A.",
    cantidad: 4,
    monto: "$ 11.800.000",
  },
  {
    fecha: "12/12/2026",
    proveedor: "Compra a particular",
    cantidad: 1,
    monto: "$ 3.150.000",
  },
  {
    fecha: "08/12/2026",
    proveedor: "Distribuidora Córdoba Motor",
    cantidad: 5,
    monto: "$ 14.200.000",
  },
  {
    fecha: "03/12/2026",
    proveedor: "Importadora Austral S.R.L.",
    cantidad: 3,
    monto: "$ 16.500.000",
  },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Título */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Resumen operativo de diciembre 2026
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
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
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
                  style={{ height: `${(item.cantidad / 15) * 75}%` }}
                />

                <span className="text-xs text-gray-500">{item.mes}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-gray-800">Resumen del mes</h2>

          <p className="mt-1 text-sm text-gray-500">Actividad registrada</p>

          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Ventas realizadas</span>
              <span className="font-semibold text-gray-800">14</span>
            </div>

            <div className="h-px bg-gray-100" />

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Compras realizadas</span>
              <span className="font-semibold text-gray-800">7</span>
            </div>

            <div className="h-px bg-gray-100" />

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                Motos en stock local
              </span>
              <span className="font-semibold text-gray-800">18</span>
            </div>

            <div className="mt-4 rounded-lg bg-red-50 p-4">
              <div className="flex items-center gap-2 text-red-800">
                <ArrowUpRight size={18} />
                <span className="text-sm font-semibold">
                  Actividad del negocio
                </span>
              </div>
              <p className="mt-2 text-xs text-red-700">
                Estos valores son ilustrativos y se reemplazarán con información
                de la API.
              </p>
            </div>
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

          <button className="text-sm font-medium text-red-700 hover:text-red-800">
            Ver todas
          </button>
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
              {ultimasVentas.map((venta) => (
                <tr key={venta.fecha + venta.cliente}>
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
                    {venta.total}
                  </td>
                </tr>
              ))}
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

          <button className="text-sm font-medium text-red-700 hover:text-red-800">
            Ver todas
          </button>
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
              {ultimasCompras.map((compra) => (
                <tr key={compra.fecha + compra.proveedor}>
                  <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                    {compra.fecha}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                    {compra.proveedor}
                  </td>
                  <td className="px-5 py-4 text-center text-gray-600">
                    {compra.cantidad}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-gray-800">
                    {compra.monto}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
