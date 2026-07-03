import React, { useState } from "react";
import { Head } from "@inertiajs/react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import {
    CheckCircle2,
    XCircle,
    FileText,
    User,
    Calendar,
    Hash,
    ShieldCheck,
    AlertCircle,
    Search,
} from "lucide-react";
import { router } from "@inertiajs/react";

export default function Validar({ auth, reporte, valido, hash: hashParam }) {
    const [hash, setHash] = useState(hashParam || "");

    const handleValidar = (e) => {
        e.preventDefault();
        if (hash.trim()) {
            router.get(route("reportes.validar", { hash: hash.trim() }));
        }
    };

    return (
        <DashboardLayout>
            <Head title="Validar Reporte" />

            {/* Header */}
            <div className="flex flex-col items-start justify-between gap-4 mb-6 sm:flex-row sm:items-center">
                <div>
                    <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
                        <ShieldCheck className="w-6 h-6 text-brand" />
                        Validar Reporte
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Verifica la autenticidad de un reporte generado por el
                        sistema
                    </p>
                </div>
            </div>

            {/* Search Form Card */}
            <div className="mb-6 overflow-hidden bg-white border border-gray-100 shadow-sm dark:bg-gray-800 rounded-2xl dark:border-gray-700">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                        <Search className="w-5 h-5 text-brand" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Buscar Reporte por Hash
                        </h3>
                    </div>
                </div>
                <div className="p-6">
                    <form onSubmit={handleValidar}>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                            Hash de Verificación
                        </label>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={hash}
                                onChange={(e) => setHash(e.target.value)}
                                placeholder="Ej: a3f9c2b1d4e8..."
                                className="flex-1 px-4 py-2 text-sm text-gray-900 placeholder-gray-400 bg-white border border-gray-300 dark:bg-gray-700 dark:border-gray-600 rounded-xl dark:text-white dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
                            />
                            <button
                                type="submit"
                                disabled={!hash.trim()}
                                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white transition-colors border border-transparent shadow-md bg-brand hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-brand/20 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                            >
                                <Search className="w-4 h-4 mr-2" />
                                Validar
                            </button>
                        </div>
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            El hash de verificación se encuentra en el pie de
                            página del PDF generado
                        </p>
                    </form>
                </div>
            </div>

            {/* Results */}
            {hashParam && (
                <div className="overflow-hidden bg-white border border-gray-100 shadow-sm dark:bg-gray-800 rounded-2xl dark:border-gray-700">
                    {/* Status bar */}
                    <div
                        className={`h-1.5 ${valido ? "bg-green-500" : "bg-red-500"}`}
                    />

                    <div className="p-6">
                        {/* Status Header */}
                        <div className="flex items-center gap-4 mb-6">
                            <div
                                className={`p-3 rounded-xl ${valido ? "bg-green-100 dark:bg-green-900/30" : "bg-red-100 dark:bg-red-900/30"}`}
                            >
                                {valido ? (
                                    <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                                ) : (
                                    <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                                )}
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {valido
                                        ? "Reporte Válido"
                                        : "Reporte No Válido"}
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {valido
                                        ? "Este documento ha sido verificado y es auténtico"
                                        : "No se pudo verificar la autenticidad de este documento"}
                                </p>
                            </div>
                            <span
                                className={`ml-auto px-3 py-1 rounded-full text-xs font-medium border ${
                                    valido
                                        ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50"
                                        : "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50"
                                }`}
                            >
                                {valido ? "Autenticado" : "No encontrado"}
                            </span>
                        </div>

                        {valido ? (
                            <>
                                {/* Datos del reporte */}
                                <div className="space-y-3">
                                    <div className="flex items-start gap-3 p-4 border border-gray-100 bg-gray-50 dark:bg-gray-900/50 rounded-xl dark:border-gray-700">
                                        <Hash className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                                        <div className="flex-1 min-w-0">
                                            <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                                                Hash de Verificación
                                            </p>
                                            <p className="px-2 py-1 font-mono text-xs text-gray-700 break-all bg-gray-100 border border-gray-200 rounded dark:text-gray-300 dark:bg-gray-800 dark:border-gray-700">
                                                {reporte.hash_verificacion}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div className="flex items-start gap-3 p-4 border border-gray-100 bg-gray-50 dark:bg-gray-900/50 rounded-xl dark:border-gray-700">
                                            <FileText className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                                                    Tipo de Reporte
                                                </p>
                                                <p className="text-sm font-semibold text-gray-900 uppercase dark:text-white">
                                                    {reporte.tipo}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                    {reporte.descripcion ||
                                                        "Bitácora de Intervenciones"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3 p-4 border border-gray-100 bg-gray-50 dark:bg-gray-900/50 rounded-xl dark:border-gray-700">
                                            <User className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                                                    Generado por
                                                </p>
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                    {reporte.usuario?.name ||
                                                        "N/A"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3 p-4 border border-gray-100 bg-gray-50 dark:bg-gray-900/50 rounded-xl dark:border-gray-700">
                                            <Calendar className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                                                    Fecha de Generación
                                                </p>
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                    {new Date(
                                                        reporte.created_at,
                                                    ).toLocaleString("es-ES", {
                                                        year: "numeric",
                                                        month: "long",
                                                        day: "numeric",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })}
                                                </p>
                                            </div>
                                        </div>

                                        {reporte.total_registros && (
                                            <div className="flex items-start gap-3 p-4 border border-gray-100 bg-gray-50 dark:bg-gray-900/50 rounded-xl dark:border-gray-700">
                                                <FileText className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                                                <div className="flex-1">
                                                    <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                                                        Total de Registros
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                        {
                                                            reporte.total_registros
                                                        }{" "}
                                                        <span className="font-normal text-gray-500 dark:text-gray-400">
                                                            intervenciones
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {reporte.fecha_inicio &&
                                        reporte.fecha_fin && (
                                            <div className="flex items-start gap-3 p-4 border border-gray-100 bg-gray-50 dark:bg-gray-900/50 rounded-xl dark:border-gray-700">
                                                <Calendar className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                                                <div className="flex-1">
                                                    <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                                                        Período del Reporte
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                        {new Date(
                                                            reporte.fecha_inicio,
                                                        ).toLocaleDateString(
                                                            "es-ES",
                                                        )}{" "}
                                                        —{" "}
                                                        {new Date(
                                                            reporte.fecha_fin,
                                                        ).toLocaleDateString(
                                                            "es-ES",
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                </div>

                                {/* Mensaje de confirmación */}
                                <div className="flex items-center gap-3 p-4 mt-4 border border-green-200 bg-green-50 dark:bg-green-900/20 rounded-xl dark:border-green-800/50">
                                    <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" />
                                    <p className="text-sm text-green-700 dark:text-green-300">
                                        Este documento fue generado oficialmente
                                        por el Sistema de Gestión TI de la
                                        Municipalidad de San Martín
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Mensaje inválido */}
                                <div className="p-5 border border-red-200 bg-red-50 dark:bg-red-900/20 rounded-xl dark:border-red-800/50">
                                    <div className="flex items-start gap-3">
                                        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="mb-2 text-sm font-semibold text-red-700 dark:text-red-400">
                                                Este reporte no fue encontrado
                                                en nuestra base de datos
                                            </p>
                                            <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
                                                Posibles causas:
                                            </p>
                                            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1.5">
                                                <li className="flex items-start gap-2">
                                                    <span className="text-red-500 mt-0.5">
                                                        •
                                                    </span>
                                                    <span>
                                                        El hash de verificación
                                                        es incorrecto o ha sido
                                                        modificado
                                                    </span>
                                                </li>
                                                <li className="flex items-start gap-2">
                                                    <span className="text-red-500 mt-0.5">
                                                        •
                                                    </span>
                                                    <span>
                                                        El reporte fue eliminado
                                                        del sistema por un
                                                        administrador
                                                    </span>
                                                </li>
                                                <li className="flex items-start gap-2">
                                                    <span className="text-red-500 mt-0.5">
                                                        •
                                                    </span>
                                                    <span>
                                                        El documento ha sido
                                                        alterado o falsificado
                                                    </span>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 mt-4 border border-gray-100 bg-gray-50 dark:bg-gray-900/50 rounded-xl dark:border-gray-700">
                                    <p className="text-sm text-center text-gray-600 dark:text-gray-400">
                                        Si cree que esto es un error, contacte
                                        con la{" "}
                                        <strong className="text-gray-900 dark:text-white">
                                            Gerencia de Tecnología e Innovación
                                            (GTI)
                                        </strong>
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
