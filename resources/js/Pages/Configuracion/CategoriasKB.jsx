import React, { useState } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, useForm, router } from "@inertiajs/react";
import { Tag, Plus, Pencil, Trash2, BookOpen, Check } from "lucide-react";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import LucideIcon, { AVAILABLE_ICONS } from "@/Components/LucideIcon";
import { getPalette } from "@/Components/CategoriaSelector";

const ICON_NAMES = Object.keys(AVAILABLE_ICONS);

function IconPicker({ value, onChange }) {
    return (
        <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 max-h-48 overflow-y-auto">
            {ICON_NAMES.map((name) => (
                <button
                    key={name}
                    type="button"
                    title={name}
                    onClick={() => onChange(name)}
                    className={`flex items-center justify-center p-2 rounded-lg transition-all ${
                        value === name
                            ? "bg-brand text-white ring-2 ring-brand ring-offset-1"
                            : "bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
                    }`}
                >
                    <LucideIcon name={name} className="w-4 h-4" />
                </button>
            ))}
        </div>
    );
}

export default function CategoriasKB({ categorias }) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingCategoria, setEditingCategoria] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // Create form
    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            nombre: "",
            icono: "BookOpen",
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
        nombre: "",
        icono: "BookOpen",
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
        post(route("categorias-conocimiento.store"), {
            onSuccess: () => closeCreate(),
        });
    };

    const openEdit = (cat) => {
        setEditingCategoria(cat);
        setEditData({ nombre: cat.nombre, icono: cat.icono });
        clearEditErrors();
    };

    const closeEdit = () => {
        setEditingCategoria(null);
        resetEdit();
        clearEditErrors();
    };

    const submitEdit = (e) => {
        e.preventDefault();
        patch(route("categorias-conocimiento.update", editingCategoria.id), {
            onSuccess: () => closeEdit(),
        });
    };

    const handleDelete = () => {
        router.delete(route("categorias-conocimiento.destroy", deletingId), {
            onSuccess: () => setDeletingId(null),
        });
    };

    return (
        <DashboardLayout>
            <Head title="Categorías - Base de Conocimiento" />

            {/* Header */}
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Tag className="w-6 h-6 text-brand" />
                        Categorías de Conocimiento
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Administra las categorías y sus íconos para la Base de
                        Conocimiento.
                    </p>
                </div>
                <button
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-brand hover:bg-brand-dark text-white rounded-xl text-sm font-medium shadow-md shadow-brand/20 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Nueva Categoría
                </button>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                {categorias.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center text-gray-400 dark:text-gray-600">
                        <Tag className="w-12 h-12 mb-3 opacity-40" />
                        <p className="font-medium">No hay categorías aún.</p>
                        <button
                            onClick={openCreate}
                            className="mt-3 text-sm text-brand hover:underline"
                        >
                            Crear la primera categoría
                        </button>
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Ícono
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Nombre
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Artículos
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                            {categorias.map((cat) => {
                                const palette = getPalette(cat.id);
                                return (
                                    <tr
                                        key={cat.id}
                                        className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center justify-center w-9 h-9 rounded-xl ${palette.bg}`}
                                            >
                                                <LucideIcon
                                                    name={cat.icono}
                                                    className={`w-4.5 h-4.5 ${palette.color}`}
                                                />
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                            {cat.nombre}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            {cat.articulos_count ?? 0}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() =>
                                                        openEdit(cat)
                                                    }
                                                    className="p-1.5 rounded-lg text-gray-400 hover:text-brand hover:bg-brand/10 transition-colors"
                                                    title="Editar"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setDeletingId(cat.id)
                                                    }
                                                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* ── Modal Crear ─────────────────────────────────── */}
            <Modal show={isCreateOpen} onClose={closeCreate} maxWidth="md">
                <form onSubmit={submitCreate} className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                        <Plus className="w-5 h-5 text-brand" />
                        Nueva Categoría
                    </h2>

                    <div className="space-y-5">
                        <div>
                            <InputLabel
                                htmlFor="cat_nombre"
                                value="Nombre"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <TextInput
                                id="cat_nombre"
                                value={data.nombre}
                                onChange={(e) =>
                                    setData("nombre", e.target.value)
                                }
                                className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand"
                                placeholder="ej. Seguridad"
                                autoFocus
                            />
                            <InputError
                                message={errors.nombre}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <InputLabel
                                value="Ícono"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <div className="mt-1 flex items-center gap-3 mb-2">
                                <span className="inline-flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300">
                                    <LucideIcon
                                        name={data.icono}
                                        className="w-4 h-4 text-brand"
                                    />
                                    <span className="font-mono text-xs text-gray-400">
                                        {data.icono}
                                    </span>
                                </span>
                            </div>
                            <IconPicker
                                value={data.icono}
                                onChange={(name) => setData("icono", name)}
                            />
                            <InputError
                                message={errors.icono}
                                className="mt-1"
                            />
                        </div>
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
                            className="px-8 py-3 bg-brand hover:bg-brand-dark rounded-xl shadow-lg shadow-brand/20 dark:shadow-none"
                        >
                            {processing ? "Guardando..." : "Crear Categoría"}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* ── Modal Editar ─────────────────────────────────── */}
            <Modal show={!!editingCategoria} onClose={closeEdit} maxWidth="md">
                <form onSubmit={submitEdit} className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                        <Pencil className="w-5 h-5 text-brand" />
                        Editar Categoría
                    </h2>

                    <div className="space-y-5">
                        <div>
                            <InputLabel
                                htmlFor="edit_cat_nombre"
                                value="Nombre"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <TextInput
                                id="edit_cat_nombre"
                                value={editData.nombre}
                                onChange={(e) =>
                                    setEditData("nombre", e.target.value)
                                }
                                className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand"
                            />
                            <InputError
                                message={editErrors.nombre}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <InputLabel
                                value="Ícono"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <div className="mt-1 flex items-center gap-3 mb-2">
                                <span className="inline-flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300">
                                    <LucideIcon
                                        name={editData.icono}
                                        className="w-4 h-4 text-brand"
                                    />
                                    <span className="font-mono text-xs text-gray-400">
                                        {editData.icono}
                                    </span>
                                </span>
                            </div>
                            <IconPicker
                                value={editData.icono}
                                onChange={(name) => setEditData("icono", name)}
                            />
                            <InputError
                                message={editErrors.icono}
                                className="mt-1"
                            />
                        </div>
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
                            className="px-8 py-3 bg-brand hover:bg-brand-dark rounded-xl shadow-lg shadow-brand/20 dark:shadow-none"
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
                            ¿Eliminar categoría?
                        </h2>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                        Los artículos asignados a esta categoría quedarán sin
                        categoría. Esta acción no se puede deshacer.
                    </p>
                    <div className="flex justify-end gap-3">
                        <SecondaryButton
                            onClick={() => setDeletingId(null)}
                            className="rounded-xl px-5 py-2.5"
                        >
                            Cancelar
                        </SecondaryButton>
                        <button
                            onClick={handleDelete}
                            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition-colors"
                        >
                            Sí, eliminar
                        </button>
                    </div>
                </div>
            </Modal>
        </DashboardLayout>
    );
}
