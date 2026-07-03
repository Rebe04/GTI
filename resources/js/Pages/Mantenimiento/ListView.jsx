import React, { useState } from "react";
import clsx from "clsx";
import { ChevronUp, ChevronDown, Minus } from "lucide-react";

const ESTADOS = ["Pendiente", "En Proceso", "Completado", "Cancelado"];

const ESTADO_BADGE = {
    Pendiente:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    "En Proceso":
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    Completado:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    Cancelado: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
};

const PRIORIDAD_BADGE = {
    Urgente: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    Alta: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    Media: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    Baja: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

const PRIORIDAD_ORDER = { Urgente: 0, Alta: 1, Media: 2, Baja: 3 };

function SortIcon({ active, dir }) {
    if (!active) return <Minus className="w-3 h-3 opacity-30" />;
    return dir === "asc" ? (
        <ChevronUp className="w-3 h-3" />
    ) : (
        <ChevronDown className="w-3 h-3" />
    );
}

export default function ListView({ mantenimientos, onSelect }) {
    const [filter, setFilter] = useState("todos");
    const [sort, setSort] = useState({ key: "fecha_programada", dir: "asc" });

    const toggleSort = (key) =>
        setSort((prev) =>
            prev.key === key
                ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
                : { key, dir: "asc" },
        );

    const filtered =
        filter === "todos"
            ? mantenimientos
            : mantenimientos.filter((m) => m.estado === filter);

    const sorted = [...filtered].sort((a, b) => {
        const mul = sort.dir === "asc" ? 1 : -1;
        if (sort.key === "prioridad") {
            return (
                mul *
                (PRIORIDAD_ORDER[a.prioridad] - PRIORIDAD_ORDER[b.prioridad])
            );
        }
        const va = a[sort.key] ?? "";
        const vb = b[sort.key] ?? "";
        return mul * (va < vb ? -1 : va > vb ? 1 : 0);
    });

    const Th = ({ label, sortKey }) => (
        <th
            scope="col"
            onClick={() => sortKey && toggleSort(sortKey)}
            className={clsx(
                "px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap",
                sortKey &&
                    "cursor-pointer select-none hover:text-gray-700 dark:hover:text-gray-200",
            )}
        >
            <span className="inline-flex items-center gap-1">
                {label}
                {sortKey && (
                    <SortIcon active={sort.key === sortKey} dir={sort.dir} />
                )}
            </span>
        </th>
    );

    return (
        <div className="space-y-4">
            {/* Filter tabs */}
            <div className="flex flex-wrap gap-2">
                {["todos", ...ESTADOS].map((f) => {
                    const count =
                        f === "todos"
                            ? mantenimientos.length
                            : mantenimientos.filter((m) => m.estado === f)
                                  .length;
                    return (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={clsx(
                                "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border",
                                filter === f
                                    ? "bg-brand text-white border-brand shadow-sm"
                                    : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-brand/50",
                            )}
                        >
                            {f === "todos" ? "Todos" : f}
                            <span
                                className={clsx(
                                    "ml-1.5 text-xs px-1.5 py-0.5 rounded-full",
                                    filter === f
                                        ? "bg-white/20 text-white"
                                        : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400",
                                )}
                            >
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                    <thead className="bg-gray-50 dark:bg-gray-700/60">
                        <tr>
                            <Th label="Título" sortKey="titulo" />
                            <Th label="Fecha" sortKey="fecha_programada" />
                            <Th label="Prioridad" sortKey="prioridad" />
                            <Th label="Técnico" sortKey={null} />
                            <Th label="Equipo / Área" sortKey={null} />
                            <Th label="Estado" sortKey="estado" />
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {sorted.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-10 text-center text-sm text-gray-400 dark:text-gray-500"
                                >
                                    Sin mantenimientos para este filtro
                                </td>
                            </tr>
                        )}
                        {sorted.map((m) => (
                            <tr
                                key={m.id}
                                onClick={() => onSelect(m)}
                                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
                            >
                                <td className="px-4 py-3 max-w-[260px]">
                                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                        {m.titulo}
                                    </p>
                                    {m.descripcion && (
                                        <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
                                            {m.descripcion}
                                        </p>
                                    )}
                                    {m.es_recurrente && (
                                        <span className="inline-flex items-center gap-1 mt-0.5 text-xs text-purple-500 dark:text-purple-400">
                                            ↻ c/{m.frecuencia_dias}d
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                    {m.fecha_programada}
                                </td>
                                <td className="px-4 py-3">
                                    <span
                                        className={clsx(
                                            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                                            PRIORIDAD_BADGE[m.prioridad] ??
                                                PRIORIDAD_BADGE["Media"],
                                        )}
                                    >
                                        {m.prioridad}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
                                    {m.tecnico?.name ?? (
                                        <span className="text-gray-400">—</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 max-w-[160px]">
                                    {m.equipo ? (
                                        <span className="truncate block">
                                            {m.equipo.tipo} {m.equipo.marca}
                                            <br />
                                            <span className="text-xs">
                                                {m.equipo.area?.nombre}
                                            </span>
                                        </span>
                                    ) : (
                                        (m.area?.nombre ?? (
                                            <span className="text-gray-400">
                                                —
                                            </span>
                                        ))
                                    )}
                                </td>
                                <td className="px-4 py-3">
                                    <span
                                        className={clsx(
                                            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                                            ESTADO_BADGE[m.estado],
                                        )}
                                    >
                                        {m.estado}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
