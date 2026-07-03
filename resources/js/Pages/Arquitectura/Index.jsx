import React, { useState, useEffect, useRef } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, useForm, router } from "@inertiajs/react";
import {
    Layers,
    Plus,
    Settings2,
    Pencil,
    Trash2,
    Download,
    FileText,
    File,
    FileSpreadsheet,
    Image as ImageIcon,
    Tag,
    FolderOpen,
    X,
    ChevronDown,
} from "lucide-react";
import * as LucideIcons from "lucide-react";
import clsx from "clsx";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function DynamicIcon({ name, ...props }) {
    const Icon = name && LucideIcons[name] ? LucideIcons[name] : null;
    return Icon ? <Icon {...props} /> : null;
}

// Íconos curados para categorías de Arquitectura Empresarial
const AE_ICONS = [
    // Infraestructura
    "Server", "Database", "Cloud", "HardDrive", "Cpu", "Network",
    // Aplicaciones
    "AppWindow", "Layers", "Code2", "Component", "Globe", "Monitor",
    // Datos
    "Table2", "BarChart3", "PieChart", "LineChart", "FileSpreadsheet", "FileCode",
    // Seguridad
    "Shield", "Lock", "Key", "ShieldCheck", "Eye", "Fingerprint",
    // Integración
    "Link2", "Share2", "Webhook", "Plug", "ArrowLeftRight", "GitMerge",
    // Negocio
    "Building2", "Briefcase", "Users", "Landmark", "Target", "TrendingUp",
    // Procesos
    "Workflow", "GitBranch", "Settings2", "Cog", "Shuffle", "Activity",
    // Documentos
    "FileText", "BookOpen", "Clipboard", "File", "Book", "Map",
    // General
    "FolderOpen", "Tag", "Package", "Box", "Zap", "Compass",
];

