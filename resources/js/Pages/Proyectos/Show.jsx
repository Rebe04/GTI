import React, { useState, useRef, useEffect } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, useForm, router, Link } from "@inertiajs/react";
import {
    FolderKanban,
    ArrowLeft,
    Plus,
    X,
    GripVertical,
    User,
    Trash2,
    Edit3,
    ChevronDown,
    Check,
    Users,
    CheckSquare,
    Paperclip,
    FileText,
    Calendar,
} from "lucide-react";
import clsx from "clsx";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";

// Accent colors cycling through columns
const COL_COLORS = [
    "border-t-gray-400",
    "border-t-blue-500",
    "border-t-yellow-400",
    "border-t-green-500",
    "border-t-purple-500",
    "border-t-pink-500",
    "border-t-orange-500",
    "border-t-teal-500",
];
const COL_BG = [
    "bg-gray-50 dark:bg-gray-800/50",
    "bg-blue-50 dark:bg-blue-900/10",
    "bg-yellow-50 dark:bg-yellow-900/10",
    "bg-green-50 dark:bg-green-900/10",
    "bg-purple-50 dark:bg-purple-900/10",
    "bg-pink-50 dark:bg-pink-900/10",
    "bg-orange-50 dark:bg-orange-900/10",
    "bg-teal-50 dark:bg-teal-900/10",
];

const ESTADO_PROJECT = {
    Activo: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    Pausado:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    Completado:
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    Cancelado: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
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

// ─── Editable column header ───────────────────────────────────────────────────
function ColumnHeader({ columna, proyectoId, isAdmin }) {
    const [editing, setEditing] = useState(false);
    const [nombre, setNombre] = useState(columna.nombre);
    const inputRef = useRef(null);

    useEffect(() => {
        if (editing) inputRef.current?.focus();
    }, [editing]);

    useEffect(() => {
        setNombre(columna.nombre);
    }, [columna.nombre]);

    const save = () => {
        const trimmed = nombre.trim();
        if (!trimmed || trimmed === columna.nombre) {
            setNombre(columna.nombre);
            setEditing(false);
            return;
        }
        router.patch(
            route("proyectos.columnas.update", {
                proyecto: proyectoId,
                columna: columna.id,
            }),
            { nombre: trimmed },
            { preserveScroll: true, onSuccess: () => setEditing(false) },
        );
    };

    if (editing) {
        return (
            <div className="flex items-center gap-1 flex-1 px-1">
                <input
                    ref={inputRef}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") save();
                        if (e.key === "Escape") {
                            setNombre(columna.nombre);
                            setEditing(false);
                        }
                    }}
                    className="flex-1 min-w-0 text-sm font-semibold bg-transparent border-b-2 border-brand outline-none text-gray-700 dark:text-gray-200 pb-0.5"
                />
                <button
                    onClick={save}
                    className="text-brand hover:text-brand/70 p-0.5 shrink-0"
                >
                    <Check className="w-4 h-4" />
                </button>
                <button
                    onClick={() => {
                        setNombre(columna.nombre);
                        setEditing(false);
                    }}
                    className="text-gray-400 hover:text-gray-600 p-0.5 shrink-0"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1 flex-1 min-w-0 px-1 group/title">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 truncate">
                {columna.nombre}
            </h4>
            {isAdmin && (
                <button
                    onClick={() => setEditing(true)}
                    className="opacity-0 group-hover/title:opacity-100 flex items-center justify-center w-5 h-5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-400 hover:text-gray-600 transition-all ml-0.5 shrink-0"
                    title="Editar nombre"
                >
                    <Edit3 className="w-3 h-3" />
                </button>
            )}
        </div>
    );
}

// ─── Add task inline form ─────────────────────────────────────────────────────
function AddTareaForm({ proyectoId, columnNombre, tecnicos, isAdmin, onDone }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        titulo: "",
        descripcion: "",
        estado_kanban: columnNombre,
        asignado_a: "",
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("proyectos.tareas.store", proyectoId), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onDone();
            },
        });
    };

    return (
        <form
            onSubmit={submit}
            className="bg-white dark:bg-gray-800 rounded-xl border border-brand/40 p-3 space-y-2 shadow-sm"
        >
            <TextInput
                value={data.titulo}
                onChange={(e) => setData("titulo", e.target.value)}
                placeholder="Título de la tarea..."
                className="block w-full text-sm"
                autoFocus
                required
            />
            {isAdmin && (
                <SelectField
                    id={`assign-${columnNombre}`}
                    value={data.asignado_a}
                    onChange={(e) => setData("asignado_a", e.target.value)}
                >
                    <option value="">Sin asignar</option>
                    {tecnicos.map((t) => (
                        <option key={t.id} value={t.id}>
                            {t.name}
                        </option>
                    ))}
                </SelectField>
            )}
            <InputError message={errors.titulo} />
            <div className="flex gap-2">
                <PrimaryButton
                    type="submit"
                    disabled={processing}
                    className="text-xs py-1.5"
                >
                    Agregar
                </PrimaryButton>
                <SecondaryButton
                    type="button"
                    onClick={onDone}
                    className="text-xs py-1.5"
                >
                    Cancelar
                </SecondaryButton>
            </div>
        </form>
    );
}

