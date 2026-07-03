import React, { useState } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, useForm, router } from "@inertiajs/react";
import {
    Calendar,
    List,
    Plus,
    X,
    Wrench,
    ChevronDown,
    AlertCircle,
    Repeat,
    Trash2,
    Edit3,
    CheckCircle,
} from "lucide-react";
import clsx from "clsx";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import CalendarView from "./CalendarView";
import ListView from "./ListView";

const ESTADOS = ["Pendiente", "En Proceso", "Completado", "Cancelado"];
const PRIORIDADES = ["Baja", "Media", "Alta", "Urgente"];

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

// ─── Select styled helper ─────────────────────────────────────────────────────
function SelectField({ id, value, onChange, children, className }) {
    return (
        <div className={clsx("relative", className)}>
            <select
                id={id}
                value={value}
                onChange={onChange}
                className="block w-full py-2 pl-3 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none pr-9 rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand"
            >
                {children}
            </select>
            <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
        </div>
    );
}

// ─── Detail / Edit modal ──────────────────────────────────────────────────────
function DetailModal({
    mantenimiento,
    onClose,
    isAdmin,
    isTecnico,
    equipos,
    tecnicos,
    areas,
}) {
    const [editing, setEditing] = useState(false);

    const { data, setData, patch, processing, errors, reset } = useForm({
        titulo: mantenimiento.titulo,
        descripcion: mantenimiento.descripcion ?? "",
        equipo_id: mantenimiento.equipo_id ?? "",
        area_id: mantenimiento.area_id ?? "",
        tecnico_id: mantenimiento.tecnico_id ?? "",
        fecha_programada: mantenimiento.fecha_programada,
        prioridad: mantenimiento.prioridad,
        estado: mantenimiento.estado,
        es_recurrente: mantenimiento.es_recurrente,
        frecuencia_dias: mantenimiento.frecuencia_dias ?? "",
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route("mantenimientos.update", mantenimiento.id), {
            preserveScroll: true,
            onSuccess: () => {
                setEditing(false);
                onClose();
            },
        });
    };

    const changeEstado = (nuevoEstado) => {
        router.patch(
            route("mantenimientos.update", mantenimiento.id),
            { estado: nuevoEstado },
            { preserveScroll: true, onSuccess: onClose },
        );
    };

    const destroy = () => {
        if (!confirm("¿Eliminar este mantenimiento?")) return;
        router.delete(route("mantenimientos.destroy", mantenimiento.id), {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    if (editing) {
        return (
            <form onSubmit={submit} className="p-6 space-y-4">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        Editar Mantenimiento
                    </h3>
                    <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div>
                    <InputLabel htmlFor="e_titulo" value="Título *" />
                    <TextInput
                        id="e_titulo"
                        value={data.titulo}
                        onChange={(e) => setData("titulo", e.target.value)}
                        className="block w-full mt-1"
                        required
                    />
                    <InputError message={errors.titulo} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor="e_desc" value="Descripción" />
                    <textarea
                        id="e_desc"
                        value={data.descripcion}
                        onChange={(e) => setData("descripcion", e.target.value)}
                        rows={3}
                        className="block w-full mt-1 text-sm border-gray-300 rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <InputLabel
                            htmlFor="e_fecha"
                            value="Fecha programada *"
                        />
                        <TextInput
                            id="e_fecha"
                            type="date"
                            value={data.fecha_programada}
                            onChange={(e) =>
                                setData("fecha_programada", e.target.value)
                            }
                            className="block w-full mt-1"
                            required
                        />
                    </div>
                    <div>
                        <InputLabel htmlFor="e_prior" value="Prioridad" />
                        <SelectField
                            id="e_prior"
                            value={data.prioridad}
                            onChange={(e) =>
                                setData("prioridad", e.target.value)
                            }
                            className="mt-1"
                        >
                            {PRIORIDADES.map((p) => (
                                <option key={p}>{p}</option>
                            ))}
                        </SelectField>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <InputLabel htmlFor="e_estado" value="Estado" />
                        <SelectField
                            id="e_estado"
                            value={data.estado}
                            onChange={(e) => setData("estado", e.target.value)}
                            className="mt-1"
                        >
                            {ESTADOS.map((s) => (
                                <option key={s}>{s}</option>
                            ))}
                        </SelectField>
                    </div>
                    <div>
                        <InputLabel htmlFor="e_tecnico" value="Técnico" />
                        <SelectField
                            id="e_tecnico"
                            value={data.tecnico_id}
                            onChange={(e) =>
                                setData("tecnico_id", e.target.value)
                            }
                            className="mt-1"
                        >
                            <option value="">Sin asignar</option>
                            {tecnicos.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.name}
                                </option>
                            ))}
                        </SelectField>
                    </div>
                </div>

                <div>
                    <InputLabel htmlFor="e_equipo" value="Equipo" />
                    <SelectField
                        id="e_equipo"
                        value={data.equipo_id}
                        onChange={(e) => setData("equipo_id", e.target.value)}
                        className="mt-1"
                    >
                        <option value="">Sin equipo específico</option>
                        {equipos.map((eq) => (
                            <option key={eq.id} value={eq.id}>
                                {eq.tipo} {eq.marca} {eq.modelo}
                                {eq.area ? ` — ${eq.area.nombre}` : ""}
                            </option>
                        ))}
                    </SelectField>
                </div>

                <div className="flex items-center gap-3 pt-1">
                    <input
                        type="checkbox"
                        id="e_recurrente"
                        checked={data.es_recurrente}
                        onChange={(e) =>
                            setData("es_recurrente", e.target.checked)
                        }
                        className="w-4 h-4 border-gray-300 rounded text-brand focus:ring-brand"
                    />
                    <InputLabel
                        htmlFor="e_recurrente"
                        value="Tarea recurrente"
                        className="!mb-0"
                    />
                </div>

                {data.es_recurrente && (
                    <div>
                        <InputLabel
                            htmlFor="e_freq"
                            value="Repetir cada (días)"
                        />
                        <TextInput
                            id="e_freq"
                            type="number"
                            min="1"
                            value={data.frecuencia_dias}
                            onChange={(e) =>
                                setData("frecuencia_dias", e.target.value)
                            }
                            className="block w-full mt-1"
                        />
                    </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                    <SecondaryButton
                        type="button"
                        onClick={() => setEditing(false)}
                    >
                        Cancelar
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={processing}>
                        Guardar cambios
                    </PrimaryButton>
                </div>
            </form>
        );
    }

    // ── Read-only view ──
    return (
        <div className="p-6">
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                            className={clsx(
                                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                                ESTADO_BADGE[mantenimiento.estado],
                            )}
                        >
                            {mantenimiento.estado}
                        </span>
                        <span
                            className={clsx(
                                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                                PRIORIDAD_BADGE[mantenimiento.prioridad],
                            )}
                        >
                            {mantenimiento.prioridad}
                        </span>
                        {mantenimiento.es_recurrente && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                <Repeat className="w-3 h-3" /> Recurrente{" "}
                                {mantenimiento.frecuencia_dias
                                    ? `(c/${mantenimiento.frecuencia_dias}d)`
                                    : ""}
                            </span>
                        )}
                    </div>
                    <h3 className="text-lg font-bold leading-tight text-gray-900 dark:text-white">
                        {mantenimiento.titulo}
                    </h3>
                </div>
                <button
                    onClick={onClose}
                    className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 shrink-0"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="space-y-3 text-sm">
                {mantenimiento.descripcion && (
                    <p className="p-3 text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                        {mantenimiento.descripcion}
                    </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">
                            Fecha programada
                        </p>
                        <p className="font-medium text-gray-900 dark:text-white">
                            {mantenimiento.fecha_programada}
                        </p>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">
                            Técnico
                        </p>
                        <p className="font-medium text-gray-900 dark:text-white">
                            {mantenimiento.tecnico?.name ?? "Sin asignar"}
                        </p>
                    </div>
                </div>

                {mantenimiento.equipo && (
                    <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">
                            Equipo
                        </p>
                        <p className="font-medium text-gray-900 dark:text-white">
                            {mantenimiento.equipo.tipo}{" "}
                            {mantenimiento.equipo.marca}{" "}
                            {mantenimiento.equipo.modelo}
                        </p>
                        {mantenimiento.equipo.area && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {mantenimiento.equipo.area.nombre}
                            </p>
                        )}
                    </div>
                )}

                {mantenimiento.area && !mantenimiento.equipo && (
                    <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">
                            Área
                        </p>
                        <p className="font-medium text-gray-900 dark:text-white">
                            {mantenimiento.area.nombre}
                        </p>
                    </div>
                )}
            </div>

            {/* Quick status change */}
            {(isAdmin || isTecnico) && mantenimiento.estado !== "Cancelado" && (
                <div className="pt-4 mt-5 border-t border-gray-100 dark:border-gray-700">
                    <p className="mb-2 text-xs font-semibold tracking-wider text-gray-400 uppercase dark:text-gray-500">
                        Cambiar estado
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {ESTADOS.filter((s) => s !== mantenimiento.estado).map(
                            (s) => (
                                <button
                                    key={s}
                                    onClick={() => changeEstado(s)}
                                    className={clsx(
                                        "px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors",
                                        s === "Completado"
                                            ? "border-green-300 text-green-700 hover:bg-green-50 dark:border-green-700 dark:text-green-400 dark:hover:bg-green-900/20"
                                            : "border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700/50",
                                    )}
                                >
                                    {s === "Completado" && (
                                        <CheckCircle className="inline w-3 h-3 mr-1" />
                                    )}
                                    {s}
                                </button>
                            ),
                        )}
                    </div>
                </div>
            )}

            {/* Admin actions */}
            {isAdmin && (
                <div className="flex justify-between pt-4 mt-5 border-t border-gray-100 dark:border-gray-700">
                    <button
                        onClick={destroy}
                        className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" /> Eliminar
                    </button>
                    <button
                        onClick={() => setEditing(true)}
                        className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium bg-brand text-white rounded-xl hover:bg-brand/90 transition-colors"
                    >
                        <Edit3 className="w-4 h-4" /> Editar
                    </button>
                </div>
            )}
        </div>
    );
}

// ─── Create modal ─────────────────────────────────────────────────────────────
function CreateModal({ onClose, equipos, tecnicos, areas }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        titulo: "",
        descripcion: "",
        equipo_id: "",
        area_id: "",
        tecnico_id: "",
        fecha_programada: new Date().toISOString().split("T")[0],
        prioridad: "Media",
        estado: "Pendiente",
        es_recurrente: false,
        frecuencia_dias: "",
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("mantenimientos.store"), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <form onSubmit={submit} className="p-6 space-y-4">
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Programar Mantenimiento
                </h3>
                <button
                    type="button"
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div>
                <InputLabel htmlFor="c_titulo" value="Título *" />
                <TextInput
                    id="c_titulo"
                    value={data.titulo}
                    onChange={(e) => setData("titulo", e.target.value)}
                    className="block w-full mt-1"
                    placeholder="Ej: Limpieza de gabinetes — Dirección TI"
                    required
                />
                <InputError message={errors.titulo} className="mt-1" />
            </div>

            <div>
                <InputLabel htmlFor="c_desc" value="Descripción" />
                <textarea
                    id="c_desc"
                    value={data.descripcion}
                    onChange={(e) => setData("descripcion", e.target.value)}
                    rows={2}
                    placeholder="Detalles del mantenimiento..."
                    className="block w-full mt-1 text-sm border-gray-300 rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand"
                />
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <InputLabel htmlFor="c_fecha" value="Fecha programada *" />
                    <TextInput
                        id="c_fecha"
                        type="date"
                        value={data.fecha_programada}
                        onChange={(e) =>
                            setData("fecha_programada", e.target.value)
                        }
                        className="block w-full mt-1"
                        required
                    />
                    <InputError
                        message={errors.fecha_programada}
                        className="mt-1"
                    />
                </div>
                <div>
                    <InputLabel htmlFor="c_prior" value="Prioridad" />
                    <SelectField
                        id="c_prior"
                        value={data.prioridad}
                        onChange={(e) => setData("prioridad", e.target.value)}
                        className="mt-1"
                    >
                        {PRIORIDADES.map((p) => (
                            <option key={p}>{p}</option>
                        ))}
                    </SelectField>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <InputLabel
                        htmlFor="c_tecnico"
                        value="Técnico responsable"
                    />
                    <SelectField
                        id="c_tecnico"
                        value={data.tecnico_id}
                        onChange={(e) => setData("tecnico_id", e.target.value)}
                        className="mt-1"
                    >
                        <option value="">Sin asignar</option>
                        {tecnicos.map((t) => (
                            <option key={t.id} value={t.id}>
                                {t.name}
                            </option>
                        ))}
                    </SelectField>
                </div>
                <div>
                    <InputLabel
                        htmlFor="c_area"
                        value="Área (si no hay equipo)"
                    />
                    <SelectField
                        id="c_area"
                        value={data.area_id}
                        onChange={(e) => setData("area_id", e.target.value)}
                        className="mt-1"
                    >
                        <option value="">Sin área</option>
                        {areas.map((a) => (
                            <option key={a.id} value={a.id}>
                                {a.nombre}
                            </option>
                        ))}
                    </SelectField>
                </div>
            </div>

            <div>
                <InputLabel
                    htmlFor="c_equipo"
                    value="Equipo específico (opcional)"
                />
                <SelectField
                    id="c_equipo"
                    value={data.equipo_id}
                    onChange={(e) => setData("equipo_id", e.target.value)}
                    className="mt-1"
                >
                    <option value="">Sin equipo específico</option>
                    {equipos.map((eq) => (
                        <option key={eq.id} value={eq.id}>
                            {eq.tipo} {eq.marca} {eq.modelo}
                            {eq.area ? ` — ${eq.area.nombre}` : ""}
                        </option>
                    ))}
                </SelectField>
            </div>

            <div className="flex items-center gap-3">
                <input
                    type="checkbox"
                    id="c_recurrente"
                    checked={data.es_recurrente}
                    onChange={(e) => setData("es_recurrente", e.target.checked)}
                    className="w-4 h-4 border-gray-300 rounded text-brand focus:ring-brand"
                />
                <InputLabel
                    htmlFor="c_recurrente"
                    value="Tarea recurrente (se reprogramará al completarse)"
                    className="!mb-0 cursor-pointer"
                />
            </div>

            {data.es_recurrente && (
                <div>
                    <InputLabel
                        htmlFor="c_freq"
                        value="Repetir cada (días) *"
                    />
                    <TextInput
                        id="c_freq"
                        type="number"
                        min="1"
                        value={data.frecuencia_dias}
                        onChange={(e) =>
                            setData("frecuencia_dias", e.target.value)
                        }
                        className="block w-full mt-1"
                        required
                    />
                    <InputError
                        message={errors.frecuencia_dias}
                        className="mt-1"
                    />
                </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
                <SecondaryButton type="button" onClick={onClose}>
                    Cancelar
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={processing}>
                    {processing ? "Guardando..." : "Programar"}
                </PrimaryButton>
            </div>
        </form>
    );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function Index({
    mantenimientos,
    tecnicos,
    areas,
    equipos,
    isAdmin,
    isTecnico,
}) {
    const [view, setView] = useState("calendar");
    const [showCreate, setShowCreate] = useState(false);
    const [selected, setSelected] = useState(null);

    const total = mantenimientos.length;
    const pendiente = mantenimientos.filter(
        (m) => m.estado === "Pendiente",
    ).length;
    const enProceso = mantenimientos.filter(
        (m) => m.estado === "En Proceso",
    ).length;
    const completado = mantenimientos.filter(
        (m) => m.estado === "Completado",
    ).length;

    return (
        <DashboardLayout>
            <Head title="Mantenimiento Preventivo" />

            {/* Page header */}
            <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
                        <Wrench className="w-6 h-6 text-brand" />
                        Mantenimiento Preventivo
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Planificación y seguimiento de tareas de mantenimiento
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {/* View toggle */}
                    <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-700/60 rounded-xl">
                        <button
                            onClick={() => setView("calendar")}
                            className={clsx(
                                "flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all",
                                view === "calendar"
                                    ? "bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white"
                                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200",
                            )}
                        >
                            <Calendar className="w-4 h-4" /> Calendario
                        </button>
                        <button
                            onClick={() => setView("lista")}
                            className={clsx(
                                "flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all",
                                view === "lista"
                                    ? "bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white"
                                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200",
                            )}
                        >
                            <List className="w-4 h-4" /> Lista
                        </button>
                    </div>

                    {isAdmin && (
                        <button
                            onClick={() => setShowCreate(true)}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white transition-colors shadow-sm bg-brand rounded-xl hover:bg-brand/90 shadow-brand/20"
                        >
                            <Plus className="w-4 h-4" /> Programar
                        </button>
                    )}
                </div>
            </div>

            {/* Stats strip */}
            <div className="grid grid-cols-2 gap-3 mb-6 sm:grid-cols-4">
                {[
                    {
                        label: "Total",
                        value: total,
                        color: "text-gray-700 dark:text-gray-200",
                    },
                    {
                        label: "Pendiente",
                        value: pendiente,
                        color: "text-yellow-600 dark:text-yellow-400",
                    },
                    {
                        label: "En Proceso",
                        value: enProceso,
                        color: "text-blue-600 dark:text-blue-400",
                    },
                    {
                        label: "Completado",
                        value: completado,
                        color: "text-green-600 dark:text-green-400",
                    },
                ].map((s) => (
                    <div
                        key={s.label}
                        className="px-4 py-3 bg-white border border-gray-100 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700"
                    >
                        <p className="mb-1 text-xs text-gray-400 dark:text-gray-500">
                            {s.label}
                        </p>
                        <p className={clsx("text-2xl font-bold", s.color)}>
                            {s.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Empty state */}
            {mantenimientos.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
                    <AlertCircle className="w-12 h-12 mb-3 opacity-30" />
                    <p className="font-medium">
                        Sin mantenimientos programados
                    </p>
                    {isAdmin && (
                        <button
                            onClick={() => setShowCreate(true)}
                            className="mt-3 text-sm text-brand hover:underline"
                        >
                            Programar el primero
                        </button>
                    )}
                </div>
            )}

            {/* Views */}
            {mantenimientos.length > 0 && (
                <>
                    {view === "calendar" && (
                        <CalendarView
                            mantenimientos={mantenimientos}
                            onSelect={setSelected}
                        />
                    )}
                    {view === "lista" && (
                        <ListView
                            mantenimientos={mantenimientos}
                            onSelect={setSelected}
                        />
                    )}
                </>
            )}

            {/* Create modal */}
            <Modal
                show={showCreate}
                onClose={() => setShowCreate(false)}
                maxWidth="lg"
            >
                <CreateModal
                    onClose={() => setShowCreate(false)}
                    equipos={equipos}
                    tecnicos={tecnicos}
                    areas={areas}
                />
            </Modal>

            {/* Detail / edit modal */}
            <Modal
                show={!!selected}
                onClose={() => setSelected(null)}
                maxWidth="lg"
            >
                {selected && (
                    <DetailModal
                        mantenimiento={selected}
                        onClose={() => setSelected(null)}
                        isAdmin={isAdmin}
                        isTecnico={isTecnico}
                        equipos={equipos}
                        tecnicos={tecnicos}
                        areas={areas}
                    />
                )}
            </Modal>
        </DashboardLayout>
    );
}
