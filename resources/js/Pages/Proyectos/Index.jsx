import React, { useState } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, useForm, router, Link } from "@inertiajs/react";
import {
    FolderKanban,
    Plus,
    X,
    ChevronRight,
    ClipboardList,
    ChevronDown,
} from "lucide-react";
import clsx from "clsx";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";

const ESTADO_PROJECT = {
    Activo: {
        badge: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
        dot: "bg-green-500",
    },
    Pausado: {
        badge: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
        dot: "bg-yellow-500",
    },
    Completado: {
        badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        dot: "bg-blue-500",
    },
    Cancelado: {
        badge: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
        dot: "bg-gray-400",
    },
};

function SelectField({ id, value, onChange, children }) {
    return (
        <div className="relative">
            <select
                id={id}
                value={value}
                onChange={onChange}
                className="block w-full py-2 pl-3 pr-9 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand"
            >
                {children}
            </select>
            <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
        </div>
    );
}

function CreateModal({ onClose, tecnicos, authId }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        nombre: "",
        descripcion: "",
        estado: "Activo",
        colaboradores: [],
    });

    const toggleColab = (id) =>
        setData(
            "colaboradores",
            data.colaboradores.includes(id)
                ? data.colaboradores.filter((c) => c !== id)
                : [...data.colaboradores, id],
        );

    const submit = (e) => {
        e.preventDefault();
        post(route("proyectos.store"), {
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
                    Nuevo Proyecto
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
                <InputLabel htmlFor="p_nombre" value="Nombre del proyecto *" />
                <TextInput
                    id="p_nombre"
                    value={data.nombre}
                    onChange={(e) => setData("nombre", e.target.value)}
                    className="block w-full mt-1"
                    placeholder="Ej: Migración de Servidores 2026"
                    required
                />
                <InputError message={errors.nombre} className="mt-1" />
            </div>

            <div>
                <InputLabel htmlFor="p_desc" value="Descripción" />
                <textarea
                    id="p_desc"
                    value={data.descripcion}
                    onChange={(e) => setData("descripcion", e.target.value)}
                    rows={3}
                    placeholder="Objetivos o alcance del proyecto..."
                    className="block w-full mt-1 text-sm border-gray-300 rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand"
                />
            </div>

            <div>
                <InputLabel htmlFor="p_estado" value="Estado inicial" />
                <SelectField
                    id="p_estado"
                    value={data.estado}
                    onChange={(e) => setData("estado", e.target.value)}
                >
                    <option>Activo</option>
                    <option>Pausado</option>
                </SelectField>
            </div>

            {tecnicos.length > 0 && (
                <div>
                    <InputLabel value="Colaboradores" />
                    <div className="mt-2 max-h-40 overflow-y-auto space-y-1 border border-gray-200 dark:border-gray-700 rounded-xl p-2 bg-gray-50 dark:bg-gray-900/50">
                        {tecnicos
                            .filter((t) => t.id !== authId)
                            .map((t) => (
                                <label
                                    key={t.id}
                                    className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-white dark:hover:bg-gray-800 transition-colors"
                                >
                                    <input
                                        type="checkbox"
                                        checked={data.colaboradores.includes(
                                            t.id,
                                        )}
                                        onChange={() => toggleColab(t.id)}
                                        className="w-4 h-4 text-brand border-gray-300 rounded focus:ring-brand"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-200">
                                        {t.name}
                                    </span>
                                </label>
                            ))}
                    </div>
                    {data.colaboradores.length > 0 && (
                        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                            {data.colaboradores.length} colaborador
                            {data.colaboradores.length !== 1 ? "es" : ""}{" "}
                            seleccionado
                            {data.colaboradores.length !== 1 ? "s" : ""}
                        </p>
                    )}
                </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
                <SecondaryButton type="button" onClick={onClose}>
                    Cancelar
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={processing}>
                    {processing ? "Creando..." : "Crear proyecto"}
                </PrimaryButton>
            </div>
        </form>
    );
}

function ProjectCard({ proyecto, isAdmin }) {
    const estadoStyle =
        ESTADO_PROJECT[proyecto.estado] ?? ESTADO_PROJECT["Activo"];

    const changeEstado = (nuevoEstado) => {
        router.patch(
            route("proyectos.update", proyecto.id),
            { estado: nuevoEstado },
            { preserveScroll: true },
        );
    };

    const destroy = () => {
        if (
            !confirm(
                `¿Eliminar el proyecto "${proyecto.nombre}"? Se eliminarán todas sus tareas.`,
            )
        )
            return;
        router.delete(route("proyectos.destroy", proyecto.id));
    };

    return (
        <div className="flex flex-col bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
            {/* Top color band by estado */}
            <div className={clsx("h-1.5 w-full", estadoStyle.dot)} />

            <div className="flex-1 p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2">
                        {proyecto.nombre}
                    </h3>
                    <span
                        className={clsx(
                            "shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                            estadoStyle.badge,
                        )}
                    >
                        {proyecto.estado}
                    </span>
                </div>

                {proyecto.descripcion && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 mb-3">
                        {proyecto.descripcion}
                    </p>
                )}

                <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                    <ClipboardList className="w-4 h-4" />
                    <span>
                        {proyecto.tareas_count}{" "}
                        {proyecto.tareas_count === 1 ? "tarea" : "tareas"}
                    </span>
                </div>
            </div>

            <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40">
                {isAdmin && (
                    <div className="flex items-center gap-3">
                        <SelectField
                            id={`est-${proyecto.id}`}
                            value={proyecto.estado}
                            onChange={(e) => changeEstado(e.target.value)}
                        >
                            <option>Activo</option>
                            <option>Pausado</option>
                            <option>Completado</option>
                            <option>Cancelado</option>
                        </SelectField>
                    </div>
                )}
                <Link
                    href={route("proyectos.show", proyecto.id)}
                    className="ml-auto flex items-center gap-1 px-4 py-1.5 text-sm font-semibold text-white bg-brand rounded-xl hover:bg-brand/90 transition-colors"
                >
                    Ver Kanban <ChevronRight className="w-4 h-4" />
                </Link>
            </div>
        </div>
    );
}

export default function Index({
    proyectos,
    isAdmin,
    tecnicos = [],
    authId = null,
}) {
    const [showCreate, setShowCreate] = useState(false);

    const activos = proyectos.filter((p) => p.estado === "Activo").length;
    const pausados = proyectos.filter((p) => p.estado === "Pausado").length;
    const completados = proyectos.filter(
        (p) => p.estado === "Completado",
    ).length;

    return (
        <DashboardLayout>
            <Head title="Proyectos TI" />

            {/* Header */}
            <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
                        <FolderKanban className="w-6 h-6 text-brand" />
                        Proyectos TI
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Gestión de proyectos con tablero Kanban por tareas
                    </p>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => setShowCreate(true)}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand rounded-xl hover:bg-brand/90 transition-colors shadow-sm shadow-brand/20"
                    >
                        <Plus className="w-4 h-4" /> Nuevo proyecto
                    </button>
                )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                    {
                        label: "Activos",
                        value: activos,
                        color: "text-green-600 dark:text-green-400",
                    },
                    {
                        label: "Pausados",
                        value: pausados,
                        color: "text-yellow-600 dark:text-yellow-400",
                    },
                    {
                        label: "Completados",
                        value: completados,
                        color: "text-blue-600 dark:text-blue-400",
                    },
                ].map((s) => (
                    <div
                        key={s.label}
                        className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 px-4 py-3 shadow-sm"
                    >
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">
                            {s.label}
                        </p>
                        <p className={clsx("text-2xl font-bold", s.color)}>
                            {s.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Empty state */}
            {proyectos.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 dark:text-gray-500">
                    <FolderKanban className="w-14 h-14 mb-4 opacity-20" />
                    <p className="font-medium text-gray-600 dark:text-gray-300 mb-1">
                        Sin proyectos aún
                    </p>
                    {isAdmin && (
                        <button
                            onClick={() => setShowCreate(true)}
                            className="mt-2 text-sm text-brand hover:underline"
                        >
                            Crear el primer proyecto
                        </button>
                    )}
                </div>
            )}

            {/* Project grid */}
            {proyectos.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {proyectos.map((p) => (
                        <ProjectCard
                            key={p.id}
                            proyecto={p}
                            isAdmin={isAdmin}
                        />
                    ))}
                </div>
            )}

            {/* Create modal */}
            <Modal
                show={showCreate}
                onClose={() => setShowCreate(false)}
                maxWidth="md"
            >
                <CreateModal
                    onClose={() => setShowCreate(false)}
                    tecnicos={tecnicos}
                    authId={authId}
                />
            </Modal>
        </DashboardLayout>
    );
}
