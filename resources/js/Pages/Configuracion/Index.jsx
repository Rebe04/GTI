import React, { useState } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, useForm, router, usePage } from "@inertiajs/react";
import {
    Settings,
    Building2,
    Mail,
    Clock,
    Tag,
    Layers,
    Wrench,
    Plus,
    Pencil,
    Trash2,
    Check,
    X,
    AlertTriangle,
    RefreshCw,
    Zap,
    Shield,
    Save,
    Bell,
    ChevronRight,
    ImageIcon,
    Upload,
} from "lucide-react";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import Modal from "@/Components/Modal";

// ── Helpers ──────────────────────────────────────────────────────────────────

function Flash() {
    const { flash } = usePage().props;
    if (!flash?.success && !flash?.error) return null;
    return (
        <div
            className={`mb-6 flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-medium ${
                flash.success
                    ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-100 dark:border-green-800/40"
                    : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-100 dark:border-red-800/40"
            }`}
        >
            <Check className="w-4 h-4 flex-shrink-0" />
            {flash.success || flash.error}
        </div>
    );
}

// Inline editable row for catalogs
function CatalogRow({ item, onEdit, onDelete }) {
    const [editing, setEditing] = useState(false);
    const [nombre, setNombre] = useState(item.nombre);

    const handleSave = () => {
        if (nombre.trim() && nombre !== item.nombre) {
            onEdit(item.id, nombre.trim(), () => setEditing(false));
        } else {
            setEditing(false);
            setNombre(item.nombre);
        }
    };

    return (
        <li className="flex items-center gap-3 py-2.5 border-b border-gray-50 dark:border-gray-700/50 last:border-0">
            {editing ? (
                <>
                    <input
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") handleSave();
                            if (e.key === "Escape") {
                                setEditing(false);
                                setNombre(item.nombre);
                            }
                        }}
                        className="flex-1 rounded-xl border border-brand bg-gray-50 dark:bg-gray-700 dark:text-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                        autoFocus
                    />
                    <button
                        onClick={handleSave}
                        className="p-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 transition-colors"
                    >
                        <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={() => {
                            setEditing(false);
                            setNombre(item.nombre);
                        }}
                        className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 transition-colors"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                </>
            ) : (
                <>
                    <span className="flex-1 text-sm text-gray-800 dark:text-gray-200 font-medium">
                        {item.nombre}
                    </span>
                    {item.users_count !== undefined && (
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                            {item.users_count} usuario
                            {item.users_count !== 1 ? "s" : ""}
                        </span>
                    )}
                    <button
                        onClick={() => setEditing(true)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-brand hover:bg-brand/10 transition-colors"
                        title="Editar"
                    >
                        <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={() => onDelete(item.id, item.nombre)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title="Eliminar"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </>
            )}
        </li>
    );
}

// Quick-add input row
function QuickAddRow({ placeholder, onAdd, processing }) {
    const [value, setValue] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!value.trim()) return;
        onAdd(value.trim(), () => setValue(""));
    };

    return (
        <form onSubmit={handleSubmit} className="flex gap-2 mt-3">
            <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={placeholder}
                className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand placeholder-gray-400"
            />
            <button
                type="submit"
                disabled={processing || !value.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand hover:bg-brand-dark text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
            >
                <Plus className="w-3.5 h-3.5" />
                Agregar
            </button>
        </form>
    );
}

// ── Escudo de la entidad ─────────────────────────────────────────────────────