function IconPicker({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
                setSearch("");
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const filtered = search.trim()
        ? AE_ICONS.filter((n) => n.toLowerCase().includes(search.toLowerCase()))
        : AE_ICONS;

    const SelectedIcon = value && LucideIcons[value] ? LucideIcons[value] : null;

    return (
        <div ref={ref} className="mt-1">
            {/* Botón trigger */}
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-left bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition"
            >
                {SelectedIcon ? (
                    <>
                        <SelectedIcon className="w-4 h-4 text-brand shrink-0" />
                        <span className="text-gray-900 dark:text-white">{value}</span>
                    </>
                ) : (
                    <span className="text-gray-400">Sin ícono</span>
                )}
                <ChevronDown
                    className={clsx(
                        "ml-auto w-4 h-4 text-gray-400 shrink-0 transition-transform",
                        open && "rotate-180",
                    )}
                />
            </button>

            {/* Panel inline — flujo normal, sin posicionamiento absoluto */}
            {open && (
                <div className="mt-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-3">
                    <input
                        autoFocus
                        type="text"
                        placeholder="Buscar ícono..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full mb-2 px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand"
                    />
                    <div className="grid grid-cols-5 gap-1 max-h-44 overflow-y-auto pr-0.5">
                        {filtered.map((name) => {
                            const Icon = LucideIcons[name];
                            if (!Icon) return null;
                            return (
                                <button
                                    key={name}
                                    type="button"
                                    title={name}
                                    onClick={() => {
                                        onChange(name);
                                        setOpen(false);
                                        setSearch("");
                                    }}
                                    className={clsx(
                                        "flex flex-col items-center justify-center gap-0.5 p-1.5 rounded-lg transition-colors",
                                        value === name
                                            ? "bg-brand/10 text-brand ring-1 ring-brand"
                                            : "text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-700",
                                    )}
                                >
                                    <Icon className="w-4 h-4" />
                                    <span
                                        className="truncate w-full text-center leading-none"
                                        style={{ fontSize: "7px" }}
                                    >
                                        {name}
                                    </span>
                                </button>
                            );
                        })}
                        {filtered.length === 0 && (
                            <p className="col-span-6 py-4 text-center text-xs text-gray-400">
                                Sin resultados
                            </p>
                        )}
                    </div>
                    {value && (
                        <button
                            type="button"
                            onClick={() => {
                                onChange("");
                                setOpen(false);
                                setSearch("");
                            }}
                            className="mt-2 w-full text-xs text-gray-400 hover:text-red-500 transition-colors text-center"
                        >
                            Quitar ícono
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

function getMimeIcon(mime) {
    if (!mime) return File;
    if (mime.includes("pdf")) return FileText;
    if (
        mime.includes("spreadsheet") ||
        mime.includes("excel") ||
        mime.includes("xls")
    )
        return FileSpreadsheet;
    if (mime.includes("image")) return ImageIcon;
    return File;
}

const ESTADO_BADGE = {
    Publicado:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    Borrador:
        "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
    Archivado:
        "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
};

// ─── ArtefactoCard ────────────────────────────────────────────────────────────

function ArtefactoCard({ artefacto, isAdmin, onEdit, onDelete }) {
    const FileIcon = getMimeIcon(artefacto.archivo?.mime);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col overflow-hidden transition-shadow hover:shadow-md">
            {/* Cuerpo */}
            <div className="p-5 flex-1">
                <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="p-2.5 rounded-xl bg-brand/10 dark:bg-brand/20 shrink-0">
                        <FileIcon className="w-5 h-5 text-brand" />
                    </div>
                    <span
                        className={clsx(
                            "px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0",
                            ESTADO_BADGE[artefacto.estado] ??
                                ESTADO_BADGE.Publicado,
                        )}
                    >
                        {artefacto.estado}
                    </span>
                </div>

                <h3 className="font-semibold text-gray-900 dark:text-white text-base leading-snug mb-1">
                    {artefacto.titulo}
                </h3>

                {artefacto.version && (
                    <p className="text-xs font-mono text-brand dark:text-brand-light mb-2">
                        v{artefacto.version}
                    </p>
                )}

                {artefacto.descripcion && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">
                        {artefacto.descripcion}
                    </p>
                )}

                {/* Etiquetas */}
                {artefacto.etiquetas && artefacto.etiquetas.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {artefacto.etiquetas.map((etiqueta) => (
                            <span
                                key={etiqueta.id}
                                style={{
                                    backgroundColor: etiqueta.color + "22",
                                    color: etiqueta.color,
                                    borderColor: etiqueta.color + "55",
                                }}
                                className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border"
                            >
                                {etiqueta.nombre}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Pie de tarjeta */}
            <div className="px-5 py-3 border-t border-gray-50 dark:border-gray-700/50 flex items-center justify-between gap-2">
                {artefacto.archivo ? (
                    <div className="flex items-center gap-1.5 min-w-0">
                        <FileIcon className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {artefacto.archivo.nombre}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">
                            ({artefacto.archivo.tamano})
                        </span>
                    </div>
                ) : (
                    <span className="text-xs text-gray-400 dark:text-gray-500 italic">
                        Sin archivo adjunto
                    </span>
                )}

                <div className="flex items-center gap-0.5 shrink-0">
                    {artefacto.archivo && (
                        <a
                            href={artefacto.archivo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-brand hover:bg-brand/10 dark:hover:bg-brand/20 transition-colors"
                            title="Ver / Descargar"
                        >
                            <Download className="w-4 h-4" />
                        </a>
                    )}
                    {isAdmin && (
                        <>
                            <button
                                onClick={onEdit}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                title="Editar"
                            >
                                <Pencil className="w-4 h-4" />
                            </button>
                            <button
                                onClick={onDelete}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                title="Eliminar"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─── Campos compartidos del formulario de artefacto ───────────────────────────

function ArtefactoFields({ form, categorias, etiquetas, isEdit = false }) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <InputLabel
                        htmlFor="titulo"
                        value="Título *"
                        className="dark:text-gray-300"
                    />
                    <TextInput
                        id="titulo"
                        value={form.data.titulo}
                        onChange={(e) => form.setData("titulo", e.target.value)}
                        className="mt-1 block w-full rounded-xl dark:bg-gray-900 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand"
                        required
                    />
                    <InputError message={form.errors.titulo} className="mt-1" />
                </div>
                <div>
                    <InputLabel
                        htmlFor="version"
                        value="Versión"
                        className="dark:text-gray-300"
                    />
                    <TextInput
                        id="version"
                        value={form.data.version}
                        onChange={(e) =>
                            form.setData("version", e.target.value)
                        }
                        placeholder="1.0.0"
                        className="mt-1 block w-full rounded-xl dark:bg-gray-900 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand"
                    />
                    <InputError
                        message={form.errors.version}
                        className="mt-1"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <InputLabel
                        htmlFor="ae_categoria_id"
                        value="Categoría *"
                        className="dark:text-gray-300"
                    />
                    <div className="relative mt-1">
                        <select
                            id="ae_categoria_id"
                            value={form.data.ae_categoria_id}
                            onChange={(e) =>
                                form.setData("ae_categoria_id", e.target.value)
                            }
                            className="block w-full py-2 pl-3 pr-9 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none rounded-xl dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand"
                            required
                        >
                            <option value="">-- Seleccionar --</option>
                            {categorias.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.nombre}
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
                    </div>
                    <InputError
                        message={form.errors.ae_categoria_id}
                        className="mt-1"
                    />
                </div>
                <div>
                    <InputLabel
                        htmlFor="estado"
                        value="Estado *"
                        className="dark:text-gray-300"
                    />
                    <div className="relative mt-1">
                        <select
                            id="estado"
                            value={form.data.estado}
                            onChange={(e) =>
                                form.setData("estado", e.target.value)
                            }
                            className="block w-full py-2 pl-3 pr-9 text-sm text-gray-900 bg-white border-gray-300 shadow-sm appearance-none rounded-xl dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand"
                        >
                            <option value="Publicado">Publicado</option>
                            <option value="Borrador">Borrador</option>
                            <option value="Archivado">Archivado</option>
                        </select>
                        <ChevronDown className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2" />
                    </div>
                    <InputError
                        message={form.errors.estado}
                        className="mt-1"
                    />
                </div>
            </div>

            <div>
                <InputLabel
                    htmlFor="descripcion"
                    value="Descripción"
                    className="dark:text-gray-300"
                />
                <textarea
                    id="descripcion"
                    value={form.data.descripcion}
                    onChange={(e) =>
                        form.setData("descripcion", e.target.value)
                    }
                    rows={3}
                    className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:border-brand focus:ring-brand text-sm shadow-sm"
                />
                <InputError
                    message={form.errors.descripcion}
                    className="mt-1"
                />
            </div>

            {/* Etiquetas (checkboxes) */}
            {etiquetas.length > 0 && (
                <div>
                    <InputLabel
                        value="Etiquetas"
                        className="dark:text-gray-300 mb-2"
                    />
                    <div className="flex flex-wrap gap-2">
                        {etiquetas.map((etiqueta) => {
                            const checked =
                                form.data.etiquetas.includes(etiqueta.id);
                            return (
                                <label
                                    key={etiqueta.id}
                                    className="flex items-center gap-1.5 cursor-pointer"
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={(e) => {
                                            const ids = form.data.etiquetas;
                                            form.setData(
                                                "etiquetas",
                                                e.target.checked
                                                    ? [...ids, etiqueta.id]
                                                    : ids.filter(
                                                          (id) =>
                                                              id !== etiqueta.id,
                                                      ),
                                            );
                                        }}
                                        className="rounded border-gray-300 text-brand focus:ring-brand dark:border-gray-600 dark:bg-gray-700"
                                    />
                                    <span
                                        style={{
                                            backgroundColor:
                                                etiqueta.color + "22",
                                            color: etiqueta.color,
                                        }}
                                        className="px-2 py-0.5 rounded-full text-xs font-medium"
                                    >
                                        {etiqueta.nombre}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Archivo */}
            <div>
                <InputLabel
                    htmlFor="archivo"
                    value={isEdit ? "Reemplazar Archivo" : "Archivo Adjunto"}
                    className="dark:text-gray-300"
                />
                <input
                    id="archivo"
                    type="file"
                    onChange={(e) =>
                        form.setData("archivo", e.target.files[0] ?? null)
                    }
                    className="mt-1 block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-brand/10 file:text-brand hover:file:bg-brand/20 transition-colors cursor-pointer"
                />
                {isEdit && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        Deja vacío para conservar el archivo actual.
                    </p>
                )}
                <InputError message={form.errors.archivo} className="mt-1" />
            </div>
        </div>
    );
}

// ─── Panel de gestión (categorías y etiquetas) ────────────────────────────────

function ManagePanel({ categorias, etiquetas, onClose }) {
    const [mgmtTab, setMgmtTab] = useState("categorias");

    // Formulario categorías
    const [editingCat, setEditingCat] = useState(null);
    const createCatForm = useForm({ nombre: "", descripcion: "", icono: "" });
    const editCatForm   = useForm({ _method: "PATCH", nombre: "", descripcion: "", icono: "" });
    const catForm = editingCat ? editCatForm : createCatForm;

    const openEditCat = (cat) => {
        setEditingCat(cat);
        editCatForm.setData({
            _method: "PATCH",
            nombre: cat.nombre,
            descripcion: cat.descripcion ?? "",
            icono: cat.icono ?? "",
        });
    };
    const cancelEditCat = () => {
        setEditingCat(null);
        editCatForm.reset();
        editCatForm.clearErrors();
    };
    const submitCat = (e) => {
        e.preventDefault();
        if (editingCat) {
            editCatForm.post(
                route("arquitectura.categorias.update", editingCat.id),
                { onSuccess: cancelEditCat },
            );
        } else {
            createCatForm.post(route("arquitectura.categorias.store"), {
                onSuccess: () => createCatForm.reset(),
            });
        }
    };

    // Formulario etiquetas
    const [editingTag, setEditingTag] = useState(null);
    const createTagForm = useForm({ nombre: "", color: "#6b7280" });
    const editTagForm   = useForm({ _method: "PATCH", nombre: "", color: "#6b7280" });
    const tagForm = editingTag ? editTagForm : createTagForm;

    const openEditTag = (tag) => {
        setEditingTag(tag);
        editTagForm.setData({ _method: "PATCH", nombre: tag.nombre, color: tag.color });
    };
    const cancelEditTag = () => {
        setEditingTag(null);
        editTagForm.reset();
        editTagForm.clearErrors();
    };
    const submitTag = (e) => {
        e.preventDefault();
        if (editingTag) {
            editTagForm.post(route("arquitectura.etiquetas.update", editingTag.id), {
                onSuccess: cancelEditTag,
            });
        } else {
            createTagForm.post(route("arquitectura.etiquetas.store"), {
                onSuccess: () => createTagForm.reset(),
            });
        }
    };

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Settings2 className="w-5 h-5 text-brand" />
                    Gestionar Repositorio AE
                </h2>
                <button
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Tabs internos */}
            <div className="flex border-b border-gray-200 dark:border-gray-700 mb-5">
                {["categorias", "etiquetas"].map((t) => (
                    <button
                        key={t}
                        onClick={() => setMgmtTab(t)}
                        className={clsx(
                            "px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors capitalize",
                            mgmtTab === t
                                ? "border-brand text-brand"
                                : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300",
                        )}
                    >
                        {t === "categorias" ? "Categorías" : "Etiquetas"}
                    </button>
                ))}
            </div>

            {/* ── Categorías ── */}
            {mgmtTab === "categorias" && (
                <div className="space-y-4">
                    {/* Lista existente */}
                    {categorias.length > 0 && (
                        <ul className="divide-y divide-gray-100 dark:divide-gray-700/50 mb-4">
                            {categorias.map((cat) => (
                                <li
                                    key={cat.id}
                                    className="flex items-center justify-between py-2.5 gap-3"
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        {cat.icono && (
                                            <DynamicIcon
                                                name={cat.icono}
                                                className="w-4 h-4 text-brand shrink-0"
                                            />
                                        )}
                                        <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                            {cat.nombre}
                                        </span>
                                        {cat.descripcion && (
                                            <span className="text-xs text-gray-400 truncate hidden sm:block">
                                                — {cat.descripcion}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex gap-1 shrink-0">
                                        <button
                                            onClick={() => openEditCat(cat)}
                                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={() =>
                                                router.delete(
                                                    route(
                                                        "arquitectura.categorias.destroy",
                                                        cat.id,
                                                    ),
                                                    {
                                                        onBefore: () =>
                                                            confirm(
                                                                `¿Eliminar la categoría "${cat.nombre}"? Se eliminarán también todos sus artefactos.`,
                                                            ),
                                                    },
                                                )
                                            }
                                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}

                    {/* Formulario crear / editar */}
                    <form
                        onSubmit={submitCat}
                        className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700 space-y-3"
                    >
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            {editingCat
                                ? `Editando: ${editingCat.nombre}`
                                : "Nueva Categoría"}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel
                                    value="Nombre *"
                                    className="text-xs dark:text-gray-300"
                                />
                                <TextInput
                                    value={catForm.data.nombre}
                                    onChange={(e) =>
                                        catForm.setData(
                                            "nombre",
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full text-sm rounded-xl dark:bg-gray-900 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand"
                                    required
                                />
                                <InputError
                                    message={catForm.errors.nombre}
                                    className="mt-0.5"
                                />
                            </div>
                            <div>
                                <InputLabel
                                    value="Ícono"
                                    className="text-xs dark:text-gray-300"
                                />
                                <IconPicker
                                    value={catForm.data.icono}
                                    onChange={(v) => catForm.setData("icono", v)}
                                />
                            </div>
                        </div>
                        <div>
                            <InputLabel
                                value="Descripción"
                                className="text-xs dark:text-gray-300"
                            />
                            <TextInput
                                value={catForm.data.descripcion}
                                onChange={(e) =>
                                    catForm.setData(
                                        "descripcion",
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full text-sm rounded-xl dark:bg-gray-900 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand"
                            />
                        </div>
                        <div className="flex gap-2 pt-1">
                            <PrimaryButton
                                disabled={catForm.processing}
                                className="bg-brand hover:bg-brand-dark text-sm py-1.5"
                            >
                                {catForm.processing
                                    ? "Guardando..."
                                    : editingCat
                                      ? "Actualizar"
                                      : "Crear Categoría"}
                            </PrimaryButton>
                            {editingCat && (
                                <SecondaryButton
                                    type="button"
                                    onClick={cancelEditCat}
                                    className="text-sm py-1.5"
                                >
                                    Cancelar
                                </SecondaryButton>
                            )}
                        </div>
                    </form>
                </div>
            )}

            {/* ── Etiquetas ── */}
            {mgmtTab === "etiquetas" && (
                <div className="space-y-4">
                    {etiquetas.length > 0 && (
                        <ul className="divide-y divide-gray-100 dark:divide-gray-700/50 mb-4">
                            {etiquetas.map((tag) => (
                                <li
                                    key={tag.id}
                                    className="flex items-center justify-between py-2.5 gap-3"
                                >
                                    <span
                                        style={{
                                            backgroundColor: tag.color + "22",
                                            color: tag.color,
                                            borderColor: tag.color + "55",
                                        }}
                                        className="px-2.5 py-0.5 rounded-full text-xs font-medium border"
                                    >
                                        {tag.nombre}
                                    </span>
                                    <div className="flex gap-1 shrink-0">
                                        <button
                                            onClick={() => openEditTag(tag)}
                                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={() =>
                                                router.delete(
                                                    route(
                                                        "arquitectura.etiquetas.destroy",
                                                        tag.id,
                                                    ),
                                                    {
                                                        onBefore: () =>
                                                            confirm(
                                                                `¿Eliminar la etiqueta "${tag.nombre}"?`,
                                                            ),
                                                    },
                                                )
                                            }
                                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}

                    <form
                        onSubmit={submitTag}
                        className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700 space-y-3"
                    >
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            {editingTag
                                ? `Editando: ${editingTag.nombre}`
                                : "Nueva Etiqueta"}
                        </p>
                        <div className="flex gap-3 items-end">
                            <div className="flex-1">
                                <InputLabel
                                    value="Nombre *"
                                    className="text-xs dark:text-gray-300"
                                />
                                <TextInput
                                    value={tagForm.data.nombre}
                                    onChange={(e) =>
                                        tagForm.setData(
                                            "nombre",
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full text-sm rounded-xl dark:bg-gray-900 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand"
                                    required
                                />
                                <InputError
                                    message={tagForm.errors.nombre}
                                    className="mt-0.5"
                                />
                            </div>
                            <div>
                                <InputLabel
                                    value="Color"
                                    className="text-xs dark:text-gray-300"
                                />
                                <input
                                    type="color"
                                    value={tagForm.data.color}
                                    onChange={(e) =>
                                        tagForm.setData("color", e.target.value)
                                    }
                                    className="mt-1 h-9 w-14 rounded-xl border border-gray-300 dark:border-gray-600 cursor-pointer bg-white dark:bg-gray-900 p-0.5"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 pt-1">
                            <PrimaryButton
                                disabled={tagForm.processing}
                                className="bg-brand hover:bg-brand-dark text-sm py-1.5"
                            >
                                {tagForm.processing
                                    ? "Guardando..."
                                    : editingTag
                                      ? "Actualizar"
                                      : "Crear Etiqueta"}
                            </PrimaryButton>
                            {editingTag && (
                                <SecondaryButton
                                    type="button"
                                    onClick={cancelEditTag}
                                    className="text-sm py-1.5"
                                >
                                    Cancelar
                                </SecondaryButton>
                            )}
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function Index({ categorias, etiquetas, isAdmin }) {
    // Tab activa
    const [activeTab, setActiveTab] = useState(
        categorias.length > 0 ? categorias[0].id : null,
    );

    // Sincronizar tab cuando cambian las categorías (ej: creación/eliminación)
    useEffect(() => {
        if (categorias.length > 0 && !categorias.find((c) => c.id === activeTab)) {
            setActiveTab(categorias[0].id);
        }
    }, [categorias]);

    // Estado de modales
    const [showCreate, setShowCreate] = useState(false);
    const [editingArtefacto, setEditingArtefacto] = useState(null);
    const [deletingArtefacto, setDeletingArtefacto] = useState(null);
    const [showManage, setShowManage] = useState(false);

    // Formulario creación
    const createForm = useForm({
        titulo: "",
        descripcion: "",
        ae_categoria_id: activeTab ?? "",
        version: "",
        estado: "Publicado",
        etiquetas: [],
        archivo: null,
    });

    // Formulario edición (usa method spoofing _method: PATCH)
    const editForm = useForm({
        _method: "PATCH",
        titulo: "",
        descripcion: "",
        ae_categoria_id: "",
        version: "",
        estado: "Publicado",
        etiquetas: [],
        archivo: null,
    });

    const openCreate = () => {
        createForm.reset();
        createForm.setData("ae_categoria_id", activeTab ?? "");
        createForm.clearErrors();
        setShowCreate(true);
    };

    const closeCreate = () => {
        setShowCreate(false);
        createForm.reset();
        createForm.clearErrors();
    };

    const openEdit = (artefacto) => {
        editForm.setData({
            _method: "PATCH",
            titulo: artefacto.titulo,
            descripcion: artefacto.descripcion ?? "",
            ae_categoria_id: artefacto.ae_categoria_id,
            version: artefacto.version ?? "",
            estado: artefacto.estado,
            etiquetas: artefacto.etiquetas.map((e) => e.id),
            archivo: null,
        });
        editForm.clearErrors();
        setEditingArtefacto(artefacto);
    };

    const closeEdit = () => {
        setEditingArtefacto(null);
        editForm.reset();
        editForm.clearErrors();
    };

    const submitCreate = (e) => {
        e.preventDefault();
        createForm.post(route("arquitectura.artefactos.store"), {
            forceFormData: true,
            onSuccess: closeCreate,
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        editForm.post(
            route("arquitectura.artefactos.update", editingArtefacto.id),
            {
                forceFormData: true,
                onSuccess: closeEdit,
            },
        );
    };

    const confirmDelete = () => {
        router.delete(
            route("arquitectura.artefactos.destroy", deletingArtefacto.id),
            { onSuccess: () => setDeletingArtefacto(null) },
        );
    };

    const activeCategoria = categorias.find((c) => c.id === activeTab);

    return (
        <DashboardLayout>
            <Head title="Repositorio de Arquitectura Empresarial" />

            {/* ── Encabezado ── */}
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Layers className="w-6 h-6 text-brand" />
                        Repositorio de Arquitectura Empresarial
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Catálogo centralizado de artefactos, diagramas y
                        documentos de AE.
                    </p>
                </div>

                {isAdmin && (
                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            onClick={() => setShowManage(true)}
                            className="inline-flex items-center px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors shadow-sm"
                        >
                            <Settings2 className="w-4 h-4 mr-1.5 text-gray-500 dark:text-gray-400" />
                            Administrar
                        </button>
                        <button
                            onClick={openCreate}
                            className="inline-flex items-center px-4 py-2 bg-brand hover:bg-brand-dark transition-colors border border-transparent rounded-xl font-medium text-sm text-white shadow-md shadow-brand/20 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Nuevo Artefacto
                        </button>
                    </div>
                )}
            </div>

            {/* ── Estado vacío: sin categorías ── */}
            {categorias.length === 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center">
                    <FolderOpen className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                    <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        El repositorio está vacío
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {isAdmin
                            ? 'Crea categorías desde el botón "Administrar" para empezar a organizar los artefactos.'
                            : "Aún no hay artefactos publicados en el repositorio."}
                    </p>
                    {isAdmin && (
                        <button
                            onClick={() => setShowManage(true)}
                            className="mt-4 inline-flex items-center px-4 py-2 bg-brand hover:bg-brand-dark rounded-xl text-sm text-white font-medium transition-colors shadow-md shadow-brand/20"
                        >
                            <Settings2 className="w-4 h-4 mr-2" />
                            Crear primera categoría
                        </button>
                    )}
                </div>
            )}

            {/* ── Tabs por categoría ── */}
            {categorias.length > 0 && (
                <>
                    <div className="overflow-x-auto -mx-1 px-1 mb-6">
                        <div className="flex border-b border-gray-200 dark:border-gray-700 min-w-max">
                            {categorias.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveTab(cat.id)}
                                    className={clsx(
                                        "flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap",
                                        activeTab === cat.id
                                            ? "border-brand text-brand"
                                            : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600",
                                    )}
                                >
                                    {cat.icono && (
                                        <DynamicIcon
                                            name={cat.icono}
                                            className="w-4 h-4"
                                        />
                                    )}
                                    {cat.nombre}
                                    <span
                                        className={clsx(
                                            "ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                                            activeTab === cat.id
                                                ? "bg-brand/15 text-brand"
                                                : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
                                        )}
                                    >
                                        {cat.artefactos.length}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* ── Grid de tarjetas ── */}
                    {activeCategoria && (
                        <>
                            {activeCategoria.artefactos.length === 0 ? (
                                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-10 text-center">
                                    <Tag className="w-10 h-10 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                                    <p className="font-medium text-gray-600 dark:text-gray-400 mb-1">
                                        Sin artefactos en esta categoría
                                    </p>
                                    {isAdmin && (
                                        <button
                                            onClick={openCreate}
                                            className="mt-3 inline-flex items-center px-3 py-1.5 bg-brand hover:bg-brand-dark rounded-xl text-xs text-white font-medium transition-colors"
                                        >
                                            <Plus className="w-3.5 h-3.5 mr-1" />
                                            Agregar artefacto
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {activeCategoria.artefactos.map(
                                        (artefacto) => (
                                            <ArtefactoCard
                                                key={artefacto.id}
                                                artefacto={artefacto}
                                                isAdmin={isAdmin}
                                                onEdit={() =>
                                                    openEdit(artefacto)
                                                }
                                                onDelete={() =>
                                                    setDeletingArtefacto(
                                                        artefacto,
                                                    )
                                                }
                                            />
                                        ),
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </>
            )}

            {/* ── Modal: Crear artefacto ── */}
            {isAdmin && (
                <Modal show={showCreate} onClose={closeCreate} maxWidth="lg">
                    <form onSubmit={submitCreate} className="p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Plus className="w-5 h-5 text-brand" />
                                Nuevo Artefacto
                            </h2>
                            <button
                                type="button"
                                onClick={closeCreate}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <ArtefactoFields
                            form={createForm}
                            categorias={categorias}
                            etiquetas={etiquetas}
                            isEdit={false}
                        />

                        <div className="mt-6 flex justify-end gap-3">
                            <SecondaryButton
                                type="button"
                                onClick={closeCreate}
                                disabled={createForm.processing}
                            >
                                Cancelar
                            </SecondaryButton>
                            <PrimaryButton
                                disabled={createForm.processing}
                                className="bg-brand hover:bg-brand-dark shadow-md shadow-brand/20"
                            >
                                {createForm.processing
                                    ? "Guardando..."
                                    : "Crear Artefacto"}
                            </PrimaryButton>
                        </div>
                    </form>
                </Modal>
            )}

            {/* ── Modal: Editar artefacto ── */}
            {isAdmin && (
                <Modal
                    show={!!editingArtefacto}
                    onClose={closeEdit}
                    maxWidth="lg"
                >
                    <form onSubmit={submitEdit} className="p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Pencil className="w-5 h-5 text-brand" />
                                Editar Artefacto
                            </h2>
                            <button
                                type="button"
                                onClick={closeEdit}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <ArtefactoFields
                            form={editForm}
                            categorias={categorias}
                            etiquetas={etiquetas}
                            isEdit={true}
                        />

                        <div className="mt-6 flex justify-end gap-3">
                            <SecondaryButton
                                type="button"
                                onClick={closeEdit}
                                disabled={editForm.processing}
                            >
                                Cancelar
                            </SecondaryButton>
                            <PrimaryButton
                                disabled={editForm.processing}
                                className="bg-brand hover:bg-brand-dark shadow-md shadow-brand/20"
                            >
                                {editForm.processing
                                    ? "Guardando..."
                                    : "Guardar Cambios"}
                            </PrimaryButton>
                        </div>
                    </form>
                </Modal>
            )}

            {/* ── Modal: Confirmar eliminación ── */}
            {isAdmin && (
                <Modal
                    show={!!deletingArtefacto}
                    onClose={() => setDeletingArtefacto(null)}
                    maxWidth="sm"
                >
                    <div className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2.5 rounded-full bg-red-100 dark:bg-red-900/30">
                                <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                Eliminar Artefacto
                            </h2>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                            ¿Estás seguro de que deseas eliminar el artefacto{" "}
                            <span className="font-semibold text-gray-900 dark:text-white">
                                "{deletingArtefacto?.titulo}"
                            </span>
                            ?
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-6">
                            Esta acción también eliminará el archivo adjunto y
                            no se puede deshacer.
                        </p>
                        <div className="flex justify-end gap-3">
                            <SecondaryButton
                                onClick={() => setDeletingArtefacto(null)}
                            >
                                Cancelar
                            </SecondaryButton>
                            <button
                                onClick={confirmDelete}
                                className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 border border-transparent rounded-xl font-medium text-sm text-white shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                            >
                                <Trash2 className="w-4 h-4 mr-1.5" />
                                Sí, eliminar
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* ── Modal: Gestionar categorías y etiquetas ── */}
            {isAdmin && (
                <Modal
                    show={showManage}
                    onClose={() => setShowManage(false)}
                    maxWidth="lg"
                >
                    <ManagePanel
                        categorias={categorias}
                        etiquetas={etiquetas}
                        onClose={() => setShowManage(false)}
                    />
                </Modal>
            )}
        </DashboardLayout>
    );
}
