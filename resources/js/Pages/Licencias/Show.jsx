import React from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link } from "@inertiajs/react";
import {
    Key as KeyIcon,
    ArrowLeft,
    ExternalLink,
    Box,
    Clock,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";
import MaskedValue from "@/Components/MaskedValue";
import { checkExpiryStatus } from "@/utils/licencias";

export default function Show({ licencia }) {
    const usados = licencia.equipos.length;
    const totales = licencia.cupos_totales;
    const ocupacionPct = totales > 0 ? (usados / totales) * 100 : 0;
    const barColor =
        usados >= totales
            ? "bg-red-500"
            : ocupacionPct >= 80
              ? "bg-orange-500"
              : "bg-emerald-500";
    const status = checkExpiryStatus(licencia.fecha_vencimiento);

    return (
        <DashboardLayout>
            <Head title={`Licencia: ${licencia.nombre}`} />

            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <KeyIcon className="w-6 h-6 text-brand" />
                        Detalle de Licencia
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {licencia.nombre}
                    </p>
                </div>
                <Link
                    href={route("licencias.index")}
                    className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl font-medium text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Volver
                </Link>
            </div>

            {/* Tarjeta resumen */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                            Software
                        </p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                            {licencia.nombre}
                        </p>
                        <span className="inline-block mt-2 px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-600 w-max">
                            {licencia.tipo}
                        </span>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                            N° de Licencia
                        </p>
                        <div className="mt-1">
                            <MaskedValue value={licencia.numero_licencia} />
                        </div>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                            Vencimiento
                        </p>
                        {!licencia.fecha_vencimiento ? (
                            <span className="text-gray-400 dark:text-gray-500 italic text-xs mt-1 block">
                                Vitalicia / Sin Vencimiento
                            </span>
                        ) : (
                            <div className="flex flex-col gap-1 mt-1">
                                <span className="font-mono text-sm text-gray-700 dark:text-gray-300">
                                    {new Date(
                                        licencia.fecha_vencimiento +
                                            "T00:00:00",
                                    ).toLocaleDateString("es-ES")}
                                </span>
                                {status === "expired" && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded-full w-max">
                                        <AlertCircle className="w-3 h-3" />{" "}
                                        VENCIDA
                                    </span>
                                )}
                                {status === "warning" && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 rounded-full w-max">
                                        <Clock className="w-3 h-3" /> POR
                                        VENCER
                                    </span>
                                )}
                                {status === "valid" && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full w-max">
                                        <CheckCircle2 className="w-3 h-3" />{" "}
                                        ACTIVA
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                            Ocupación de Cupos
                        </p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                            {usados} de {totales} cupos usados
                        </p>
                        <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden mt-2">
                            <div
                                className={`h-full rounded-full transition-all ${barColor}`}
                                style={{
                                    width: `${Math.min(100, ocupacionPct)}%`,
                                }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabla de equipos asignados */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden relative">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        Equipos Asignados
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-900/50 dark:text-gray-300">
                            <tr>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Equipo
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Área
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Responsable
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Estado
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Instalación
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Vence
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider text-right"
                                >
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {licencia.equipos.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="px-6 py-10 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                            <Box className="w-12 h-12 mb-3 text-gray-300 dark:text-gray-600" />
                                            <p className="text-base font-medium">
                                                Ningún equipo tiene asignada
                                                esta licencia
                                            </p>
                                            <p className="text-sm mt-1">
                                                Las licencias se asignan a
                                                equipos desde las
                                                intervenciones.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                licencia.equipos.map((equipo) => (
                                    <tr
                                        key={equipo.id}
                                        className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <span className="font-bold text-gray-900 dark:text-white">
                                                    {equipo.tipo}
                                                </span>
                                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                                    {equipo.marca}{" "}
                                                    {equipo.modelo}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {equipo.area?.nombre ?? "—"}
                                        </td>
                                        <td className="px-6 py-4">
                                            {equipo.responsable?.name ?? "—"}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-block px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-600 w-max">
                                                {equipo.estado}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {equipo.pivot.fecha_instalacion
                                                ? new Date(
                                                      equipo.pivot
                                                          .fecha_instalacion +
                                                          "T00:00:00",
                                                  ).toLocaleDateString("es-ES")
                                                : "—"}
                                        </td>
                                        <td className="px-6 py-4">
                                            {equipo.pivot.fecha_vencimiento
                                                ? new Date(
                                                      equipo.pivot
                                                          .fecha_vencimiento +
                                                          "T00:00:00",
                                                  ).toLocaleDateString("es-ES")
                                                : "—"}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    href={route(
                                                        "equipos.show",
                                                        equipo.id,
                                                    )}
                                                    title="Ver equipo"
                                                    className="p-2 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
}
