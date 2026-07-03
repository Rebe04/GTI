import React, { useState } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head } from "@inertiajs/react";
import {
    FileText,
    FileSpreadsheet,
    Wrench,
    Monitor,
    Key,
    TicketCheck,
    Filter,
    AlertCircle,
    ShieldCheck,
    Download,
    ChevronDown,
} from "lucide-react";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";

const NUCLEOS = [
    {
        id: "intervenciones",
        label: "Intervenciones",
        desc: "Bitácora de soporte técnico",
        icon: Wrench,
        color: "indigo",
    },
    {
        id: "inventario",
        label: "Inventario",
        desc: "Equipos de hardware",
        icon: Monitor,
        color: "sky",
    },
    {
        id: "licencias",
        label: "Licencias",
        desc: "Software y cupos",
        icon: Key,
        color: "amber",
    },
    {
        id: "tickets",
        label: "Tickets",
        desc: "Soporte técnico",
        icon: TicketCheck,
        color: "rose",
    },
];

const NUCLEO_INFO = {
    intervenciones:
        "Incluye todas las intervenciones técnicas del período seleccionado: equipo intervenido, técnico responsable, tipo de falla, diagnóstico y solución aplicada.",
    inventario:
        "Lista completa de equipos registrados con su estado actual, área asignada, dirección IP/MAC y cantidad de intervenciones recibidas.",
    licencias:
        "Detalle de licencias de software: tipo, cupos totales vs. en uso, fecha de vencimiento y equipos asignados a cada licencia.",
    tickets:
        "Tickets de soporte generados en el período: prioridad, estado, técnico asignado y métricas de resolución. Incluye resúmenes por prioridad y por técnico.",
};

const colorClasses = {
    indigo: {
        active: "bg-indigo-600 border-indigo-600 text-white",
        inactive:
            "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-indigo-400 dark:hover:border-indigo-500",
        icon: "text-indigo-600 dark:text-indigo-400",
    },
    sky: {
        active: "bg-sky-600 border-sky-600 text-white",
        inactive:
            "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-sky-400 dark:hover:border-sky-500",
        icon: "text-sky-600 dark:text-sky-400",
    },
    amber: {
        active: "bg-amber-500 border-amber-500 text-white",
        inactive:
            "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-amber-400 dark:hover:border-amber-500",
        icon: "text-amber-500 dark:text-amber-400",
    },
    rose: {
        active: "bg-rose-600 border-rose-600 text-white",
        inactive:
            "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-rose-400 dark:hover:border-rose-500",
        icon: "text-rose-600 dark:text-rose-400",
    },
};

