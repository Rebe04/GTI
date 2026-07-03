import React, { useState, useMemo } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link, useForm, router } from "@inertiajs/react";
import {
    BookOpen,
    Search,
    Plus,
    Globe,
    Eye,
    User,
    Calendar,
    Pencil,
    Trash2,
    X,
    EyeOff,
    ChevronRight,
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

function CategoriaBadge({ categoria, small = false }) {
    const palette = categoria
        ? getPalette(categoria.id)
        : { color: "text-gray-500", bg: "bg-gray-100 dark:bg-gray-700" };
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full font-medium ${palette.bg} ${palette.color} ${small ? "text-xs px-2 py-0.5" : "text-xs px-2.5 py-1"}`}
        >
            <LucideIcon
                name={categoria?.icono || "BookOpen"}
                className={small ? "w-3 h-3" : "w-3.5 h-3.5"}
            />
            {categoria?.nombre || "Sin categoría"}
        </span>
    );
}

export default function Index({
    articulos: initialArticulos,
    categorias,
    isPriv,
}) {
    const [busqueda, setBusqueda] = useState("");
    const [categoriaActiva, setCategoriaActiva] = useState("");
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingArticulo, setEditingArticulo] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // Create form
    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            titulo: "",
            contenido: "",
            categoria_id: categorias[0]?.id ?? null,
            es_publico: true,
        });

    // Edit form
    const {
        data: editData,
        setData: setEditData,
        patch,
        processing: editProcessing,
        errors: editErrors,
        reset: resetEdit,
        clearErrors: clearEditErrors,
    } = useForm({
        titulo: "",
        contenido: "",
        categoria_id: null,
        es_publico: true,
    });

    const openCreate = () => {
        reset();
        clearErrors();
        setIsCreateOpen(true);
    };

    const closeCreate = () => {
        setIsCreateOpen(false);
        reset();
        clearErrors();
    };

    const submitCreate = (e) => {
        e.preventDefault();
        post(route("conocimiento.store"));
    };

    const openEdit = (articulo) => {
        setEditingArticulo(articulo);
        setEditData({
            titulo: articulo.titulo,
            contenido: articulo.contenido || "",
            categoria_id: articulo.categoria?.id ?? null,
            es_publico: articulo.es_publico,
        });
        clearEditErrors();
    };

    const closeEdit = () => {
        setEditingArticulo(null);
        resetEdit();
        clearEditErrors();
    };

    const submitEdit = (e) => {
        e.preventDefault();
        patch(route("conocimiento.update", editingArticulo.id), {
            onSuccess: () => closeEdit(),
        });
    };

    const handleDelete = (id) => {
        router.delete(route("conocimiento.destroy", id), {
            onSuccess: () => setDeletingId(null),
        });
    };

    const articulosFiltrados = useMemo(() => {
        return initialArticulos.filter((a) => {
            const coincideCategoria =
                !categoriaActiva || a.categoria?.id === categoriaActiva;
            const coincideBusqueda =
                !busqueda ||
                a.titulo.toLowerCase().includes(busqueda.toLowerCase());
            return coincideCategoria && coincideBusqueda;
        });
    }, [initialArticulos, categoriaActiva, busqueda]);

    const contarPorCategoria = (catId) =>
        initialArticulos.filter((a) => a.categoria?.id === catId).length;

    return (
        <DashboardLayout>
            <Head title="Base de Conocimiento" />

            {/* Hero */}
            <div className="relative rounded-2xl overflow-hidden mb-8 bg-gradient-to-br from-brand to-brand-dark p-8 text-white">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-4 right-8 w-32 h-32 rounded-full bg-white/20 blur-2xl" />
                    <div className="absolute bottom-0 left-16 w-24 h-24 rounded-full bg-white/10 blur-xl" />
                </div>
                <div className="relative z-10 max-w-2xl mx-auto text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur mb-4">
                        <BookOpen className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-bold mb-2">
                        Base de Conocimiento
                    </h1>
                    <p className="text-white/80 mb-6">
                        Encuentra guías, soluciones y tutoriales antes de abrir
                        un ticket.
                    </p>

                    {/* Search bar */}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Busca guías, tutoriales, soluciones..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 border-0 shadow-xl focus:ring-2 focus:ring-brand focus:outline-none text-base"
                        />
                        {busqueda && (
                            <button
                                onClick={() => setBusqueda("")}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Header row */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                        {categoriaActiva
                            ? `Categoría: ${categorias.find((c) => c.id === categoriaActiva)?.nombre ?? ""}`
                            : "Todos los artículos"}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {articulosFiltrados.length} artículo
                        {articulosFiltrados.length !== 1 ? "s" : ""}
                        {busqueda && ` para "${busqueda}"`}
                    </p>
                </div>
                {isPriv && (
                    <button
                        onClick={openCreate}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-brand hover:bg-brand-dark text-white rounded-xl text-sm font-medium shadow-md shadow-brand/20 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Nuevo Artículo
                    </button>
                )}
            </div>

            {/* Category cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
                {/* All categories card */}
                <button
                    onClick={() => setCategoriaActiva("")}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                        !categoriaActiva
                            ? "border-brand bg-brand/5 dark:bg-brand/10"
                            : "border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-200 dark:hover:border-gray-600"
                    }`}
                >
                    <div
                        className={`p-2.5 rounded-xl ${!categoriaActiva ? "bg-brand/10" : "bg-gray-100 dark:bg-gray-700"}`}
                    >
                        <Globe
                            className={`w-5 h-5 ${!categoriaActiva ? "text-brand" : "text-gray-500 dark:text-gray-400"}`}
                        />
                    </div>
                    <span
                        className={`text-xs font-semibold ${!categoriaActiva ? "text-brand" : "text-gray-700 dark:text-gray-300"}`}
                    >
                        Todos
                    </span>
                    <span className="text-[10px] text-gray-400 dark:text-gray-500">
                        {initialArticulos.length}
                    </span>
                </button>

                {categorias.map((cat) => {
                    const palette = getPalette(cat.id);
                    const isActive = categoriaActiva === cat.id;
                    return (
                        <button
                            key={cat.id}
                            onClick={() =>
                                setCategoriaActiva(isActive ? "" : cat.id)
                            }
                            className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                                isActive
                                    ? `border-brand ${palette.bg}`
                                    : "border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-200 dark:hover:border-gray-600"
                            }`}
                        >
                            <div
                                className={`p-2.5 rounded-xl ${isActive ? palette.bg : "bg-gray-100 dark:bg-gray-700"}`}
                            >
                                <LucideIcon
                                    name={cat.icono}
                                    className={`w-5 h-5 ${isActive ? palette.color : "text-gray-500 dark:text-gray-400"}`}
                                />
                            </div>
                            <span
                                className={`text-xs font-semibold ${isActive ? palette.color : "text-gray-700 dark:text-gray-300"}`}
                            >
                                {cat.nombre}
                            </span>
                            <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                {contarPorCategoria(cat.id)}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Articles grid */}
            {articulosFiltrados.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 dark:text-gray-600">
                    <BookOpen className="w-16 h-16 mb-4 opacity-40" />
                    <p className="text-lg font-medium text-gray-500 dark:text-gray-400">
                        {busqueda
                            ? `Sin resultados para "${busqueda}"`
                            : "No hay artículos en esta categoría"}
                    </p>
                    {isPriv && (
                        <button
                            onClick={openCreate}
                            className="mt-4 text-sm text-brand hover:underline"
                        >
                            Crear el primer artículo
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {articulosFiltrados.map((art) => (
                        <div
                            key={art.id}
                            className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 hover:border-brand/30 dark:hover:border-brand/30 hover:shadow-md transition-all overflow-hidden"
                        >
                            <Link
                                href={route("conocimiento.show", art.id)}
                                className="block p-5"
                            >
                                <div className="flex items-start justify-between gap-3 mb-3">
                                    <CategoriaBadge
                                        categoria={art.categoria}
                                        small
                                    />
                                    {isPriv && !art.es_publico && (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 rounded-full px-2 py-0.5">
                                            <EyeOff className="w-3 h-3" />
                                            Borrador
                                        </span>
                                    )}
                                </div>

                                <h3 className="font-bold text-gray-900 dark:text-white text-base mb-3 group-hover:text-brand transition-colors line-clamp-2 flex items-center gap-1">
                                    {art.titulo}
                                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                                </h3>

                                <div className="flex items-center gap-4 text-xs text-gray-400 dark:text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <User className="w-3 h-3" />
                                        {art.autor ?? "Sistema"}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Eye className="w-3 h-3" />
                                        {art.vistas}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {art.created_at}
                                    </span>
                                </div>
                            </Link>

                            {/* Admin/Tecnico actions */}
                            {isPriv && (
                                <div className="flex border-t border-gray-50 dark:border-gray-700/50">
                                    <button
                                        onClick={() => openEdit(art)}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors font-medium"
                                    >
                                        <Pencil className="w-3.5 h-3.5" />
                                        Editar
                                    </button>
                                    <div className="w-px bg-gray-50 dark:bg-gray-700/50" />
                                    <button
                                        onClick={() => setDeletingId(art.id)}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        Eliminar
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* ── Modal Crear ─────────────────────────────────── */}
            <Modal show={isCreateOpen} onClose={closeCreate} maxWidth="lg">
                <form onSubmit={submitCreate} className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                        <BookOpen className="w-5 h-5 text-brand" />
                        Nuevo Artículo
                    </h2>

                    <div className="space-y-5">
                        <div>
                            <InputLabel
                                htmlFor="titulo"
                                value="Título"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <TextInput
                                id="titulo"
                                value={data.titulo}
                                onChange={(e) =>
                                    setData("titulo", e.target.value)
                                }
                                className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand"
                                autoFocus
                            />
                            <InputError
                                message={errors.titulo}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="categoria"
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
                                htmlFor="contenido"
                                value="Contenido"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <div className="mt-1">
                                <RichTextEditor
                                    key={
                                        isCreateOpen
                                            ? "create-open"
                                            : "create-closed"
                                    }
                                    value={data.contenido}
                                    onChange={(html) =>
                                        setData("contenido", html)
                                    }
                                    placeholder="Escribe el contenido del artículo..."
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
                            onClick={closeCreate}
                            disabled={processing}
                            className="rounded-xl px-5 py-2.5"
                        >
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={processing}
                            className="px-8 py-3 bg-brand hover:bg-brand-dark rounded-xl transition-all shadow-lg shadow-brand/20 dark:shadow-none"
                        >
                            {processing ? "Guardando..." : "Crear Artículo"}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* ── Modal Editar ─────────────────────────────────── */}
            <Modal show={!!editingArticulo} onClose={closeEdit} maxWidth="lg">
                <form onSubmit={submitEdit} className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                        <Pencil className="w-5 h-5 text-brand" />
                        Editar Artículo
                    </h2>

                    <div className="space-y-5">
                        <div>
                            <InputLabel
                                htmlFor="edit_titulo"
                                value="Título"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <TextInput
                                id="edit_titulo"
                                value={editData.titulo}
                                onChange={(e) =>
                                    setEditData("titulo", e.target.value)
                                }
                                className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand"
                            />
                            <InputError
                                message={editErrors.titulo}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="edit_categoria"
                                value="Categoría"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <div className="mt-1">
                                <CategoriaSelector
                                    categorias={categorias}
                                    value={editData.categoria_id}
                                    onChange={(id) =>
                                        setEditData("categoria_id", id)
                                    }
                                />
                            </div>
                            <InputError
                                message={editErrors.categoria_id}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="edit_contenido"
                                value="Contenido"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <div className="mt-1">
                                <RichTextEditor
                                    key={editingArticulo?.id}
                                    value={editData.contenido}
                                    onChange={(html) =>
                                        setEditData("contenido", html)
                                    }
                                    placeholder="Escribe el contenido del artículo..."
                                />
                            </div>
                            <InputError
                                message={editErrors.contenido}
                                className="mt-1"
                            />
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={editData.es_publico}
                                onChange={(e) =>
                                    setEditData("es_publico", e.target.checked)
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
                            onClick={closeEdit}
                            disabled={editProcessing}
                            className="rounded-xl px-5 py-2.5"
                        >
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={editProcessing}
                            className="px-8 py-3 bg-brand hover:bg-brand-dark rounded-xl transition-all shadow-lg shadow-brand/20 dark:shadow-none"
                        >
                            {editProcessing
                                ? "Guardando..."
                                : "Guardar Cambios"}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* ── Modal Confirmar Eliminar ─────────────────────── */}
            <Modal
                show={!!deletingId}
                onClose={() => setDeletingId(null)}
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
                        Esta acción no puede deshacerse. El artículo será
                        eliminado permanentemente.
                    </p>
                    <div className="flex justify-end gap-3">
                        <SecondaryButton
                            onClick={() => setDeletingId(null)}
                            className="rounded-xl px-5 py-2.5"
                        >
                            Cancelar
                        </SecondaryButton>
                        <button
                            onClick={() => handleDelete(deletingId)}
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
