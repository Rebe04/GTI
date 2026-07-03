import React from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link } from "@inertiajs/react";
import {
    MonitorSmartphone,
    Key,
    Clock,
    AlertTriangle,
    Wrench,
    ListChecks,
    CheckCircle2,
    MessageSquare,
} from "lucide-react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Legend,
} from "recharts";

const BADGE_COLORS = {
    red: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    rose: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
    amber: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    green: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    gray: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

export default function Dashboard({
    userRole = "Usuario",
    stats = {},
    chartMain = [],
    chartSecondary = [],
    recentLeft = [],
    recentRight = [],
    titleLeft = "",
    titleRight = "",
}) {
    // ─── KPIs por rol ───────────────────────────────────────────
    const kpis =
        userRole === "SuperAdmin"
            ? [
                  {
                      title: "Equipos Totales",
                      value: stats.equiposTotales,
                      icon: MonitorSmartphone,
                      color: "text-blue-600 dark:text-blue-400",
                      bg: "bg-blue-100 dark:bg-blue-900/40",
                      trend: "inventario",
                  },
                  {
                      title: "Licencias por Vencer",
                      value: stats.licenciasVencer,
                      icon: Key,
                      color: "text-amber-600 dark:text-amber-400",
                      bg: "bg-amber-100 dark:bg-amber-900/40",
                      trend: stats.licenciasVencer > 0 ? "Crítico" : "Al día",
                  },
                  {
                      title: "SLA Vencido",
                      value: stats.slaVencidos,
                      icon: Clock,
                      color: "text-red-600 dark:text-red-400",
                      bg: "bg-red-100 dark:bg-red-900/40",
                      trend: stats.slaVencidos > 0 ? "Urgente" : "OK",
                  },
                  {
                      title: "Tickets Críticos",
                      value: stats.ticketsCriticos,
                      icon: AlertTriangle,
                      color: "text-brand dark:text-brand-light",
                      bg: "bg-brand/20 dark:bg-brand/20",
                      trend: "Atención",
                  },
              ]
            : userRole === "Tecnico"
              ? [
                    {
                        title: "Tickets Asignados",
                        value: stats.ticketsAsignados,
                        icon: MessageSquare,
                        color: "text-blue-600 dark:text-blue-400",
                        bg: "bg-blue-100 dark:bg-blue-900/40",
                        trend: "activos",
                    },
                    {
                        title: "Mantenimientos Semana",
                        value: stats.mantenimientosSemana,
                        icon: Wrench,
                        color: "text-green-600 dark:text-green-400",
                        bg: "bg-green-100 dark:bg-green-900/40",
                        trend: "esta semana",
                    },
                    {
                        title: "Tareas de Proyecto",
                        value: stats.tareasPendientes,
                        icon: ListChecks,
                        color: "text-purple-600 dark:text-purple-400",
                        bg: "bg-purple-100 dark:bg-purple-900/40",
                        trend: "pendientes",
                    },
                    {
                        title: "SLA en Riesgo",
                        value: stats.slaRiesgo,
                        icon: Clock,
                        color: "text-red-600 dark:text-red-400",
                        bg: "bg-red-100 dark:bg-red-900/40",
                        trend: stats.slaRiesgo > 0 ? "Urgente" : "OK",
                    },
                ]
              : [
                    {
                        title: "Mis Tickets Abiertos",
                        value: stats.ticketsAbiertos,
                        icon: MessageSquare,
                        color: "text-rose-600 dark:text-rose-400",
                        bg: "bg-rose-100 dark:bg-rose-900/40",
                        trend: "activos",
                    },
                    {
                        title: "Mis Equipos",
                        value: stats.misEquipos,
                        icon: MonitorSmartphone,
                        color: "text-blue-600 dark:text-blue-400",
                        bg: "bg-blue-100 dark:bg-blue-900/40",
                        trend: "asignados",
                    },
                    {
                        title: "Próximos Mantenimientos",
                        value: stats.proximosMantenimientos,
                        icon: Wrench,
                        color: "text-amber-600 dark:text-amber-400",
                        bg: "bg-amber-100 dark:bg-amber-900/40",
                        trend: "próximos 15 días",
                    },
                    {
                        title: "Resueltos este Mes",
                        value: stats.ticketsResueltos,
                        icon: CheckCircle2,
                        color: "text-green-600 dark:text-green-400",
                        bg: "bg-green-100 dark:bg-green-900/40",
                        trend: "este mes",
                    },
                ];

    // ─── Cabeceras tabla derecha por rol ────────────────────────
    const rightCols = {
        SuperAdmin: ["Equipo", "Área", "Intervenc."],
        Tecnico: ["Mantenimiento", "Prioridad", "Fecha"],
        Usuario: ["Mantenimiento", "Prioridad", "Fecha"],
    }[userRole] ?? ["Elemento", "Detalle", ""];

    return (
        <DashboardLayout>
            <Head title="Dashboard" />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 gap-6 mb-8 sm:grid-cols-2 lg:grid-cols-4">
                {kpis.map((kpi, idx) => (
                    <div
                        key={idx}
                        className="overflow-hidden transition-shadow bg-white border border-gray-100 shadow-sm dark:bg-gray-800 rounded-2xl dark:border-gray-700 hover:shadow-lg"
                    >
                        <div className="flex items-center justify-between p-6">
                            <div>
                                <p className="text-sm font-medium text-gray-500 truncate dark:text-gray-400">
                                    {kpi.title}
                                </p>
                                <div className="flex items-baseline mt-1">
                                    <p className="text-3xl font-semibold text-gray-900 dark:text-white">
                                        {kpi.value ?? 0}
                                    </p>
                                    <span className="ml-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                                        {kpi.trend}
                                    </span>
                                </div>
                            </div>
                            <div className={`p-4 rounded-full ${kpi.bg}`}>
                                <kpi.icon className={`w-8 h-8 ${kpi.color}`} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 gap-6 mb-8 lg:grid-cols-3">
                {/* SuperAdmin: área chart (2/3) + bar chart equipos (1/3) */}
                {userRole === "SuperAdmin" && (
                    <>
                        <div className="p-6 bg-white border border-gray-100 shadow-sm lg:col-span-2 dark:bg-gray-800 rounded-2xl dark:border-gray-700">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                    Estadísticas Globales de Intervenciones
                                </h3>
                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-light">
                                    Mensual
                                </span>
                            </div>
                            <div className="w-full h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart
                                        data={chartMain}
                                        margin={{
                                            top: 10,
                                            right: 30,
                                            left: 0,
                                            bottom: 0,
                                        }}
                                    >
                                        <defs>
                                            <linearGradient
                                                id="colorHw"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="5%"
                                                    stopColor="#10b981"
                                                    stopOpacity={0.3}
                                                />
                                                <stop
                                                    offset="95%"
                                                    stopColor="#10b981"
                                                    stopOpacity={0}
                                                />
                                            </linearGradient>
                                            <linearGradient
                                                id="colorSw"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="5%"
                                                    stopColor="#3b82f6"
                                                    stopOpacity={0.3}
                                                />
                                                <stop
                                                    offset="95%"
                                                    stopColor="#3b82f6"
                                                    stopOpacity={0}
                                                />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                            stroke="#374151"
                                            opacity={0.2}
                                        />
                                        <XAxis
                                            dataKey="name"
                                            axisLine={false}
                                            tickLine={false}
                                            className="text-xs text-gray-500"
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            className="text-xs text-gray-500"
                                        />
                                        <RechartsTooltip
                                            contentStyle={{
                                                borderRadius: "12px",
                                                border: "none",
                                                boxShadow:
                                                    "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                                            }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="Hardware"
                                            stroke="#10b981"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#colorHw)"
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="Software"
                                            stroke="#3b82f6"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#colorSw)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="p-6 bg-white border border-gray-100 shadow-sm dark:bg-gray-800 rounded-2xl dark:border-gray-700">
                            <h3 className="mb-6 text-lg font-bold text-gray-900 dark:text-white">
                                Equipos por Tipo
                            </h3>
                            <div className="w-full h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartSecondary}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                            stroke="#374151"
                                            opacity={0.2}
                                        />
                                        <XAxis
                                            dataKey="name"
                                            axisLine={false}
                                            tickLine={false}
                                            className="text-xs"
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            width={30}
                                            className="text-xs"
                                        />
                                        <RechartsTooltip
                                            cursor={{ fill: "transparent" }}
                                            contentStyle={{
                                                borderRadius: "12px",
                                                border: "none",
                                            }}
                                        />
                                        <Bar
                                            dataKey="cantidad"
                                            fill="#8b5cf6"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </>
                )}

                {/* Técnico: bar chart mis tickets (ancho completo) */}
                {userRole === "Tecnico" && (
                    <div className="p-6 bg-white border border-gray-100 shadow-sm lg:col-span-3 dark:bg-gray-800 rounded-2xl dark:border-gray-700">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                Mis Tickets — Últimos 6 Meses
                            </h3>
                            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-light">
                                Mensual
                            </span>
                        </div>
                        <div className="w-full h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={chartMain}
                                    margin={{
                                        top: 5,
                                        right: 30,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="#374151"
                                        opacity={0.2}
                                    />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        className="text-xs"
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        width={30}
                                        className="text-xs"
                                    />
                                    <RechartsTooltip
                                        cursor={{ fill: "transparent" }}
                                        contentStyle={{
                                            borderRadius: "12px",
                                            border: "none",
                                        }}
                                    />
                                    <Legend />
                                    <Bar
                                        dataKey="Resueltos"
                                        fill="#10b981"
                                        radius={[4, 4, 0, 0]}
                                    />
                                    <Bar
                                        dataKey="Abiertos"
                                        fill="#f59e0b"
                                        radius={[4, 4, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Usuario: panel informativo sin gráficas complejas */}
                {userRole === "Usuario" && (
                    <div className="flex items-center justify-center p-8 bg-white border border-gray-100 shadow-sm lg:col-span-3 dark:bg-gray-800 rounded-2xl dark:border-gray-700 min-h-40">
                        <div className="max-w-sm text-center">
                            <MonitorSmartphone className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                            <p className="mb-1 text-base font-semibold text-gray-700 dark:text-gray-300">
                                Tu espacio de trabajo
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Consulta el estado de tus tickets activos y los
                                mantenimientos programados en tu equipo en la
                                sección inferior. Para abrir un nuevo ticket, ve
                                al módulo de{" "}
                                <Link
                                    href={route("tickets.index")}
                                    className="font-medium text-brand hover:underline"
                                >
                                    Soporte
                                </Link>
                                .
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Row Lists */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Panel Izquierdo — lista unificada */}
                <div className="p-6 overflow-hidden bg-white border border-gray-100 shadow-sm dark:bg-gray-800 rounded-2xl dark:border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                            {titleLeft}
                        </h3>
                        {userRole === "SuperAdmin" && (
                            <button className="text-sm font-medium text-brand hover:underline">
                                Ver log
                            </button>
                        )}
                        {userRole !== "SuperAdmin" && (
                            <Link
                                href={route("tickets.index")}
                                className="text-sm font-medium text-brand hover:underline"
                            >
                                Ver todos
                            </Link>
                        )}
                    </div>
                    {recentLeft.length === 0 ? (
                        <p className="py-6 text-sm text-center text-gray-400 dark:text-gray-500">
                            Sin registros recientes.
                        </p>
                    ) : (
                        <ul className="divide-y divide-gray-100 dark:divide-gray-700/50">
                            {recentLeft.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex items-center justify-between py-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center justify-center w-8 h-8 bg-gray-100 rounded-full dark:bg-gray-700 shrink-0">
                                            <span className="text-xs font-bold text-gray-600 dark:text-gray-300">
                                                {item.title
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                {item.title}
                                            </p>
                                            <p className="w-48 text-xs text-gray-500 truncate dark:text-gray-400 sm:w-64">
                                                {item.subtitle}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1 ml-2 shrink-0">
                                        {item.badge && (
                                            <span
                                                className={`text-xs px-2 py-0.5 rounded-full font-medium ${BADGE_COLORS[item.badgeColor] ?? BADGE_COLORS.gray}`}
                                            >
                                                {item.badge}
                                            </span>
                                        )}
                                        <span className="text-xs text-gray-400 whitespace-nowrap">
                                            {item.time}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Panel Derecho — tabla unificada */}
                <div className="p-6 overflow-hidden bg-white border border-gray-100 shadow-sm dark:bg-gray-800 rounded-2xl dark:border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                            {titleRight}
                        </h3>
                        {userRole === "SuperAdmin" && (
                            <Link
                                href={route("equipos.index")}
                                className="text-sm font-medium text-brand hover:underline"
                            >
                                Ver todos
                            </Link>
                        )}
                        {userRole === "Tecnico" && (
                            <Link
                                href={route("mantenimientos.index")}
                                className="text-sm font-medium text-brand hover:underline"
                            >
                                Ver todo
                            </Link>
                        )}
                    </div>
                    <div className="overflow-x-auto">
                        {recentRight.length === 0 ? (
                            <p className="py-6 text-sm text-center text-gray-400 dark:text-gray-500">
                                Sin registros próximos.
                            </p>
                        ) : (
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-500 uppercase rounded-lg dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50">
                                    <tr>
                                        <th className="px-4 py-3 font-medium rounded-l-lg">
                                            {rightCols[0]}
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            {rightCols[1]}
                                        </th>
                                        <th className="px-4 py-3 font-medium text-right rounded-r-lg">
                                            {rightCols[2]}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                    {recentRight.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/20"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-gray-900 dark:text-white">
                                                    {item.col1_main}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    {item.col1_sub}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                                {item.col2}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-right text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                                {item.meta}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
