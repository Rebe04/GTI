import React from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link } from "@inertiajs/react";
import { Plus, Edit, Trash2, Eye, MonitorSmartphone } from "lucide-react";

export default function Index({ equipos }) {
    return (
        <DashboardLayout>
            <Head title="Inventario de Equipos" />

            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <MonitorSmartphone className="w-6 h-6 text-brand" />
                        Inventario de Equipos
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Gestiona todo el hardware registrado en la plataforma.
                    </p>
                </div>
                <Link
                    href={route("equipos.create")}
                    className="inline-flex items-center px-4 py-2 bg-brand hover:bg-brand-dark transition-colors border border-transparent rounded-xl font-medium text-sm text-white shadow-md shadow-brand/20 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Registrar Equipo
                </Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700">
                            <tr>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-medium"
                                >
                                    Equipo
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-medium"
                                >
                                    Red
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-medium"
                                >
                                    Área
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-medium"
                                >
                                    Responsable
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-medium"
                                >
                                    Estado
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 text-right font-medium"
                                >
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                            {equipos.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="px-6 py-8 text-center text-gray-500 dark:text-gray-400"
                                    >
                                        No hay equipos registrados todavía.
                                    </td>
                                </tr>
                            ) : (
                                equipos.map((equipo) => (
                                    <tr
                                        key={equipo.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-gray-900 dark:text-white">
                                                {equipo.tipo}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                {equipo.marca} {equipo.modelo}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-900 dark:text-gray-300 font-mono text-xs">
                                                {equipo.ip_address || "Sin IP"}
                                            </div>
                                            <div className="text-gray-500 dark:text-gray-500 font-mono text-xs mt-1">
                                                {equipo.mac_address ||
                                                    "Sin MAC"}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                                            {equipo.area ? (
                                                equipo.area.nombre
                                            ) : (
                                                <span className="text-gray-400 italic">
                                                    No asignado
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                                            {equipo.responsable ? (
                                                equipo.responsable.name
                                            ) : (
                                                <span className="text-gray-400 italic text-xs">
                                                    Área TIC
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium border ${
                                                    equipo.estado === "Activo"
                                                        ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50"
                                                        : equipo.estado ===
                                                            "En Reparación"
                                                          ? "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800/50"
                                                          : "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50"
                                                }`}
                                            >
                                                {equipo.estado}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <Link
                                                href={route(
                                                    "equipos.show",
                                                    equipo.id,
                                                )}
                                                className="inline-flex p-2 text-gray-500 hover:text-brand bg-gray-50 hover:bg-brand/10 dark:text-gray-400 dark:bg-gray-700/50 dark:hover:text-brand-light dark:hover:bg-gray-700 rounded-lg transition-colors"
                                                title="Ver Detalle"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </Link>
                                            <Link
                                                href={route(
                                                    "equipos.edit",
                                                    equipo.id,
                                                )}
                                                className="inline-flex p-2 text-gray-500 hover:text-blue-600 bg-gray-50 hover:bg-blue-50 dark:text-gray-400 dark:bg-gray-700/50 dark:hover:text-blue-400 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                                title="Editar Equipo"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </Link>
                                            <Link
                                                href={route(
                                                    "equipos.destroy",
                                                    equipo.id,
                                                )}
                                                method="delete"
                                                as="button"
                                                className="inline-flex p-2 text-gray-500 hover:text-red-600 bg-gray-50 hover:bg-red-50 dark:text-gray-400 dark:bg-gray-700/50 dark:hover:text-red-400 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                                title="Eliminar Equipo"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Link>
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