export default function Index({
    isAdmin,
    isTecnico,
    isUsuario = false,
    tecnicos = [],
    areas = [],
    equipos = [],
}) {
    // Filtrar núcleos permitidos según el rol
    const NUCLEOS_PERMITIDOS = isAdmin
        ? NUCLEOS
        : NUCLEOS.filter(
              (n) => n.id === "intervenciones" || n.id === "tickets",
          );

    const hoy = new Date().toISOString().split("T")[0];
    const mesAtras = new Date(new Date().setMonth(new Date().getMonth() - 1))
        .toISOString()
        .split("T")[0];

    const [nucleo, setNucleo] = useState("intervenciones");
    const [filtros, setFiltros] = useState({
        fecha_desde: mesAtras,
        fecha_hasta: hoy,
        area_id: "",
        tecnico_id: "",
        equipo_id: "",
        agrupar_por: "tecnico",
        estado_equipo: "",
        tipo_licencia: "",
        prioridad_ticket: "",
        estado_ticket: "",
        con_evidencias: false,
    });
    const [loadingPDF, setLoadingPDF] = useState(false);
    const [loadingExcel, setLoadingExcel] = useState(false);

    const setFiltro = (key, value) =>
        setFiltros((prev) => ({ ...prev, [key]: value }));

    const buildQueryString = () => {
        const params = new URLSearchParams({ nucleo });
        Object.entries(filtros).forEach(([k, v]) => {
            if (v !== "" && v !== false && v !== null) {
                params.append(k, k === "con_evidencias" ? (v ? "1" : "0") : v);
            }
        });
        return params.toString();
    };

    const generarPDF = () => {
        setLoadingPDF(true);
        window.open(route("reportes.pdf") + "?" + buildQueryString(), "_blank");
        setTimeout(() => setLoadingPDF(false), 1500);
    };

    const generarExcel = () => {
        setLoadingExcel(true);
        window.open(
            route("reportes.excel") + "?" + buildQueryString(),
            "_blank",
        );
        setTimeout(() => setLoadingExcel(false), 1500);
    };

    const nucleoActual = NUCLEOS.find((n) => n.id === nucleo);
    const showFechas = true;
    const showTecnico =
        isAdmin && (nucleo === "intervenciones" || nucleo === "tickets");
    const showArea = nucleo === "intervenciones" || nucleo === "inventario";
    const showEquipo = isAdmin && nucleo === "intervenciones";
    const showAgrupar = nucleo === "intervenciones";
    const showEstadoEquipo = nucleo === "inventario";
    const showTipoLicencia = nucleo === "licencias";
    const showTicketFiltros = nucleo === "tickets";

    return (
        <DashboardLayout>
            <Head title="Generar Reportes" />

            {/* Header */}
            <div className="flex flex-col items-start justify-between gap-4 mb-6 sm:flex-row sm:items-center">
                <div>
                    <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
                        <FileText className="w-6 h-6 text-brand" />
                        Generar Reportes
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Genera reportes auditables con hash de verificación
                    </p>
                </div>
                <span className="inline-flex items-center gap-2 px-3 py-1 text-xs font-medium text-indigo-700 bg-indigo-100 border border-indigo-200 rounded-full dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800/50">
                    <ShieldCheck className="w-3 h-3" />
                    {isAdmin
                        ? "Administrador"
                        : isTecnico
                          ? "Técnico"
                          : "Usuario"}
                </span>
            </div>

            {/* Selector de Núcleo */}
            <div className="mb-6">
                <p className="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                    Selecciona el núcleo del reporte
                </p>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {NUCLEOS_PERMITIDOS.map((n) => {
                        const Icon = n.icon;
                        const colors = colorClasses[n.color];
                        const isActive = nucleo === n.id;
                        return (
                            <button
                                key={n.id}
                                onClick={() => setNucleo(n.id)}
                                className={`flex flex-col items-center gap-2 px-4 py-4 rounded-2xl border-2 font-medium text-sm transition-all ${
                                    isActive ? colors.active : colors.inactive
                                }`}
                            >
                                <Icon
                                    className={`w-6 h-6 ${isActive ? "text-white" : colors.icon}`}
                                />
                                <span className="font-semibold">{n.label}</span>
                                <span
                                    className={`text-xs font-normal ${isActive ? "text-white/80" : "text-gray-500 dark:text-gray-400"}`}
                                >
                                    {n.desc}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Filtros */}
            <div className="mb-6 overflow-hidden bg-white border border-gray-100 shadow-sm dark:bg-gray-800 rounded-2xl dark:border-gray-700">
                <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                    <Filter className="w-5 h-5 text-brand" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Filtros del Reporte
                    </h3>
                </div>

                <div className="p-6 space-y-5">
                    {/* Fechas — siempre visible */}
                    {showFechas && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="fecha_desde"
                                    value="Fecha Desde"
                                />
                                <TextInput
                                    id="fecha_desde"
                                    type="date"
                                    value={filtros.fecha_desde}
                                    onChange={(e) =>
                                        setFiltro("fecha_desde", e.target.value)
                                    }
                                    className="block w-full mt-1"
                                />
                            </div>
                            <div>
                                <InputLabel
                                    htmlFor="fecha_hasta"
                                    value="Fecha Hasta"
                                />
                                <TextInput
                                    id="fecha_hasta"
                                    type="date"
                                    value={filtros.fecha_hasta}
                                    onChange={(e) =>
                                        setFiltro("fecha_hasta", e.target.value)
                                    }
                                    className="block w-full mt-1"
                                />
                            </div>
                        </div>
                    )}

                    {/* Técnico — intervenciones y tickets, solo admins */}
                    {showTecnico && tecnicos.length > 0 && (
                        <div>
                            <InputLabel
                                htmlFor="tecnico_id"
                                value="Filtrar por Técnico"
                            />
                            <div className="relative mt-1">
                                <select
                                    id="tecnico_id"
                                    value={filtros.tecnico_id}
                                    onChange={(e) =>
                                        setFiltro("tecnico_id", e.target.value)
                                    }
                                    className="block w-full py-2 pl-3 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand pr-9"
                                >
                                    <option value="">Todos los técnicos</option>
                                    {tecnicos.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.name}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
                            </div>
                        </div>
                    )}

                    {/* Área — intervenciones e inventario */}
                    {showArea && areas.length > 0 && (
                        <div>
                            <InputLabel htmlFor="area_id" value="Área" />
                            <div className="relative mt-1">
                                <select
                                    id="area_id"
                                    value={filtros.area_id}
                                    onChange={(e) =>
                                        setFiltro("area_id", e.target.value)
                                    }
                                    className="block w-full py-2 pl-3 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand pr-9"
                                >
                                    <option value="">Todas las áreas</option>
                                    {areas.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.nombre}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
                            </div>
                        </div>
                    )}

                    {/* Equipo específico — solo intervenciones, admin */}
                    {showEquipo && equipos.length > 0 && (
                        <div>
                            <InputLabel
                                htmlFor="equipo_id"
                                value="Equipo específico"
                            />
                            <div className="relative mt-1">
                                <select
                                    id="equipo_id"
                                    value={filtros.equipo_id}
                                    onChange={(e) =>
                                        setFiltro("equipo_id", e.target.value)
                                    }
                                    className="block w-full py-2 pl-3 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand pr-9"
                                >
                                    <option value="">Todos los equipos</option>
                                    {equipos.map((eq) => (
                                        <option key={eq.id} value={eq.id}>
                                            {eq.tipo} {eq.marca} {eq.modelo}
                                            {eq.area
                                                ? ` — ${eq.area.nombre}`
                                                : ""}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
                            </div>
                        </div>
                    )}

                    {/* Agrupar por — solo intervenciones */}
                    {showAgrupar && (
                        <div>
                            <InputLabel value="Agrupar reporte por" />
                            <div className="flex gap-3 mt-1">
                                {[
                                    { value: "tecnico", label: "Técnico" },
                                    { value: "equipo", label: "Equipo" },
                                ].map((op) => (
                                    <button
                                        key={op.value}
                                        type="button"
                                        onClick={() =>
                                            setFiltro("agrupar_por", op.value)
                                        }
                                        className={`flex-1 py-2 text-sm font-medium rounded-xl border-2 transition-all ${
                                            filtros.agrupar_por === op.value
                                                ? "border-brand bg-brand/10 text-brand dark:bg-brand/20"
                                                : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-brand/50"
                                        }`}
                                    >
                                        {op.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Estado equipo — inventario */}
                    {showEstadoEquipo && (
                        <div>
                            <InputLabel
                                htmlFor="estado_equipo"
                                value="Estado del Equipo"
                            />
                            <div className="relative mt-1">
                                <select
                                    id="estado_equipo"
                                    value={filtros.estado_equipo}
                                    onChange={(e) =>
                                        setFiltro(
                                            "estado_equipo",
                                            e.target.value,
                                        )
                                    }
                                    className="block w-full py-2 pl-3 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand pr-9"
                                >
                                    <option value="">Todos los estados</option>
                                    <option value="Activo">Activo</option>
                                    <option value="En Reparación">
                                        En Reparación
                                    </option>
                                    <option value="De Baja">De Baja</option>
                                </select>
                                <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
                            </div>
                        </div>
                    )}

                    {/* Tipo licencia — licencias */}
                    {showTipoLicencia && (
                        <div>
                            <InputLabel
                                htmlFor="tipo_licencia"
                                value="Tipo de Licencia"
                            />
                            <div className="relative mt-1">
                                <select
                                    id="tipo_licencia"
                                    value={filtros.tipo_licencia}
                                    onChange={(e) =>
                                        setFiltro(
                                            "tipo_licencia",
                                            e.target.value,
                                        )
                                    }
                                    className="block w-full py-2 pl-3 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand pr-9"
                                >
                                    <option value="">Todos los tipos</option>
                                    <option value="Volumen">Volumen</option>
                                    <option value="Individual">
                                        Individual
                                    </option>
                                    <option value="Educación">Educación</option>
                                    <option value="OEM">OEM</option>
                                </select>
                                <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
                            </div>
                        </div>
                    )}

                    {/* Filtros tickets */}
                    {showTicketFiltros && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="prioridad_ticket"
                                    value="Prioridad"
                                />
                                <div className="relative mt-1">
                                    <select
                                        id="prioridad_ticket"
                                        value={filtros.prioridad_ticket}
                                        onChange={(e) =>
                                            setFiltro(
                                                "prioridad_ticket",
                                                e.target.value,
                                            )
                                        }
                                        className="block w-full py-2 pl-3 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand pr-9"
                                    >
                                        <option value="">
                                            Todas las prioridades
                                        </option>
                                        <option value="Baja">Baja</option>
                                        <option value="Media">Media</option>
                                        <option value="Alta">Alta</option>
                                        <option value="Urgente">Urgente</option>
                                    </select>
                                    <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
                                </div>
                            </div>
                            <div>
                                <InputLabel
                                    htmlFor="estado_ticket"
                                    value="Estado del Ticket"
                                />
                                <div className="relative mt-1">
                                    <select
                                        id="estado_ticket"
                                        value={filtros.estado_ticket}
                                        onChange={(e) =>
                                            setFiltro(
                                                "estado_ticket",
                                                e.target.value,
                                            )
                                        }
                                        className="block w-full py-2 pl-3 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand pr-9"
                                    >
                                        <option value="">
                                            Todos los estados
                                        </option>
                                        <option value="Abierto">Abierto</option>
                                        <option value="En Progreso">
                                            En Progreso
                                        </option>
                                        <option value="Resuelto">
                                            Resuelto
                                        </option>
                                        <option value="Cerrado">Cerrado</option>
                                    </select>
                                    <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Evidencias — solo intervenciones */}
                    {nucleo === "intervenciones" && (
                        <div className="flex items-start gap-3 p-4 border border-blue-200 bg-blue-50 dark:bg-blue-900/20 rounded-xl dark:border-blue-800/50">
                            <input
                                type="checkbox"
                                id="con_evidencias"
                                checked={filtros.con_evidencias}
                                onChange={(e) =>
                                    setFiltro(
                                        "con_evidencias",
                                        e.target.checked,
                                    )
                                }
                                className="w-4 h-4 mt-1 border-gray-300 rounded text-brand focus:ring-brand focus:ring-offset-0"
                            />
                            <label
                                htmlFor="con_evidencias"
                                className="flex-1 cursor-pointer"
                            >
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                    Incluir evidencias fotográficas en el PDF
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                    Las imágenes pueden aumentar el tamaño del
                                    archivo
                                </p>
                            </label>
                        </div>
                    )}
                </div>
            </div>

            {/* Info del núcleo seleccionado */}
            <div className="p-5 mb-6 border border-blue-200 bg-blue-50 dark:bg-blue-900/20 rounded-2xl dark:border-blue-800/50">
                <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <div>
                        <p className="mb-1 text-sm font-semibold text-gray-900 dark:text-white">
                            Reporte:{" "}
                            <span className="text-brand">
                                {nucleoActual?.label}
                            </span>
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            {NUCLEO_INFO[nucleo]}
                        </p>
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            Cada PDF incluye un{" "}
                            <strong>hash de verificación único</strong> — puede
                            validarse en{" "}
                            <span className="font-mono">
                                Reportes → Validar Reporte
                            </span>
                            .
                        </p>
                    </div>
                </div>
            </div>

            {/* Botones de descarga */}
            <div className="overflow-hidden bg-white border border-gray-100 shadow-sm dark:bg-gray-800 rounded-2xl dark:border-gray-700">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                        <Download className="w-5 h-5 text-brand" />
                        Descargar Reporte
                    </h3>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <button
                            onClick={generarPDF}
                            disabled={loadingPDF}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 transition-colors rounded-xl font-medium text-sm text-white shadow-md shadow-red-600/20 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FileText className="w-4 h-4" />
                            {loadingPDF ? "Abriendo PDF..." : "Descargar PDF"}
                        </button>
                        <button
                            onClick={generarExcel}
                            disabled={loadingExcel}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 transition-colors rounded-xl font-medium text-sm text-white shadow-md shadow-green-600/20 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FileSpreadsheet className="w-4 h-4" />
                            {loadingExcel
                                ? "Preparando Excel..."
                                : "Descargar Excel"}
                        </button>
                    </div>
                    <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                        Período seleccionado:{" "}
                        <strong className="text-gray-700 dark:text-gray-300">
                            {new Date(filtros.fecha_desde).toLocaleDateString(
                                "es-ES",
                            )}{" "}
                            —{" "}
                            {new Date(filtros.fecha_hasta).toLocaleDateString(
                                "es-ES",
                            )}
                        </strong>
                    </p>
                </div>
            </div>
        </DashboardLayout>
    );
}
