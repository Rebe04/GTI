import React, { useState } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link, useForm, router } from "@inertiajs/react";
import {
    Key as KeyIcon,
    Plus,
    Edit,
    Trash2,
    Clock,
    Box,
    AlertCircle,
    CheckCircle2,
    Monitor,
} from "lucide-react";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import MaskedValue from "@/Components/MaskedValue";
import { checkExpiryStatus } from "@/utils/licencias";

export default function Index({ licencias }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLicencia, setEditingLicencia] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            nombre: "",
            tipo: "Volumen",
            numero_licencia: "",
            cupos_totales: 1,
            fecha_vencimiento: "",
            duracion_meses: "",
        });

    const openModal = (licencia = null) => {
        if (licencia) {
            setEditingLicencia(licencia);
            setData({
                nombre: licencia.nombre,
                tipo: licencia.tipo,
                numero_licencia: licencia.numero_licencia || "",
                cupos_totales: licencia.cupos_totales,
                fecha_vencimiento: licencia.fecha_vencimiento || "",
                duracion_meses: licencia.duracion_meses || "",
            });
        } else {
            setEditingLicencia(null);
            reset();
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingLicencia(null);
        reset();
        clearErrors();
    };

    const submitForm = (e) => {
        e.preventDefault();
        if (editingLicencia) {
            put(route("licencias.update", editingLicencia.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route("licencias.store"), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const deleteLicencia = (id) => {
        if (
            confirm(
                "¿Estás seguro de que deseas eliminar esta licencia? Esta acción no se puede deshacer.",
            )
        ) {
            router.delete(route("licencias.destroy", id));
        }
    };

    return (
        <DashboardLayout>
            <Head title="Inventario de Licencias" />

            {/* Header */}
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <KeyIcon className="w-6 h-6 text-brand" />
                        Inventario de Licencias
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Gestión centralizada de software, claves de producto y
                        vencimientos.
                    </p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="inline-flex items-center px-4 py-2 bg-brand hover:bg-brand-dark transition-colors border border-transparent rounded-xl font-medium text-sm text-white shadow-md shadow-brand/20 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Registrar Software
                </button>
            </div>

            {/* Content Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden relative">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-900/50 dark:text-gray-300">
                            <tr>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Software
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Tipo
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    N° de Licencia
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider text-center"
                                >
                                    Cupos
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Vencimiento
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider text-right"
                                >
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {licencias.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="px-6 py-10 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                            <Box className="w-12 h-12 mb-3 text-gray-300 dark:text-gray-600" />
                                            <p className="text-base font-medium">
                                                No hay licencias registradas
                                            </p>
                                            <p className="text-sm mt-1">
                                                Haz clic en Registrar Software
                                                para comenzar.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                licencias.map((licencia) => {
                                    const status = checkExpiryStatus(
                                        licencia.fecha_vencimiento,
                                    );

                                    return (
                                        <tr
                                            key={licencia.id}
                                            className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                        >
                                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                                                {licencia.nombre}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className="inline-block px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-600 w-max">
                                                        {licencia.tipo}
                                                    </span>
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                                        {licencia.duracion_meses
                                                            ? `${licencia.duracion_meses} Meses`
                                                            : "Vitalicia"}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <MaskedValue
                                                    value={
                                                        licencia.numero_licencia
                                                    }
                                                />
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex flex-col gap-1">
                                                    <span className="font-mono font-bold text-gray-900 dark:text-white">
                                                        {
                                                            licencia.cupos_disponibles
                                                        }
                                                    </span>
                                                    <span className="text-[10px] text-gray-500 dark:text-gray-400">
                                                        disponibles de{" "}
                                                        {licencia.cupos_totales}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {!licencia.fecha_vencimiento ? (
                                                    <span className="text-gray-400 dark:text-gray-500 italic text-xs">
                                                        Vitalicia / Sin
                                                        Vencimiento
                                                    </span>
                                                ) : (
                                                    <div className="flex flex-col gap-1">
                                                        <span className="font-mono text-gray-700 dark:text-gray-300">
                                                            {new Date(
                                                                licencia.fecha_vencimiento +
                                                                    "T00:00:00",
                                                            ).toLocaleDateString(
                                                                "es-ES",
                                                            )}
                                                        </span>
                                                        {status ===
                                                            "expired" && (
                                                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded-full w-max">
                                                                <AlertCircle className="w-3 h-3" />{" "}
                                                                VENCIDA
                                                            </span>
                                                        )}
                                                        {status ===
                                                            "warning" && (
                                                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 rounded-full w-max">
                                                                <Clock className="w-3 h-3" />{" "}
                                                                POR VENCER
                                                            </span>
                                                        )}
                                                        {status === "valid" && (
                                                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full w-max">
                                                                <CheckCircle2 className="w-3 h-3" />{" "}
                                                                ACTIVA
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        href={route(
                                                            "licencias.show",
                                                            licencia.id,
                                                        )}
                                                        title="Ver equipos asignados"
                                                        className="p-2 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                                                    >
                                                        <Monitor className="w-4 h-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() =>
                                                            openModal(licencia)
                                                        }
                                                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                                        title="Editar Licencia"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            deleteLicencia(
                                                                licencia.id,
                                                            )
                                                        }
                                                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                        title="Eliminar Licencia"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Crear/Editar */}
            <Modal show={isModalOpen} onClose={closeModal} maxWidth="md">
                <form onSubmit={submitForm} className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                        <KeyIcon className="w-5 h-5 text-brand" />
                        {editingLicencia ? "Editar Licencia" : "Nueva Licencia"}
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <InputLabel
                                htmlFor="nombre"
                                value="Nombre del Software"
                                className="dark:text-gray-300"
                            />
                            <TextInput
                                id="nombre"
                                type="text"
                                name="nombre"
                                value={data.nombre}
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm"
                                onChange={(e) =>
                                    setData("nombre", e.target.value)
                                }
                                required
                            />
                            <InputError
                                message={errors.nombre}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="tipo"
                                value="Tipo de Licencia"
                                className="dark:text-gray-300"
                            />
                            <select
                                id="tipo"
                                name="tipo"
                                value={data.tipo}
                                onChange={(e) =>
                                    setData("tipo", e.target.value)
                                }
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm py-2 px-3"
                                required
                            >
                                <option value="Volumen">
                                    Volumen (Múltiples Equipos)
                                </option>
                                <option value="Suscripción">
                                    Suscripción (Anual/Mensual)
                                </option>
                                <option value="OEM">
                                    OEM (Atada al hardware)
                                </option>
                                <option value="Individual">Individual</option>
                            </select>
                            <InputError
                                message={errors.tipo}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="numero_licencia"
                                value="Número de Licencia / Clave"
                                className="dark:text-gray-300"
                            />
                            <TextInput
                                id="numero_licencia"
                                type="text"
                                name="numero_licencia"
                                value={data.numero_licencia}
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm font-mono"
                                onChange={(e) =>
                                    setData("numero_licencia", e.target.value)
                                }
                                required
                            />
                            <InputError
                                message={errors.numero_licencia}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="cupos_totales"
                                value="Cantidad de Cupos Totales"
                                className="dark:text-gray-300"
                            />
                            <TextInput
                                id="cupos_totales"
                                type="number"
                                name="cupos_totales"
                                value={data.cupos_totales}
                                min="1"
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm font-mono"
                                onChange={(e) =>
                                    setData("cupos_totales", e.target.value)
                                }
                                required
                            />
                            <InputError
                                message={errors.cupos_totales}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="duracion_meses"
                                value="Duración (Meses)"
                                className="dark:text-gray-300"
                            />
                            <TextInput
                                id="duracion_meses"
                                type="number"
                                name="duracion_meses"
                                value={data.duracion_meses}
                                min="1"
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm font-mono"
                                onChange={(e) =>
                                    setData("duracion_meses", e.target.value)
                                }
                            />
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Déjalo en blanco si la licencia es vitalicia /
                                perpetua.
                            </p>
                            <InputError
                                message={errors.duracion_meses}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="fecha_vencimiento"
                                value="Fecha de Vencimiento (Opcional)"
                                className="dark:text-gray-300"
                            />
                            <TextInput
                                id="fecha_vencimiento"
                                type="date"
                                name="fecha_vencimiento"
                                value={data.fecha_vencimiento}
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm"
                                onChange={(e) =>
                                    setData("fecha_vencimiento", e.target.value)
                                }
                            />
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Déjalo en blanco si la licencia es vitalicia.
                            </p>
                            <InputError
                                message={errors.fecha_vencimiento}
                                className="mt-2"
                            />
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end space-x-3">
                        <SecondaryButton
                            onClick={closeModal}
                            className="outline-none"
                            disabled={processing}
                        >
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton
                            className="bg-brand hover:bg-brand-dark transition-colors shadow-md outline-none"
                            disabled={processing}
                        >
                            {processing
                                ? "Guardando..."
                                : editingLicencia
                                  ? "Actualizar"
                                  : "Registrar Software"}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </DashboardLayout>
    );
}
