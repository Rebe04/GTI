import React, { useState } from "react";
import { router } from "@inertiajs/react";
import { GripVertical, User } from "lucide-react";
import clsx from "clsx";

const COLUMNS = [
    {
        id: "Pendiente",
        label: "Pendiente",
        color: "border-t-yellow-400",
        bg: "bg-yellow-50 dark:bg-yellow-900/10",
    },
    {
        id: "En Proceso",
        label: "En Proceso",
        color: "border-t-blue-500",
        bg: "bg-blue-50 dark:bg-blue-900/10",
    },
    {
        id: "Completado",
        label: "Completado",
        color: "border-t-green-500",
        bg: "bg-green-50 dark:bg-green-900/10",
    },
    {
        id: "Cancelado",
        label: "Cancelado",
        color: "border-t-gray-400",
        bg: "bg-gray-50 dark:bg-gray-800/50",
    },
];

const PRIORIDAD_BADGE = {
    Urgente: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    Alta: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    Media: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    Baja: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

function initials(name) {
    if (!name) return "?";
    return name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase();
}

function KanbanCard({ mantenimiento, onSelect, onDragStart }) {
    return (
        <div
            draggable
            onDragStart={(e) => onDragStart(e, mantenimiento.id)}
            onClick={() => onSelect(mantenimiento)}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group"
        >
            <div className="flex items-start gap-2">
                <GripVertical className="w-4 h-4 text-gray-300 dark:text-gray-600 mt-0.5 shrink-0 group-hover:text-gray-400 transition-colors" />
                <div className="flex-1 min-w-0">
                    {/* Priority badge */}
                    <div className="flex items-center justify-between mb-2">
                        <span
                            className={clsx(
                                "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                                PRIORIDAD_BADGE[mantenimiento.prioridad] ??
                                    PRIORIDAD_BADGE["Media"],
                            )}
                        >
                            {mantenimiento.prioridad}
                        </span>
                        {mantenimiento.es_recurrente && (
                            <span
                                className="text-xs text-gray-400 dark:text-gray-500"
                                title="Recurrente"
                            >
                                ↻
                            </span>
                        )}
                    </div>

                    {/* Title */}
                    <p className="text-sm font-medium text-gray-900 dark:text-white leading-tight mb-2 line-clamp-2">
                        {mantenimiento.titulo}
                    </p>

                    {/* Equipo/área chip */}
                    {(mantenimiento.equipo || mantenimiento.area) && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-2">
                            {mantenimiento.equipo
                                ? `${mantenimiento.equipo.tipo} ${mantenimiento.equipo.marca}`
                                : mantenimiento.area?.nombre}
                        </p>
                    )}

                    {/* Footer: fecha + avatar técnico */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                            {mantenimiento.fecha_programada}
                        </span>
                        {mantenimiento.tecnico ? (
                            <div
                                className="w-6 h-6 rounded-full bg-brand text-white flex items-center justify-center text-xs font-bold"
                                title={mantenimiento.tecnico.name}
                            >
                                {initials(mantenimiento.tecnico.name)}
                            </div>
                        ) : (
                            <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                <User className="w-3 h-3 text-gray-400" />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function KanbanView({ mantenimientos, onSelect, isAdmin }) {
    const [draggingId, setDraggingId] = useState(null);
    const [dragOverCol, setDragOverCol] = useState(null);

    // Optimistic local state for instant visual feedback
    const [localItems, setLocalItems] = useState(mantenimientos);

    // Keep in sync if parent refreshes
    React.useEffect(() => {
        setLocalItems(mantenimientos);
    }, [mantenimientos]);

    const handleDragStart = (e, id) => {
        e.dataTransfer.setData("mantenimientoId", String(id));
        setDraggingId(id);
    };

    const handleDragOver = (e, colId) => {
        e.preventDefault();
        setDragOverCol(colId);
    };

    const handleDrop = (e, newEstado) => {
        e.preventDefault();
        const id = parseInt(e.dataTransfer.getData("mantenimientoId"), 10);
        const item = localItems.find((m) => m.id === id);
        if (!item || item.estado === newEstado) {
            setDraggingId(null);
            setDragOverCol(null);
            return;
        }

        // Optimistic update
        setLocalItems((prev) =>
            prev.map((m) => (m.id === id ? { ...m, estado: newEstado } : m)),
        );
        setDraggingId(null);
        setDragOverCol(null);

        router.patch(
            route("mantenimientos.update", id),
            { estado: newEstado },
            { preserveScroll: true },
        );
    };

    const byEstado = (estado) => localItems.filter((m) => m.estado === estado);

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {COLUMNS.map((col) => {
                const cards = byEstado(col.id);
                const isDragTarget = dragOverCol === col.id;

                return (
                    <div
                        key={col.id}
                        onDragOver={(e) => handleDragOver(e, col.id)}
                        onDragLeave={() => setDragOverCol(null)}
                        onDrop={(e) => handleDrop(e, col.id)}
                        className={clsx(
                            "flex flex-col rounded-2xl border-2 border-t-4 transition-colors min-h-[200px]",
                            col.color,
                            isDragTarget
                                ? "border-brand bg-brand/5 dark:bg-brand/10"
                                : "border-gray-200 dark:border-gray-700 " +
                                      col.bg,
                        )}
                    >
                        {/* Column header */}
                        <div className="flex items-center justify-between px-4 py-3">
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                                {col.label}
                            </h4>
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 shadow-sm border border-gray-200 dark:border-gray-600">
                                {cards.length}
                            </span>
                        </div>

                        {/* Cards */}
                        <div className="flex-1 px-3 pb-3 space-y-2 overflow-y-auto max-h-[65vh]">
                            {cards.length === 0 && (
                                <div
                                    className={clsx(
                                        "rounded-xl border-2 border-dashed p-4 text-center text-xs text-gray-400 dark:text-gray-500",
                                        isDragTarget
                                            ? "border-brand"
                                            : "border-gray-200 dark:border-gray-700",
                                    )}
                                >
                                    {isDragTarget
                                        ? "Soltar aquí"
                                        : "Sin tareas"}
                                </div>
                            )}
                            {cards.map((m) => (
                                <KanbanCard
                                    key={m.id}
                                    mantenimiento={m}
                                    onSelect={onSelect}
                                    onDragStart={handleDragStart}
                                />
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
