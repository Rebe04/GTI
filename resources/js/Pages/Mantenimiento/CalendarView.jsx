import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MONTHS = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
];

const PRIORIDAD_COLOR = {
    Urgente: "bg-red-500 text-white",
    Alta: "bg-orange-400 text-white",
    Media: "bg-yellow-400 text-gray-900",
    Baja: "bg-green-400 text-white",
};

const ESTADO_COLOR = {
    Pendiente: "border-l-yellow-400",
    "En Proceso": "border-l-blue-400",
    Completado: "border-l-green-500",
    Cancelado: "border-l-gray-400",
};

export default function CalendarView({ mantenimientos, onSelect }) {
    const today = new Date();
    const [current, setCurrent] = useState({
        year: today.getFullYear(),
        month: today.getMonth(),
    });

    const prev = () =>
        setCurrent(({ year, month }) =>
            month === 0
                ? { year: year - 1, month: 11 }
                : { year, month: month - 1 },
        );

    const next = () =>
        setCurrent(({ year, month }) =>
            month === 11
                ? { year: year + 1, month: 0 }
                : { year, month: month + 1 },
        );

    // Build grid: 6 weeks × 7 days
    const cells = useMemo(() => {
        const firstDay = new Date(current.year, current.month, 1).getDay();
        const daysInMonth = new Date(
            current.year,
            current.month + 1,
            0,
        ).getDate();
        const result = [];
        for (let i = 0; i < firstDay; i++) result.push(null);
        for (let d = 1; d <= daysInMonth; d++) result.push(d);
        while (result.length % 7 !== 0) result.push(null);
        return result;
    }, [current]);

    // Index mantenimientos by day string "YYYY-MM-DD"
    const byDay = useMemo(() => {
        const map = {};
        mantenimientos.forEach((m) => {
            const key = m.fecha_programada; // already "YYYY-MM-DD"
            if (!map[key]) map[key] = [];
            map[key].push(m);
        });
        return map;
    }, [mantenimientos]);

    const pad = (n) => String(n).padStart(2, "0");

    const isToday = (d) =>
        d &&
        d === today.getDate() &&
        current.month === today.getMonth() &&
        current.year === today.getFullYear();

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
            {/* Navigation */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                <button
                    onClick={prev}
                    className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                    <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white capitalize">
                    {MONTHS[current.month]} {current.year}
                </h3>
                <button
                    onClick={next}
                    className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                    <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-gray-100 dark:border-gray-700">
                {DAYS.map((d) => (
                    <div
                        key={d}
                        className="py-2 text-center text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
                    >
                        {d}
                    </div>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7 auto-rows-[minmax(80px,auto)]">
                {cells.map((day, idx) => {
                    const key = day
                        ? `${current.year}-${pad(current.month + 1)}-${pad(day)}`
                        : null;
                    const events = (key && byDay[key]) || [];

                    return (
                        <div
                            key={idx}
                            className={clsx(
                                "border-b border-r border-gray-100 dark:border-gray-700/50 p-1 min-h-[80px]",
                                !day && "bg-gray-50/50 dark:bg-gray-900/30",
                                idx % 7 === 0 && "border-l-0",
                            )}
                        >
                            {day && (
                                <>
                                    <span
                                        className={clsx(
                                            "inline-flex w-6 h-6 items-center justify-center rounded-full text-xs font-medium mb-1",
                                            isToday(day)
                                                ? "bg-brand text-white"
                                                : "text-gray-700 dark:text-gray-300",
                                        )}
                                    >
                                        {day}
                                    </span>
                                    <div className="space-y-0.5">
                                        {events.slice(0, 3).map((m) => (
                                            <button
                                                key={m.id}
                                                onClick={() => onSelect(m)}
                                                className={clsx(
                                                    "w-full text-left text-xs px-1.5 py-0.5 rounded border-l-2 truncate",
                                                    ESTADO_COLOR[m.estado] ??
                                                        "border-l-gray-300",
                                                    m.estado === "Completado"
                                                        ? "bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300"
                                                        : m.estado ===
                                                            "Cancelado"
                                                          ? "bg-gray-100 dark:bg-gray-700/50 text-gray-500 line-through"
                                                          : "bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300",
                                                )}
                                                title={m.titulo}
                                            >
                                                {m.titulo}
                                            </button>
                                        ))}
                                        {events.length > 3 && (
                                            <p className="text-xs text-gray-400 pl-1">
                                                +{events.length - 3} más
                                            </p>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 px-6 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/20">
                {Object.entries(ESTADO_COLOR).map(([estado, cls]) => (
                    <span
                        key={estado}
                        className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"
                    >
                        <span
                            className={clsx(
                                "w-3 h-3 rounded-sm border-l-2",
                                cls,
                                "bg-blue-50 dark:bg-blue-900/20",
                            )}
                        />
                        {estado}
                    </span>
                ))}
            </div>
        </div>
    );
}