// ─── Task card ────────────────────────────────────────────────────────────────
function TareaCard({ tarea, onDragStart, onSelect }) {
    const assignados = tarea.asignados ?? [];
    const visibleAvatars = assignados.slice(0, 3);
    const extraCount = assignados.length - 3;
    const checkTotal = tarea.checklists?.length ?? 0;
    const checkDone = tarea.checklists?.filter((c) => c.completado).length ?? 0;
    const fechaVenc = tarea.fecha_vencimiento;
    const isOverdue = fechaVenc && new Date(fechaVenc + "T00:00") < new Date();

    return (
        <div
            draggable
            onDragStart={(e) => {
                e.stopPropagation();
                onDragStart(e, tarea.id);
            }}
            onClick={() => onSelect(tarea.id)}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group"
        >
            <div className="flex items-start gap-2">
                <GripVertical className="w-4 h-4 text-gray-300 dark:text-gray-600 mt-0.5 shrink-0 group-hover:text-gray-400 transition-colors" />
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white leading-tight mb-2 line-clamp-2">
                        {tarea.titulo}
                    </p>

                    {/* Checklist progress */}
                    {checkTotal > 0 && (
                        <div className="mb-2">
                            <div className="flex items-center gap-1 mb-1">
                                <CheckSquare className="w-3 h-3 text-gray-400" />
                                <span className="text-xs text-gray-400">
                                    {checkDone}/{checkTotal}
                                </span>
                            </div>
                            <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-brand rounded-full transition-all"
                                    style={{
                                        width: `${(checkDone / checkTotal) * 100}%`,
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-1 border-t border-gray-100 dark:border-gray-700">
                        {/* Due date badge */}
                        {fechaVenc ? (
                            <span
                                className={clsx(
                                    "text-xs font-medium px-1.5 py-0.5 rounded",
                                    isOverdue
                                        ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                                        : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
                                )}
                            >
                                {new Date(
                                    fechaVenc + "T00:00",
                                ).toLocaleDateString("es", {
                                    day: "2-digit",
                                    month: "short",
                                })}
                            </span>
                        ) : (
                            <span />
                        )}

                        {/* Assignee avatars */}
                        <div className="flex items-center -space-x-1.5">
                            {assignados.length === 0 ? (
                                <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                    <User className="w-3 h-3 text-gray-400" />
                                </div>
                            ) : (
                                <>
                                    {visibleAvatars.map((u) => (
                                        <div
                                            key={u.id}
                                            className="w-6 h-6 rounded-full bg-brand text-white flex items-center justify-center text-xs font-bold ring-2 ring-white dark:ring-gray-800"
                                            title={u.name}
                                        >
                                            {initials(u.name)}
                                        </div>
                                    ))}
                                    {extraCount > 0 && (
                                        <div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200 flex items-center justify-center text-xs font-bold ring-2 ring-white dark:ring-gray-800">
                                            +{extraCount}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Rich task modal (2-column layout) ─────────────────────────────────────────────
function TareaModal({ tarea, proyecto, tecnicos, isAdmin, columnas, onClose }) {
    const [editingTitle, setEditingTitle] = useState(false);
    const [titulo, setTitulo] = useState(tarea.titulo);
    const [descripcion, setDescripcion] = useState(tarea.descripcion ?? "");
    const [estadoKanban, setEstadoKanban] = useState(tarea.estado_kanban);
    const [asignados, setAsignados] = useState(
        tarea.asignados?.map((a) => a.id) ?? [],
    );
    const [fechaVenc, setFechaVenc] = useState(tarea.fecha_vencimiento ?? "");
    const [saving, setSaving] = useState(false);
    const [newItemTexto, setNewItemTexto] = useState("");
    const [addingItem, setAddingItem] = useState(false);
    const fileRef = useRef(null);
    const [uploadingFile, setUploadingFile] = useState(false);

    // Sync from parent when Inertia reloads
    useEffect(() => {
        setTitulo(tarea.titulo);
        setDescripcion(tarea.descripcion ?? "");
        setEstadoKanban(tarea.estado_kanban);
        setAsignados(tarea.asignados?.map((a) => a.id) ?? []);
        setFechaVenc(tarea.fecha_vencimiento ?? "");
    }, [tarea]);

    const save = (overrides = {}) => {
        setSaving(true);
        router.patch(
            route("proyectos.tareas.update", {
                proyecto: proyecto.id,
                tarea: tarea.id,
            }),
            {
                titulo,
                descripcion,
                estado_kanban: estadoKanban,
                asignados,
                fecha_vencimiento: fechaVenc || null,
                ...overrides,
            },
            {
                preserveScroll: true,
                onFinish: () => setSaving(false),
            },
        );
    };

    const addChecklist = () => {
        const trimmed = newItemTexto.trim();
        if (!trimmed) return;
        router.post(
            route("proyectos.tareas.checklist.store", {
                proyecto: proyecto.id,
                tarea: tarea.id,
            }),
            { contenido: trimmed },
            {
                preserveScroll: true,
                onSuccess: () => setNewItemTexto(""),
            },
        );
    };

    const toggleChecklist = (item) => {
        router.patch(
            route("proyectos.tareas.checklist.toggle", {
                proyecto: proyecto.id,
                tarea: tarea.id,
                item: item.id,
            }),
            {},
            { preserveScroll: true },
        );
    };

    const deleteChecklistItem = (item) => {
        router.delete(
            route("proyectos.tareas.checklist.destroy", {
                proyecto: proyecto.id,
                tarea: tarea.id,
                item: item.id,
            }),
            { preserveScroll: true },
        );
    };

    const uploadFile = (file) => {
        if (!file) return;
        setUploadingFile(true);
        const formData = new FormData();
        formData.append("archivo", file);
        router.post(
            route("proyectos.tareas.adjuntos.store", {
                proyecto: proyecto.id,
                tarea: tarea.id,
            }),
            formData,
            {
                preserveScroll: true,
                onFinish: () => setUploadingFile(false),
                forceFormData: true,
            },
        );
    };

    const deleteAdjunto = (adj) => {
        router.delete(
            route("proyectos.tareas.adjuntos.destroy", {
                proyecto: proyecto.id,
                tarea: tarea.id,
                mediaId: adj.id,
            }),
            { preserveScroll: true },
        );
    };

    const destroy = () => {
        if (!confirm("¿Eliminar esta tarea?")) return;
        router.delete(
            route("proyectos.tareas.destroy", {
                proyecto: proyecto.id,
                tarea: tarea.id,
            }),
            { preserveScroll: true, onSuccess: onClose },
        );
    };

    const checklist = tarea.checklists ?? [];
    const checkTotal = checklist.length;
    const checkDone = checklist.filter((c) => c.completado).length;
    const adjuntos = tarea.adjuntos ?? [];

    const sectionLabel =
        "block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2";

    return (
        <div
            className="flex flex-col dark:bg-gray-800"
            style={{ maxHeight: "85vh" }}
        >
            {/* Header */}
            <div className="flex items-start gap-3 px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                {editingTitle ? (
                    <input
                        autoFocus
                        value={titulo}
                        onChange={(e) => setTitulo(e.target.value)}
                        onBlur={() => {
                            setEditingTitle(false);
                            if (titulo.trim() !== tarea.titulo) save();
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                setEditingTitle(false);
                                save();
                            }
                            if (e.key === "Escape") {
                                setTitulo(tarea.titulo);
                                setEditingTitle(false);
                            }
                        }}
                        className="flex-1 text-lg font-bold bg-transparent border-b-2 border-brand outline-none text-gray-900 dark:text-white"
                    />
                ) : (
                    <h3
                        onClick={() => setEditingTitle(true)}
                        className="flex-1 text-lg font-bold text-gray-900 dark:text-white cursor-pointer hover:text-brand group/title transition-colors"
                        title="Clic para editar"
                    >
                        {titulo}
                        <Edit3 className="inline w-4 h-4 ml-2 opacity-0 group-hover/title:opacity-40 transition-opacity" />
                    </h3>
                )}
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 shrink-0 mt-0.5"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Body — 2 columns */}
            <div className="flex-1 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 dark:divide-gray-700">
                    {/* ─ Left column: description, checklist, attachments */}
                    <div className="sm:col-span-2 p-5 space-y-6">
                        {/* Description */}
                        <div>
                            <label className={sectionLabel}>Descripción</label>
                            <textarea
                                value={descripcion}
                                onChange={(e) => setDescripcion(e.target.value)}
                                onBlur={() => save()}
                                rows={4}
                                placeholder="Agrega una descripción detallada..."
                                className="block w-full text-sm border-gray-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-xl focus:border-brand focus:ring-brand resize-none"
                            />
                        </div>

                        {/* Checklist */}
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <label
                                    className={
                                        sectionLabel +
                                        " mb-0 flex items-center gap-1.5"
                                    }
                                >
                                    <CheckSquare className="w-3.5 h-3.5" />
                                    Checklist
                                </label>
                                {checkTotal > 0 && (
                                    <span className="text-xs text-gray-400 dark:text-gray-500">
                                        {checkDone}/{checkTotal}
                                    </span>
                                )}
                            </div>

                            {checkTotal > 0 && (
                                <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mb-3">
                                    <div
                                        className="h-full bg-brand rounded-full transition-all"
                                        style={{
                                            width: `${(checkDone / checkTotal) * 100}%`,
                                        }}
                                    />
                                </div>
                            )}

                            <div className="space-y-0.5">
                                {checklist.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-2 py-1 group/item"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={item.completado}
                                            onChange={() =>
                                                toggleChecklist(item)
                                            }
                                            className="w-4 h-4 rounded text-brand border-gray-300 dark:border-gray-600 focus:ring-brand shrink-0"
                                        />
                                        <span
                                            className={clsx(
                                                "flex-1 text-sm",
                                                item.completado
                                                    ? "line-through text-gray-400 dark:text-gray-500"
                                                    : "text-gray-700 dark:text-gray-200",
                                            )}
                                        >
                                            {item.contenido}
                                        </span>
                                        <button
                                            onClick={() =>
                                                deleteChecklistItem(item)
                                            }
                                            className="opacity-0 group-hover/item:opacity-100 p-0.5 text-gray-400 hover:text-red-500 transition-all"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {addingItem ? (
                                <div className="flex gap-2 mt-2">
                                    <input
                                        autoFocus
                                        value={newItemTexto}
                                        onChange={(e) =>
                                            setNewItemTexto(e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter")
                                                addChecklist();
                                            if (e.key === "Escape") {
                                                setNewItemTexto("");
                                                setAddingItem(false);
                                            }
                                        }}
                                        placeholder="Nuevo elemento..."
                                        className="flex-1 text-sm border-gray-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-xl focus:border-brand focus:ring-brand"
                                    />
                                    <button
                                        onClick={addChecklist}
                                        className="px-3 py-1.5 bg-brand text-white rounded-xl hover:bg-brand/90"
                                    >
                                        <Check className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => {
                                            setNewItemTexto("");
                                            setAddingItem(false);
                                        }}
                                        className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setAddingItem(true)}
                                    className="mt-2 flex items-center gap-1 text-xs text-brand hover:underline"
                                >
                                    <Plus className="w-3.5 h-3.5" /> Agregar
                                    elemento
                                </button>
                            )}
                        </div>

                        {/* Attachments */}
                        <div>
                            <label
                                className={
                                    sectionLabel + " flex items-center gap-1.5"
                                }
                            >
                                <Paperclip className="w-3.5 h-3.5" /> Adjuntos
                            </label>

                            {adjuntos.length > 0 && (
                                <div className="space-y-1 mb-3">
                                    {adjuntos.map((adj) => (
                                        <div
                                            key={adj.id}
                                            className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-700/50 rounded-xl group/adj"
                                        >
                                            <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                                            <a
                                                href={adj.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex-1 min-w-0 text-sm text-brand hover:underline truncate"
                                            >
                                                {adj.nombre}
                                            </a>
                                            <span className="text-xs text-gray-400 shrink-0">
                                                {adj.tamanio}
                                            </span>
                                            <button
                                                onClick={() =>
                                                    deleteAdjunto(adj)
                                                }
                                                className="opacity-0 group-hover/adj:opacity-100 p-0.5 text-gray-400 hover:text-red-500 transition-all shrink-0"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <input
                                ref={fileRef}
                                type="file"
                                className="hidden"
                                onChange={(e) => uploadFile(e.target.files[0])}
                            />
                            <button
                                onClick={() => fileRef.current?.click()}
                                disabled={uploadingFile}
                                className="flex items-center justify-center gap-2 w-full px-3 py-2.5 text-sm border-2 border-dashed border-gray-200 dark:border-gray-600 rounded-xl text-gray-400 hover:border-brand hover:text-brand transition-colors disabled:opacity-50"
                            >
                                {uploadingFile ? (
                                    "Subiendo..."
                                ) : (
                                    <>
                                        <Plus className="w-4 h-4" /> Adjuntar
                                        archivo
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* ─ Right column: meta actions */}
                    <div className="p-5 space-y-5 bg-gray-50/50 dark:bg-gray-700/20">
                        {/* Column */}
                        <div>
                            <label className={sectionLabel}>Columna</label>
                            <SelectField
                                id="modal_col"
                                value={estadoKanban}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setEstadoKanban(val);
                                    save({ estado_kanban: val });
                                }}
                            >
                                {columnas.map((c) => (
                                    <option key={c.id}>{c.nombre}</option>
                                ))}
                            </SelectField>
                        </div>

                        {/* Responsables */}
                        <div>
                            <label
                                className={
                                    sectionLabel + " flex items-center gap-1.5"
                                }
                            >
                                <Users className="w-3.5 h-3.5" /> Responsables
                            </label>
                            <div className="border border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden divide-y divide-gray-100 dark:divide-gray-700 max-h-44 overflow-y-auto">
                                {tecnicos.length === 0 && (
                                    <p className="text-xs text-gray-400 text-center py-3">
                                        Sin técnicos disponibles
                                    </p>
                                )}
                                {tecnicos.map((t) => (
                                    <label
                                        key={t.id}
                                        className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-white dark:hover:bg-gray-700/60 transition-colors"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={asignados.includes(t.id)}
                                            onChange={() =>
                                                setAsignados((prev) =>
                                                    prev.includes(t.id)
                                                        ? prev.filter(
                                                              (id) =>
                                                                  id !== t.id,
                                                          )
                                                        : [...prev, t.id],
                                                )
                                            }
                                            className="w-4 h-4 rounded text-brand border-gray-300 dark:border-gray-500 focus:ring-brand shrink-0"
                                        />
                                        <div className="w-6 h-6 rounded-full bg-brand/20 text-brand flex items-center justify-center text-xs font-bold shrink-0">
                                            {initials(t.name)}
                                        </div>
                                        <span className="text-xs text-gray-700 dark:text-gray-200 truncate">
                                            {t.name}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Due date */}
                        <div>
                            <label
                                className={
                                    sectionLabel + " flex items-center gap-1.5"
                                }
                            >
                                <Calendar className="w-3.5 h-3.5" /> Fecha
                                límite
                            </label>
                            <input
                                type="date"
                                value={fechaVenc}
                                onChange={(e) => setFechaVenc(e.target.value)}
                                className="block w-full text-sm border-gray-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-xl focus:border-brand focus:ring-brand"
                            />
                        </div>

                        {/* Save */}
                        <button
                            onClick={() => save()}
                            disabled={saving}
                            className="w-full py-2 text-sm font-semibold bg-brand text-white rounded-xl hover:bg-brand/90 transition-colors disabled:opacity-60"
                        >
                            {saving ? "Guardando..." : "Guardar cambios"}
                        </button>

                        {/* Delete */}
                        {isAdmin && (
                            <button
                                onClick={destroy}
                                className="w-full py-2 text-sm font-medium text-red-500 border border-red-200 dark:border-red-800/50 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center gap-1.5"
                            >
                                <Trash2 className="w-4 h-4" /> Eliminar tarea
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Collaborators management modal ──────────────────────────────────────────
function ColaboradoresModal({ proyecto, tecnicos, authId, onClose }) {
    const currentIds = proyecto.colaboradores?.map((c) => c.id) ?? [];
    const [selected, setSelected] = useState(currentIds);
    const [saving, setSaving] = useState(false);

    const toggle = (id) =>
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );

    const save = () => {
        setSaving(true);
        router.patch(
            route("proyectos.update", proyecto.id),
            { colaboradores: selected },
            {
                preserveScroll: true,
                onSuccess: onClose,
                onFinish: () => setSaving(false),
            },
        );
    };

    const filteredTecnicos = tecnicos.filter((t) => t.id !== authId);

    return (
        <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-brand" /> Colaboradores
                </h3>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
                Los colaboradores nuevos recibirán una notificación.
            </p>
            <div className="max-h-64 overflow-y-auto space-y-1 border border-gray-200 dark:border-gray-700 rounded-xl p-2 bg-gray-50 dark:bg-gray-900/50">
                {filteredTecnicos.length === 0 && (
                    <p className="text-sm text-gray-400 text-center py-4">
                        No hay técnicos disponibles
                    </p>
                )}
                {filteredTecnicos.map((t) => (
                    <label
                        key={t.id}
                        className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-white dark:hover:bg-gray-800 transition-colors"
                    >
                        <input
                            type="checkbox"
                            checked={selected.includes(t.id)}
                            onChange={() => toggle(t.id)}
                            className="w-4 h-4 text-brand border-gray-300 rounded focus:ring-brand"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-200">
                            {t.name}
                        </span>
                        {currentIds.includes(t.id) && (
                            <span className="ml-auto text-xs text-gray-400 dark:text-gray-500">
                                actual
                            </span>
                        )}
                    </label>
                ))}
            </div>
            <div className="flex justify-end gap-2">
                <SecondaryButton onClick={onClose}>Cancelar</SecondaryButton>
                <PrimaryButton onClick={save} disabled={saving}>
                    {saving ? "Guardando..." : "Guardar"}
                </PrimaryButton>
            </div>
        </div>
    );
}

// ─── Main Kanban page ─────────────────────────────────────────────────────────
export default function Show({ proyecto, tecnicos, isAdmin, authId = null }) {
    // Card drag state
    const [draggingId, setDraggingId] = useState(null);
    const [dragOverCol, setDragOverCol] = useState(null);
    const [localTareas, setLocalTareas] = useState(proyecto.tareas ?? []);

    // Column drag state
    const [localColumnas, setLocalColumnas] = useState(proyecto.columnas ?? []);
    const [draggingColId, setDraggingColId] = useState(null);
    const [dragOverColId, setDragOverColId] = useState(null);

    // "columna" | "tarea" | null — set on dragStart so dragOver/drop can branch
    const dragTypeRef = useRef(null);

    const [addingIn, setAddingIn] = useState(null);
    const [selectedTareaId, setSelectedTareaId] = useState(null);
    const selectedTarea =
        localTareas.find((t) => t.id === selectedTareaId) ?? null;
    const [showColabs, setShowColabs] = useState(false);
    const [addingCol, setAddingCol] = useState(false);
    const [newColNombre, setNewColNombre] = useState("");
    const newColInputRef = useRef(null);
    const savingColRef = useRef(false); // guard anti doble-envío (Enter + clic)

    useEffect(() => {
        setLocalTareas(proyecto.tareas ?? []);
    }, [proyecto.tareas]);

    useEffect(() => {
        setLocalColumnas(proyecto.columnas ?? []);
    }, [proyecto.columnas]);

    useEffect(() => {
        if (addingCol) newColInputRef.current?.focus();
    }, [addingCol]);

    // ── Card drag ──────────────────────────────────────────────────────────
    const handleCardDragStart = (e, id) => {
        e.stopPropagation(); // don't bubble to column
        dragTypeRef.current = "tarea";
        e.dataTransfer.setData("tareaId", String(id));
        setDraggingId(id);
    };

    // ── Column drag ────────────────────────────────────────────────────────
    const handleColDragStart = (e, colId) => {
        e.stopPropagation();
        dragTypeRef.current = "columna";
        e.dataTransfer.effectAllowed = "move";
        setDraggingColId(colId);
    };

    // ── Shared dragOver / dragLeave / drop ─────────────────────────────────
    const handleDragOver = (e, colNombre, colId) => {
        e.preventDefault();
        if (dragTypeRef.current === "columna") {
            setDragOverColId(colId);
        } else {
            setDragOverCol(colNombre);
        }
    };

    const handleDragLeave = () => {
        setDragOverCol(null);
        setDragOverColId(null);
    };

    const handleDrop = (e, colNombre, colId) => {
        e.preventDefault();

        if (dragTypeRef.current === "columna") {
            const fromId = draggingColId;
            setDraggingColId(null);
            setDragOverColId(null);
            dragTypeRef.current = null;

            if (!fromId || fromId === colId) return;

            setLocalColumnas((prev) => {
                const next = [...prev];
                const fromIdx = next.findIndex((c) => c.id === fromId);
                const toIdx = next.findIndex((c) => c.id === colId);
                const [moved] = next.splice(fromIdx, 1);
                next.splice(toIdx, 0, moved);
                router.post(
                    route("proyectos.columnas.reorder", proyecto.id),
                    { orden: next.map((c) => c.id) },
                    { preserveScroll: true },
                );
                return next;
            });
        } else {
            const id = parseInt(e.dataTransfer.getData("tareaId"), 10);
            const item = localTareas.find((t) => t.id === id);
            setDraggingId(null);
            setDragOverCol(null);
            dragTypeRef.current = null;

            if (!item || item.estado_kanban === colNombre) return;

            setLocalTareas((prev) =>
                prev.map((t) =>
                    t.id === id ? { ...t, estado_kanban: colNombre } : t,
                ),
            );
            router.patch(
                route("proyectos.tareas.update", {
                    proyecto: proyecto.id,
                    tarea: id,
                }),
                { estado_kanban: colNombre },
                { preserveScroll: true },
            );
        }
    };

    const handleDragEnd = () => {
        setDraggingId(null);
        setDragOverCol(null);
        setDraggingColId(null);
        setDragOverColId(null);
        dragTypeRef.current = null;
    };

    const byColumna = (nombre) =>
        localTareas.filter((t) => t.estado_kanban === nombre);

    const addColumn = () => {
        const trimmed = newColNombre.trim();
        if (!trimmed || savingColRef.current) return;
        savingColRef.current = true;
        router.post(
            route("proyectos.columnas.store", proyecto.id),
            { nombre: trimmed },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNewColNombre("");
                    setAddingCol(false);
                },
                onFinish: () => {
                    savingColRef.current = false;
                },
            },
        );
    };

    return (
        <DashboardLayout>
            <Head title={`Proyecto — ${proyecto.nombre}`} />

            {/* ── Header ────────────────────────────────────────────────── */}
            <div className="flex flex-col gap-2 mb-6 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <Link
                        href={route("proyectos.index")}
                        className="inline-flex items-center gap-1 text-sm text-brand hover:underline mb-2"
                    >
                        <ArrowLeft className="w-4 h-4" /> Proyectos TI
                    </Link>
                    <div className="flex items-center gap-3 flex-wrap">
                        <FolderKanban className="w-6 h-6 text-brand shrink-0" />
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">
                                {proyecto.nombre}
                            </h2>
                            {proyecto.descripcion && (
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                                    {proyecto.descripcion}
                                </p>
                            )}
                        </div>
                        <span
                            className={clsx(
                                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0",
                                ESTADO_PROJECT[proyecto.estado] ??
                                    ESTADO_PROJECT["Activo"],
                            )}
                        >
                            {proyecto.estado}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                        {localTareas.length}{" "}
                        {localTareas.length === 1 ? "tarea" : "tareas"}
                    </span>
                    {isAdmin && (
                        <button
                            onClick={() => setShowColabs(true)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-brand hover:text-brand transition-colors"
                        >
                            <Users className="w-4 h-4" />
                            Colaboradores
                            {proyecto.colaboradores?.length > 0 && (
                                <span className="text-xs font-bold text-brand">
                                    ({proyecto.colaboradores.length})
                                </span>
                            )}
                        </button>
                    )}
                </div>
            </div>

            {/* ── Kanban board — horizontal scroll ──────────────────────── */}
            <div className="flex gap-4 overflow-x-auto pb-6 items-start min-h-[300px]">
                {localColumnas.map((col, idx) => {
                    const cards = byColumna(col.nombre);
                    const isCardTarget =
                        dragOverCol === col.nombre &&
                        dragTypeRef.current !== "columna";
                    const isColTarget =
                        dragOverColId === col.id &&
                        dragTypeRef.current === "columna";
                    const isDraggingThisCol = draggingColId === col.id;
                    const accentColor = COL_COLORS[idx % COL_COLORS.length];
                    const bgColor = COL_BG[idx % COL_BG.length];
                    const isAdding = addingIn === col.nombre;

                    return (
                        <div
                            key={col.id}
                            onDragOver={(e) =>
                                handleDragOver(e, col.nombre, col.id)
                            }
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, col.nombre, col.id)}
                            onDragEnd={handleDragEnd}
                            className={clsx(
                                "flex flex-col rounded-2xl border-2 border-t-4 transition-all w-72 shrink-0",
                                accentColor,
                                isDraggingThisCol && "opacity-40 scale-95",
                                isColTarget
                                    ? "border-brand ring-2 ring-brand/30 bg-brand/5 dark:bg-brand/10"
                                    : isCardTarget
                                      ? "border-brand bg-brand/5 dark:bg-brand/10"
                                      : "border-gray-200 dark:border-gray-700 " +
                                        bgColor,
                            )}
                        >
                            {/* Column header */}
                            <div className="flex items-center justify-between px-2 py-2 group">
                                {/* Drag handle for column reordering (admin only) */}
                                {isAdmin && (
                                    <div
                                        draggable
                                        onDragStart={(e) =>
                                            handleColDragStart(e, col.id)
                                        }
                                        title="Arrastrar columna"
                                        className="flex items-center justify-center w-5 h-5 shrink-0 cursor-grab active:cursor-grabbing text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-400 transition-colors mr-0.5"
                                    >
                                        <GripVertical className="w-4 h-4" />
                                    </div>
                                )}
                                <ColumnHeader
                                    columna={col}
                                    proyectoId={proyecto.id}
                                    isAdmin={isAdmin}
                                />
                                <div className="flex items-center gap-1 pr-2 shrink-0">
                                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 shadow-sm border border-gray-200 dark:border-gray-600">
                                        {cards.length}
                                    </span>
                                    {isAdmin && (
                                        <>
                                            <button
                                                onClick={() =>
                                                    setAddingIn(
                                                        isAdding
                                                            ? null
                                                            : col.nombre,
                                                    )
                                                }
                                                title="Agregar tarea"
                                                className="w-6 h-6 flex items-center justify-center rounded-lg bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-400 hover:text-brand hover:border-brand transition-colors shadow-sm"
                                            >
                                                <Plus className="w-3.5 h-3.5" />
                                            </button>
                                            {localColumnas.length > 1 && (
                                                <button
                                                    onClick={() => {
                                                        if (
                                                            !confirm(
                                                                `¿Eliminar la columna "${col.nombre}"? Las tareas se moverán a la primera columna.`,
                                                            )
                                                        )
                                                            return;
                                                        router.delete(
                                                            route(
                                                                "proyectos.columnas.destroy",
                                                                {
                                                                    proyecto:
                                                                        proyecto.id,
                                                                    columna:
                                                                        col.id,
                                                                },
                                                            ),
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        );
                                                    }}
                                                    title="Eliminar columna"
                                                    className="w-6 h-6 flex items-center justify-center rounded-lg bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-400 hover:text-red-500 hover:border-red-300 transition-colors shadow-sm"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Cards */}
                            <div className="flex-1 px-3 pb-3 space-y-2 overflow-y-auto max-h-[65vh]">
                                {isCardTarget && cards.length === 0 && (
                                    <div className="flex items-center justify-center h-16 rounded-xl border-2 border-dashed border-brand text-brand text-xs font-medium">
                                        Soltar aquí
                                    </div>
                                )}

                                {isAdding && (
                                    <AddTareaForm
                                        proyectoId={proyecto.id}
                                        columnNombre={col.nombre}
                                        tecnicos={tecnicos}
                                        isAdmin={isAdmin}
                                        onDone={() => setAddingIn(null)}
                                    />
                                )}

                                {cards.map((t) => (
                                    <TareaCard
                                        key={t.id}
                                        tarea={t}
                                        onDragStart={handleCardDragStart}
                                        onSelect={setSelectedTareaId}
                                    />
                                ))}

                                {!isCardTarget &&
                                    cards.length === 0 &&
                                    !isAdding && (
                                        <div className="flex items-center justify-center h-12 text-xs text-gray-400 dark:text-gray-600 italic">
                                            Sin tareas
                                        </div>
                                    )}
                            </div>
                        </div>
                    );
                })}

                {/* Add column */}
                {isAdmin && (
                    <div className="w-64 shrink-0">
                        {addingCol ? (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl border-2 border-dashed border-brand/50 p-4 space-y-3">
                                <input
                                    ref={newColInputRef}
                                    value={newColNombre}
                                    onChange={(e) =>
                                        setNewColNombre(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") addColumn();
                                        if (e.key === "Escape") {
                                            setNewColNombre("");
                                            setAddingCol(false);
                                        }
                                    }}
                                    placeholder="Nombre de la columna..."
                                    className="w-full text-sm border-gray-300 rounded-xl dark:border-gray-600 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand"
                                />
                                <div className="flex gap-2">
                                    <PrimaryButton
                                        type="button"
                                        onClick={addColumn}
                                        className="text-xs py-1.5 flex-1"
                                    >
                                        Añadir columna
                                    </PrimaryButton>
                                    <SecondaryButton
                                        type="button"
                                        onClick={() => {
                                            setNewColNombre("");
                                            setAddingCol(false);
                                        }}
                                        className="text-xs py-1.5"
                                    >
                                        <X className="w-4 h-4" />
                                    </SecondaryButton>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => setAddingCol(true)}
                                className="w-full flex items-center justify-center gap-2 px-4 py-5 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-600 text-sm text-gray-400 dark:text-gray-500 hover:border-brand hover:text-brand dark:hover:border-brand dark:hover:text-brand transition-colors"
                            >
                                <Plus className="w-4 h-4" /> Añadir columna
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Task detail modal */}
            <Modal
                show={!!selectedTarea}
                onClose={() => setSelectedTareaId(null)}
                maxWidth="2xl"
            >
                {selectedTarea && (
                    <TareaModal
                        tarea={selectedTarea}
                        proyecto={proyecto}
                        tecnicos={tecnicos}
                        isAdmin={isAdmin}
                        columnas={localColumnas}
                        onClose={() => setSelectedTareaId(null)}
                    />
                )}
            </Modal>

            {/* Collaborators modal */}
            <Modal
                show={showColabs}
                onClose={() => setShowColabs(false)}
                maxWidth="sm"
            >
                <ColaboradoresModal
                    proyecto={proyecto}
                    tecnicos={tecnicos}
                    authId={authId}
                    onClose={() => setShowColabs(false)}
                />
            </Modal>
        </DashboardLayout>
    );
}
