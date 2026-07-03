import React, { useRef, useState } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link, useForm, router } from "@inertiajs/react";
import {
    BookOpen,
    ArrowLeft,
    Eye,
    User,
    Calendar,
    Pencil,
    Trash2,
    Paperclip,
    Upload,
    Download,
    FileText,
    Image,
    X,
    EyeOff,
} from "lucide-react";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import RichTextEditor from "@/Components/RichTextEditor";
import LucideIcon from "@/Components/LucideIcon";
import CategoriaSelector, { getPalette } from "@/Components/CategoriaSelector";

function getMimeIcon(mime) {
    if (mime?.startsWith("image/")) return Image;
    return FileText;
}

export default function Show({ articulo, adjuntos, categorias, isPriv }) {
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const fileInputRef = useRef();

    // Edit form
    const { data, setData, patch, processing, errors, reset, clearErrors } =
        useForm({
            titulo: articulo.titulo,
            contenido: articulo.contenido,
            categoria_id: articulo.categoria?.id ?? null,
            es_publico: articulo.es_publico,
        });

    const submitEdit = (e) => {
        e.preventDefault();
        patch(route("conocimiento.update", articulo.id), {
            onSuccess: () => setIsEditOpen(false),
        });
    };

    // Upload adjunto
    const { post: postAdjunto, processing: uploadProcessing } = useForm();

    const handleUpload = (e) => {
        e.preventDefault();
        if (!uploadFile) return;
        const form = new FormData();
        form.append("archivo", uploadFile);
        router.post(route("conocimiento.adjuntos.store", articulo.id), form, {
            forceFormData: true,
            onSuccess: () => {
                setIsUploadOpen(false);
                setUploadFile(null);
            },
        });
    };

    const handleDeleteAdjunto = (mediaId) => {
        router.delete(
            route("conocimiento.adjuntos.destroy", [articulo.id, mediaId]),
        );
    };

    const handleDeleteArticulo = () => {
        router.delete(route("conocimiento.destroy", articulo.id));
    };

    const catPalette = articulo.categoria
        ? getPalette(articulo.categoria.id)
        : { color: "text-gray-500", bg: "bg-gray-100 dark:bg-gray-700" };

    return (
        <DashboardLayout>
            <Head title={articulo.titulo} />

            {/* Back + Actions bar */}
            <div className="flex items-center justify-between mb-6">
                <Link
                    href={route("conocimiento.index")}
                    className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-brand dark:hover:text-brand transition-colors font-medium"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Base de Conocimiento
                </Link>

                {isPriv && (
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setIsEditOpen(true)}
                            className="inline-flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-brand/50 transition-colors font-medium"
                        >
                            <Pencil className="w-3.5 h-3.5" />
                            Editar
                        </button>
                        <button
                            onClick={() => setIsDeleteOpen(true)}
                            className="inline-flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 bg-white dark:bg-gray-800 border border-red-100 dark:border-red-900/40 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            Eliminar
                        </button>
                    </div>
                )}
            </div>

            {/* Article header card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 mb-6">
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                    <span
                        className={`inline-flex items-center gap-1.5 text-sm font-semibold rounded-full px-3 py-1 ${catPalette.bg} ${catPalette.color}`}
                    >
                        <LucideIcon
                            name={articulo.categoria?.icono || "BookOpen"}
                            className="w-4 h-4"
                        />
                        {articulo.categoria?.nombre ?? "Sin categoría"}
                    </span>
                    {isPriv && !articulo.es_publico && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 rounded-full px-2.5 py-1">
                            <EyeOff className="w-3 h-3" />
                            Borrador
                        </span>
                    )}
                </div>

                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 leading-snug">
                    {articulo.titulo}
                </h1>

                <div className="flex flex-wrap items-center gap-5 text-sm text-gray-400 dark:text-gray-500">
                    <span className="flex items-center gap-1.5">
                        <User className="w-4 h-4" />
                        {articulo.autor ?? "Sistema"}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        {articulo.created_at}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Eye className="w-4 h-4" />
                        {articulo.vistas} vista
                        {articulo.vistas !== 1 ? "s" : ""}
                    </span>
                </div>
            </div>

            {/* Article content */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 mb-6">
                <div
                    className="prose prose-sm sm:prose dark:prose-invert max-w-none
                        prose-headings:font-bold prose-headings:text-gray-900 dark:prose-headings:text-white
                        prose-p:text-gray-600 dark:prose-p:text-gray-300
                        prose-a:text-brand prose-a:no-underline hover:prose-a:underline
                        prose-strong:text-gray-900 dark:prose-strong:text-white
                        prose-code:bg-gray-100 dark:prose-code:bg-gray-700 prose-code:rounded prose-code:px-1.5 prose-code:py-0.5
                        prose-pre:bg-gray-900 dark:prose-pre:bg-gray-950 prose-pre:rounded-xl
                        prose-ul:list-disc prose-ol:list-decimal
                        prose-li:text-gray-600 dark:prose-li:text-gray-300"
                    dangerouslySetInnerHTML={{ __html: articulo.contenido }}
                />
            </div>

            {/* Adjuntos — always visible for isPriv */}
            {(adjuntos.length > 0 || isPriv) && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Paperclip className="w-5 h-5 text-brand" />
                            Archivos adjuntos
                            {adjuntos.length > 0 && (
                                <span className="ml-1 text-xs font-normal text-gray-400">
                                    ({adjuntos.length})
                                </span>
                            )}
                        </h3>
                        {isPriv && (
                            <button
                                onClick={() => setIsUploadOpen(true)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-brand bg-brand/10 hover:bg-brand/20 rounded-xl font-medium transition-colors"
                            >
                                <Upload className="w-3.5 h-3.5" />
                                Subir archivo
                            </button>
                        )}
                    </div>

                    {adjuntos.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-6 text-center">
                            <Paperclip className="w-8 h-8 mb-2 text-gray-300 dark:text-gray-600" />
                            <p className="text-sm text-gray-400 dark:text-gray-500">
                                {isPriv
                                    ? 'Sin archivos. Usa el botón "Subir archivo" para adjuntar PDFs o imágenes.'
                                    : "Sin archivos adjuntos."}
                            </p>
                        </div>
                    ) : (
                        <ul className="space-y-2">
                            {adjuntos.map((adj) => {
                                const FileIcon = getMimeIcon(adj.mime);
                                return (
                                    <li
                                        key={adj.id}
                                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="p-2 rounded-lg bg-brand/10">
                                                <FileIcon className="w-4 h-4 text-brand" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                                    {adj.nombre}
                                                </p>
                                                <p className="text-xs text-gray-400">
                                                    {adj.tamano}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            <a
                                                href={adj.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                download
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand bg-brand/10 hover:bg-brand/20 rounded-lg transition-colors"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                Descargar
                                            </a>
                                            {isPriv && (
                                                <button
                                                    onClick={() =>
                                                        handleDeleteAdjunto(
                                                            adj.id,
                                                        )
                                                    }
                                                    className="p-1.5 text-gray-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                    title="Eliminar adjunto"
                                                >
                                                    <X className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            )}

            {/* ── Modal Editar ──────────────────────────────────── */}
            <Modal
                show={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                maxWidth="lg"
            >
                <form onSubmit={submitEdit} className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                        <Pencil className="w-5 h-5 text-brand" />
                        Editar Artículo
                    </h2>

                    <div className="space-y-5">
                        <div>
                            <InputLabel
                                htmlFor="s_titulo"
                                value="Título"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <TextInput
                                id="s_titulo"
                                value={data.titulo}
                                onChange={(e) =>
                                    setData("titulo", e.target.value)
                                }
                                className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand"
                            />
                            <InputError
                                message={errors.titulo}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="s_categoria"
                                value="Categoría"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <div className="mt-1">
                                <CategoriaSelector
                                    categorias={categorias}
                                    value={data.categoria_id}
                                    onChange={(id) =>
                                        setData("categoria_id", id)
                                    }
                                />
                            </div>
                            <InputError
                                message={errors.categoria_id}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="s_contenido"
                                value="Contenido"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <div className="mt-1">
                                <RichTextEditor
                                    key={
                                        isEditOpen ? "edit-open" : "edit-closed"
                                    }
                                    value={data.contenido}
                                    onChange={(html) =>
                                        setData("contenido", html)
                                    }
                                    minHeight="min-h-[300px]"
                                />
                            </div>
                            <InputError
                                message={errors.contenido}
                                className="mt-1"
                            />
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={data.es_publico}
                                onChange={(e) =>
                                    setData("es_publico", e.target.checked)
                                }
                                className="rounded border-gray-300 text-brand focus:ring-brand"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                                Publicar (visible para todos)
                            </span>
                        </label>
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <SecondaryButton
                            onClick={() => setIsEditOpen(false)}
                            disabled={processing}
                            className="rounded-xl px-5 py-2.5"
                        >
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={processing}
                            className="px-8 py-3 bg-brand hover:bg-brand-dark rounded-xl transition-all shadow-lg shadow-brand/20 dark:shadow-none"
                        >
                            {processing ? "Guardando..." : "Guardar Cambios"}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* ── Modal Subir Adjunto ───────────────────────────── */}
            <Modal
                show={isUploadOpen}
                onClose={() => setIsUploadOpen(false)}
                maxWidth="sm"
            >
                <form onSubmit={handleUpload} className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                        <Upload className="w-5 h-5 text-brand" />
                        Subir Adjunto
                    </h2>
                    <div
                        className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-8 text-center cursor-pointer hover:border-brand/50 transition-colors"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Upload className="w-10 h-10 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {uploadFile
                                ? uploadFile.name
                                : "Haz clic para seleccionar un archivo"}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                            PDF, JPG, PNG, GIF, WEBP — máx. 10 MB
                        </p>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
                            className="hidden"
                            onChange={(e) =>
                                setUploadFile(e.target.files[0] || null)
                            }
                        />
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton
                            onClick={() => setIsUploadOpen(false)}
                            className="rounded-xl px-5 py-2.5"
                        >
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={!uploadFile}
                            className="px-8 py-3 bg-brand hover:bg-brand-dark rounded-xl transition-all shadow-lg shadow-brand/20 dark:shadow-none"
                        >
                            Subir
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* ── Modal Confirmar Eliminar ──────────────────────── */}
            <Modal
                show={isDeleteOpen}
                onClose={() => setIsDeleteOpen(false)}
                maxWidth="sm"
            >
                <div className="p-8">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/30">
                            <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                        </div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            ¿Eliminar artículo?
                        </h2>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                        Esta acción no puede deshacerse. El artículo y sus
                        adjuntos serán eliminados permanentemente.
                    </p>
                    <div className="flex justify-end gap-3">
                        <SecondaryButton
                            onClick={() => setIsDeleteOpen(false)}
                            className="rounded-xl px-5 py-2.5"
                        >
                            Cancelar
                        </SecondaryButton>
                        <button
                            onClick={handleDeleteArticulo}
                            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-md"
                        >
                            Sí, eliminar
                        </button>
                    </div>
                </div>
            </Modal>
        </DashboardLayout>
    );
}