function EscudoUploader() {
    const { branding } = usePage().props;
    const [preview, setPreview] = useState(null);
    const { data, setData, post, processing, errors, reset } = useForm({
        escudo: null,
    });

    const onFileChange = (e) => {
        const file = e.target.files?.[0] ?? null;
        setData("escudo", file);
        setPreview(file ? URL.createObjectURL(file) : null);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route("configuracion.escudo.store"), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setPreview(null);
            },
        });
    };

    const quitar = () => {
        if (
            !confirm(
                "¿Quitar el escudo actual? Dejará de mostrarse en el sistema y en los reportes.",
            )
        )
            return;
        router.delete(route("configuracion.escudo.destroy"), {
            preserveScroll: true,
        });
    };

    const src = preview ?? branding.escudo_url;

    return (
        <form
            onSubmit={submit}
            className="flex flex-col sm:flex-row gap-5 items-start"
        >
            <div className="w-28 h-28 shrink-0 rounded-2xl border border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 flex items-center justify-center overflow-hidden">
                {src ? (
                    <img
                        src={src}
                        alt="Escudo de la entidad"
                        className="w-full h-full object-contain p-2"
                    />
                ) : (
                    <ImageIcon className="w-8 h-8 text-gray-400" />
                )}
            </div>
            <div className="flex-1 space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Se muestra en el inicio de sesión, la barra lateral, el
                    favicon y el encabezado de los reportes PDF. PNG, JPG o
                    WEBP de máximo 2 MB; ideal cuadrado y con fondo
                    transparente.
                </p>
                <input
                    id="escudo"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={onFileChange}
                    className="block w-full text-sm text-gray-600 dark:text-gray-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-brand/10 file:text-brand file:font-semibold hover:file:bg-brand/20"
                />
                <InputError message={errors.escudo} />
                <div className="flex flex-wrap gap-2">
                    <PrimaryButton
                        type="submit"
                        disabled={processing || !data.escudo}
                        className="gap-2"
                    >
                        <Upload className="w-4 h-4" />
                        {processing ? "Subiendo..." : "Subir escudo"}
                    </PrimaryButton>
                    {branding.escudo_url && (
                        <SecondaryButton
                            type="button"
                            onClick={quitar}
                            className="gap-2 text-red-600"
                        >
                            <Trash2 className="w-4 h-4" />
                            Quitar escudo
                        </SecondaryButton>
                    )}
                </div>
            </div>
        </form>
    );
}

// ── Tab definitions ───────────────────────────────────────────────────────────

const TABS = [
    { id: "general", label: "General", icon: Settings },
    { id: "catalogos", label: "Catálogos", icon: Layers },
    { id: "mantenimiento", label: "Mantenimiento", icon: Wrench },
];

// ── Main page ─────────────────────────────────────────────────────────────────

export default function Index({
    configuraciones,
    areas: initialAreas,
    marcas: initialMarcas,
}) {
    const [activeTab, setActiveTab] = useState("general");
    const [deletingItem, setDeletingItem] = useState(null); // { type: 'area'|'marca', id, nombre }

    // ── General settings form ────────────────────────────────────────────
    const {
        data,
        setData,
        post: saveGeneral,
        processing: savingGeneral,
        errors,
    } = useForm({
        nombre_institucion: configuraciones.nombre_institucion ?? "",
        nombre_area_ti: configuraciones.nombre_area_ti ?? "",
        correo_soporte: configuraciones.correo_soporte ?? "",
        correo_notificaciones: configuraciones.correo_notificaciones ?? "",
        sla_horas_alta: configuraciones.sla_horas_alta ?? "4",
        sla_horas_media: configuraciones.sla_horas_media ?? "24",
        sla_horas_baja: configuraciones.sla_horas_baja ?? "72",
        notificaciones_email: configuraciones.notificaciones_email === "true",
    });

    const submitGeneral = (e) => {
        e.preventDefault();
        saveGeneral(route("configuracion.update-global"));
    };

    // ── Area CRUD ────────────────────────────────────────────────────────
    const {
        post: postArea,
        patch: patchArea,
        delete: delArea,
        processing: areaProcessing,
    } = useForm();

    const handleAddArea = (nombre, onSuccess) => {
        router.post(
            route("configuracion.areas.store"),
            { nombre },
            {
                preserveScroll: true,
                onSuccess,
            },
        );
    };

    const handleEditArea = (id, nombre, onSuccess) => {
        router.patch(
            route("configuracion.areas.update", id),
            { nombre },
            {
                preserveScroll: true,
                onSuccess,
            },
        );
    };

    const handleDeleteArea = (id) => {
        router.delete(route("configuracion.areas.destroy", id), {
            preserveScroll: true,
            onSuccess: () => setDeletingItem(null),
        });
    };

    // ── Marca CRUD ───────────────────────────────────────────────────────
    const handleAddMarca = (nombre, onSuccess) => {
        router.post(
            route("configuracion.marcas.store"),
            { nombre },
            {
                preserveScroll: true,
                onSuccess,
            },
        );
    };

    const handleEditMarca = (id, nombre, onSuccess) => {
        router.patch(
            route("configuracion.marcas.update", id),
            { nombre },
            {
                preserveScroll: true,
                onSuccess,
            },
        );
    };

    const handleDeleteMarca = (id) => {
        router.delete(route("configuracion.marcas.destroy", id), {
            preserveScroll: true,
            onSuccess: () => setDeletingItem(null),
        });
    };

    // ── Maintenance ──────────────────────────────────────────────────────
    const [maintenanceLoading, setMaintenanceLoading] = useState(null);

    const runMaintenance = (routeName) => {
        setMaintenanceLoading(routeName);
        router.post(
            route(routeName),
            {},
            {
                preserveScroll: true,
                onFinish: () => setMaintenanceLoading(null),
            },
        );
    };

    return (
        <DashboardLayout>
            <Head title="Configuración Global" />

            {/* Page header */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Shield className="w-6 h-6 text-brand" />
                    Configuración Global
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Gestiona los parámetros del sistema, catálogos y
                    mantenimiento.
                </p>
            </div>

            <Flash />

            {/* Tab navigation */}
            <div className="flex gap-1 mb-6 bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 w-fit">
                {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                                active
                                    ? "bg-white dark:bg-gray-700 text-brand shadow-sm"
                                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* ── TAB 1: General ──────────────────────────────────────────────── */}
            {activeTab === "general" && (
                <div className="space-y-6 max-w-3xl">
                    {/* Escudo (formulario propio: sube un archivo) */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
                        <div className="flex items-center gap-2 mb-5">
                            <div className="p-2 rounded-xl bg-brand/10">
                                <ImageIcon className="w-4 h-4 text-brand" />
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white text-base">
                                Escudo de la Entidad
                            </h3>
                        </div>
                        <EscudoUploader />
                    </div>

                    <form onSubmit={submitGeneral} className="space-y-6">
                        {/* Institución */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-5">
                                <div className="p-2 rounded-xl bg-brand/10">
                                    <Building2 className="w-4 h-4 text-brand" />
                                </div>
                                <h3 className="font-bold text-gray-900 dark:text-white text-base">
                                    Identidad de la Entidad
                                </h3>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
                                Estos datos se muestran en el inicio de sesión, en
                                los reportes PDF y en la validación de documentos.
                            </p>
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <InputLabel
                                        htmlFor="nombre_institucion"
                                        value="Nombre de la Entidad"
                                        className="dark:text-gray-300 font-semibold mb-1"
                                    />
                                    <TextInput
                                        id="nombre_institucion"
                                        value={data.nombre_institucion}
                                        onChange={(e) =>
                                            setData(
                                                "nombre_institucion",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand"
                                        placeholder="Nombre oficial de la entidad"
                                    />
                                    <InputError
                                        message={errors.nombre_institucion}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <InputLabel
                                        htmlFor="nombre_area_ti"
                                        value="Nombre del Área de TI"
                                        className="dark:text-gray-300 font-semibold mb-1"
                                    />
                                    <TextInput
                                        id="nombre_area_ti"
                                        value={data.nombre_area_ti}
                                        onChange={(e) =>
                                            setData(
                                                "nombre_area_ti",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand"
                                        placeholder="Ej. Área de Tecnologías de la Información"
                                    />
                                    <InputError
                                        message={errors.nombre_area_ti}
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Correos */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-5">
                                <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/20">
                                    <Mail className="w-4 h-4 text-blue-500" />
                                </div>
                                <h3 className="font-bold text-gray-900 dark:text-white text-base">
                                    Correos Electrónicos
                                </h3>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <InputLabel
                                        htmlFor="correo_soporte"
                                        value="Correo de Soporte Técnico"
                                        className="dark:text-gray-300 font-semibold mb-1"
                                    />
                                    <TextInput
                                        id="correo_soporte"
                                        type="email"
                                        value={data.correo_soporte}
                                        onChange={(e) =>
                                            setData(
                                                "correo_soporte",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand"
                                        placeholder="soporte@entidad.gob"
                                    />
                                    <InputError
                                        message={errors.correo_soporte}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <InputLabel
                                        htmlFor="correo_notificaciones"
                                        value="Correo de Notificaciones"
                                        className="dark:text-gray-300 font-semibold mb-1"
                                    />
                                    <TextInput
                                        id="correo_notificaciones"
                                        type="email"
                                        value={data.correo_notificaciones}
                                        onChange={(e) =>
                                            setData(
                                                "correo_notificaciones",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand"
                                        placeholder="notificaciones@entidad.gob"
                                    />
                                    <InputError
                                        message={errors.correo_notificaciones}
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div className="mt-5">
                                <label className="flex items-center gap-3 cursor-pointer select-none">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={data.notificaciones_email}
                                            onChange={(e) =>
                                                setData(
                                                    "notificaciones_email",
                                                    e.target.checked,
                                                )
                                            }
                                            className="sr-only peer"
                                        />
                                        <div className="w-10 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer-checked:bg-brand transition-colors" />
                                        <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                                            Notificaciones por correo activas
                                        </p>
                                        <p className="text-xs text-gray-400 dark:text-gray-500">
                                            Envía emails al crear o actualizar
                                            tickets
                                        </p>
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* SLA */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-5">
                                <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-900/20">
                                    <Clock className="w-4 h-4 text-orange-500" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-white text-base">
                                        SLA — Tiempos de Respuesta
                                    </h3>
                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                        Horas máximas antes de que un ticket se
                                        marque como vencido
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-5">
                                {[
                                    {
                                        key: "sla_horas_alta",
                                        label: "Alta",
                                        color: "text-red-500",
                                        dot: "bg-red-500",
                                    },
                                    {
                                        key: "sla_horas_media",
                                        label: "Media",
                                        color: "text-orange-500",
                                        dot: "bg-orange-500",
                                    },
                                    {
                                        key: "sla_horas_baja",
                                        label: "Baja",
                                        color: "text-blue-500",
                                        dot: "bg-blue-500",
                                    },
                                ].map(({ key, label, color, dot }) => (
                                    <div key={key}>
                                        <InputLabel
                                            htmlFor={key}
                                            className="dark:text-gray-300 font-semibold mb-1 flex items-center gap-2"
                                        >
                                            <span
                                                className={`w-2 h-2 rounded-full ${dot}`}
                                            />
                                            Prioridad {label}
                                        </InputLabel>
                                        <div className="relative mt-1">
                                            <TextInput
                                                id={key}
                                                type="number"
                                                min="1"
                                                max="9999"
                                                value={data[key]}
                                                onChange={(e) =>
                                                    setData(key, e.target.value)
                                                }
                                                className={`block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand pr-12 font-mono ${color}`}
                                            />
                                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">
                                                hrs
                                            </span>
                                        </div>
                                        <InputError
                                            message={errors[key]}
                                            className="mt-1"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="flex justify-end">
                            <PrimaryButton
                                disabled={savingGeneral}
                                className="inline-flex items-center gap-2 px-8 py-3 bg-brand hover:bg-brand-dark rounded-xl shadow-lg shadow-brand/20 dark:shadow-none"
                            >
                                <Save className="w-4 h-4" />
                                {savingGeneral
                                    ? "Guardando..."
                                    : "Guardar Configuración"}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            )}

            {/* ── TAB 2: Catálogos ──────────────────────────────────────────── */}
            {activeTab === "catalogos" && (
                <div className="grid lg:grid-cols-2 gap-6 max-w-5xl">
                    {/* Áreas / Departamentos */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
                        <div className="flex items-center gap-2 mb-5">
                            <div className="p-2 rounded-xl bg-brand/10">
                                <Building2 className="w-4 h-4 text-brand" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white text-base">
                                    Áreas / Departamentos
                                </h3>
                                <p className="text-xs text-gray-400 dark:text-gray-500">
                                    {initialAreas.length} área
                                    {initialAreas.length !== 1 ? "s" : ""}{" "}
                                    registrada
                                    {initialAreas.length !== 1 ? "s" : ""}
                                </p>
                            </div>
                        </div>

                        {initialAreas.length === 0 ? (
                            <p className="text-sm text-gray-400 dark:text-gray-500 py-4 text-center">
                                No hay áreas registradas.
                            </p>
                        ) : (
                            <ul className="max-h-72 overflow-y-auto">
                                {initialAreas.map((area) => (
                                    <CatalogRow
                                        key={area.id}
                                        item={area}
                                        onEdit={handleEditArea}
                                        onDelete={(id, nombre) =>
                                            setDeletingItem({
                                                type: "area",
                                                id,
                                                nombre,
                                            })
                                        }
                                    />
                                ))}
                            </ul>
                        )}

                        <QuickAddRow
                            placeholder="Nueva área (ej. Catastro)"
                            onAdd={handleAddArea}
                        />
                    </div>

                    {/* Marcas de Equipo */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
                        <div className="flex items-center gap-2 mb-5">
                            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-900/20">
                                <Tag className="w-4 h-4 text-purple-500" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white text-base">
                                    Marcas de Equipo
                                </h3>
                                <p className="text-xs text-gray-400 dark:text-gray-500">
                                    {initialMarcas.length} marca
                                    {initialMarcas.length !== 1 ? "s" : ""}{" "}
                                    registrada
                                    {initialMarcas.length !== 1 ? "s" : ""}
                                </p>
                            </div>
                        </div>

                        {initialMarcas.length === 0 ? (
                            <p className="text-sm text-gray-400 dark:text-gray-500 py-4 text-center">
                                No hay marcas registradas.
                            </p>
                        ) : (
                            <ul className="max-h-72 overflow-y-auto">
                                {initialMarcas.map((marca) => (
                                    <CatalogRow
                                        key={marca.id}
                                        item={marca}
                                        onEdit={handleEditMarca}
                                        onDelete={(id, nombre) =>
                                            setDeletingItem({
                                                type: "marca",
                                                id,
                                                nombre,
                                            })
                                        }
                                    />
                                ))}
                            </ul>
                        )}

                        <QuickAddRow
                            placeholder="Nueva marca (ej. Toshiba)"
                            onAdd={handleAddMarca}
                        />
                    </div>
                </div>
            )}

            {/* ── TAB 3: Mantenimiento ─────────────────────────────────────── */}
            {activeTab === "mantenimiento" && (
                <div className="space-y-5 max-w-2xl">
                    {/* Info card */}
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-2xl p-5 flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                                Precaución
                            </p>
                            <p className="text-sm text-amber-700 dark:text-amber-400 mt-0.5">
                                Estas acciones afectan el rendimiento del
                                sistema de forma temporal. Úsalas solo cuando
                                las configuraciones no se refresquen o haya
                                comportamientos inesperados.
                            </p>
                        </div>
                    </div>

                    {/* Cache clear */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                                <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 flex-shrink-0">
                                    <RefreshCw className="w-5 h-5 text-red-500" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-white text-base">
                                        Limpiar Caché del Sistema
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                                        Ejecuta{" "}
                                        <code className="text-xs bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded font-mono">
                                            cache:clear
                                        </code>
                                        ,{" "}
                                        <code className="text-xs bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded font-mono">
                                            config:clear
                                        </code>{" "}
                                        y{" "}
                                        <code className="text-xs bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded font-mono">
                                            view:clear
                                        </code>
                                        .
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() =>
                                    runMaintenance("configuracion.cache-clear")
                                }
                                disabled={
                                    maintenanceLoading ===
                                    "configuracion.cache-clear"
                                }
                                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-md shadow-red-600/20 disabled:opacity-60"
                            >
                                <RefreshCw
                                    className={`w-4 h-4 ${maintenanceLoading === "configuracion.cache-clear" ? "animate-spin" : ""}`}
                                />
                                {maintenanceLoading ===
                                "configuracion.cache-clear"
                                    ? "Limpiando..."
                                    : "Limpiar Caché"}
                            </button>
                        </div>
                    </div>

                    {/* Optimize */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                                <div className="p-2.5 rounded-xl bg-green-50 dark:bg-green-900/20 flex-shrink-0">
                                    <Zap className="w-5 h-5 text-green-500" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-white text-base">
                                        Optimizar Sistema
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                                        Ejecuta{" "}
                                        <code className="text-xs bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded font-mono">
                                            php artisan optimize
                                        </code>{" "}
                                        para regenerar caché de rutas,
                                        configuraciones y vistas.
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() =>
                                    runMaintenance("configuracion.optimize")
                                }
                                disabled={
                                    maintenanceLoading ===
                                    "configuracion.optimize"
                                }
                                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-md shadow-green-600/20 disabled:opacity-60"
                            >
                                <Zap
                                    className={`w-4 h-4 ${maintenanceLoading === "configuracion.optimize" ? "animate-spin" : ""}`}
                                />
                                {maintenanceLoading === "configuracion.optimize"
                                    ? "Optimizando..."
                                    : "Optimizar"}
                            </button>
                        </div>
                    </div>

                    {/* System info */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Shield className="w-4 h-4 text-brand" />
                            <h3 className="font-bold text-gray-900 dark:text-white text-base">
                                Información del Sistema
                            </h3>
                        </div>
                        <dl className="space-y-2.5 text-sm">
                            {[
                                {
                                    label: "Framework",
                                    value: "Laravel 13 / Inertia.js v2",
                                },
                                {
                                    label: "Frontend",
                                    value: "React 18 + Tailwind CSS v3",
                                },
                                { label: "Base de Datos", value: "SQLite" },
                                { label: "Versión PHP", value: "8.3" },
                            ].map(({ label, value }) => (
                                <div
                                    key={label}
                                    className="flex items-center justify-between border-b border-gray-50 dark:border-gray-700/50 pb-2.5 last:border-0 last:pb-0"
                                >
                                    <dt className="text-gray-500 dark:text-gray-400 font-medium">
                                        {label}
                                    </dt>
                                    <dd className="text-gray-800 dark:text-gray-200 font-mono text-xs bg-gray-50 dark:bg-gray-900/50 px-2.5 py-1 rounded-lg">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            )}

            {/* ── Modal confirmar eliminar ──────────────────────────────────── */}
            <Modal
                show={!!deletingItem}
                onClose={() => setDeletingItem(null)}
                maxWidth="sm"
            >
                {deletingItem && (
                    <div className="p-8">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/30">
                                <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                ¿Eliminar{" "}
                                {deletingItem.type === "area"
                                    ? "área"
                                    : "marca"}
                                ?
                            </h2>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                            Se eliminará{" "}
                            <span className="font-semibold text-gray-800 dark:text-gray-200">
                                {deletingItem.nombre}
                            </span>
                            .{" "}
                            {deletingItem.type === "area" &&
                                "Los usuarios y equipos asignados a esta área quedarán sin área."}
                        </p>
                        <div className="flex justify-end gap-3">
                            <SecondaryButton
                                onClick={() => setDeletingItem(null)}
                                className="rounded-xl px-5 py-2.5"
                            >
                                Cancelar
                            </SecondaryButton>
                            <button
                                onClick={() =>
                                    deletingItem.type === "area"
                                        ? handleDeleteArea(deletingItem.id)
                                        : handleDeleteMarca(deletingItem.id)
                                }
                                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition-colors"
                            >
                                Sí, eliminar
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </DashboardLayout>
    );
}
