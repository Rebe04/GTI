import React, { useState } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import {
    MonitorSmartphone,
    Edit,
    ArrowLeft,
    Network,
    ShieldCheck,
    MapPin,
    Cpu,
    Clock,
    Plus,
    PenLine,
    HardDrive,
    LayoutTemplate,
    Key as KeyIcon,
    Lightbulb,
    Image as ImageIcon,
    ExternalLink,
    X,
    User as UserIcon,
} from "lucide-react";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import Checkbox from "@/Components/Checkbox";

export default function Show({ equipo, licencias }) {
    const specsItems = equipo.especificaciones
        ? Object.entries(equipo.especificaciones)
        : [];
    const [isIntervencionModalOpen, setIsIntervencionModalOpen] =
        useState(false);
    const [editingIntervencion, setEditingIntervencion] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            descripcion: "",
            tipo_hardware: false,
            tipo_software: false,
            tipo_licencia: false,
            oportunidad_mejora: false,
            detalles_mejora: "",
            licencia_id: "",
        });

    const openModal = (intervencion = null) => {
        if (intervencion) {
            setEditingIntervencion(intervencion);
            setData({
                descripcion: intervencion.descripcion || "",
                tipo_hardware:
                    intervencion.tipo_intervencion?.tipo_hardware || false,
                tipo_software:
                    intervencion.tipo_intervencion?.tipo_software || false,
                tipo_licencia:
                    intervencion.tipo_intervencion?.tipo_licencia || false,
                oportunidad_mejora:
                    intervencion.tipo_intervencion?.oportunidad_mejora || false,
                detalles_mejora:
                    intervencion.tipo_intervencion?.detalles_mejora || "",
                licencia_id: intervencion.tipo_intervencion?.licencia_id || "",
            });
        } else {
            setEditingIntervencion(null);
            reset();
        }
        setIsIntervencionModalOpen(true);
    };

    const closeModal = () => {
        setIsIntervencionModalOpen(false);
        setEditingIntervencion(null);
        reset();
        clearErrors();
    };

    const submitIntervencion = (e) => {
        e.preventDefault();
        if (editingIntervencion) {
            put(route("intervenciones.update", editingIntervencion.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route("equipos.intervenciones.store", equipo.id), {
                onSuccess: () => closeModal(),
            });
        }
    };

    return (
        <DashboardLayout>
            <Head title={`Detalle: ${equipo.tipo}`} />

            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <MonitorSmartphone className="w-6 h-6 text-brand" />
                        Perfil del Equipo
                    </h2>
                    <div className="mt-1 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                        <span>Gestión de Inventario</span>
                        <span>•</span>
                        <span>
                            AGTI-{equipo.id.toString().padStart(4, "0")}
                        </span>
                    </div>
                </div>
                <div className="flex gap-3 flex-wrap">
                    <Link
                        href={route("equipos.index")}
                        className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl font-medium text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Volver
                    </Link>
                    <Link
                        href={route("equipos.edit", equipo.id)}
                        className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:text-blue-600 hover:border-blue-300 transition-colors rounded-xl font-medium text-sm text-gray-700 dark:text-gray-300 dark:hover:text-blue-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                    >
                        <Edit className="w-4 h-4 mr-2" />
                        Editar Equipo
                    </Link>
                    <button
                        onClick={() => openModal()}
                        className="inline-flex items-center px-4 py-2 bg-brand hover:bg-brand-dark transition-colors border border-transparent rounded-xl font-medium text-sm text-white shadow-md shadow-brand/20 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Registrar Intervención
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Resumen Card */}
                <div className="md:col-span-1 bg-white dark:bg-gray-800 shadow-sm rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden relative self-start">
                    <div className="h-24 bg-gradient-to-r from-brand to-emerald-400"></div>
                    <div className="relative px-6 pb-6 pt-0">
                        <div className="absolute -top-10 left-6 bg-white dark:bg-gray-800 p-2 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                            <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700/50 rounded-xl flex items-center justify-center">
                                <MonitorSmartphone className="w-8 h-8 text-brand" />
                            </div>
                        </div>

                        <div className="pt-16">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                {equipo.marca} {equipo.modelo}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-1">
                                {equipo.tipo}
                            </p>

                            <div className="mt-6 flex items-center gap-2">
                                <span
                                    className={`px-3 py-1 flex items-center gap-2 rounded-full text-xs font-medium border ${
                                        equipo.estado === "Activo"
                                            ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50"
                                            : equipo.estado === "En Reparación"
                                              ? "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800/50"
                                              : "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50"
                                    }`}
                                >
                                    <ShieldCheck className="w-4 h-4" />
                                    {equipo.estado}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Detalles y Timeline */}
                <div className="md:col-span-2 space-y-6">
                    {/* Información Técnica */}
                    <div className="bg-white dark:bg-gray-800 shadow-sm rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-4 mb-4">
                            Información de Red y Ubicación
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50">
                                <MapPin className="w-6 h-6 text-brand shrink-0" />
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                                        Área Operativa
                                    </p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                                        {equipo.area
                                            ? equipo.area.nombre
                                            : "No asignada"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50">
                                <UserIcon className="w-6 h-6 text-brand shrink-0" />
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                                        Responsable
                                    </p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                                        {equipo.responsable ? (
                                            equipo.responsable.name
                                        ) : (
                                            <span className="text-gray-400 italic font-normal">
                                                Área TIC
                                            </span>
                                        )}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50">
                                <Network className="w-6 h-6 text-brand shrink-0" />
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                                        Interfaces de Red
                                    </p>
                                    <div className="mt-1 space-y-1">
                                        <p className="text-sm text-gray-900 dark:text-gray-300 font-mono">
                                            <span className="text-gray-500 font-sans text-xs">
                                                IP:
                                            </span>{" "}
                                            {equipo.ip_address || "N/A"}
                                        </p>
                                        <p className="text-sm text-gray-900 dark:text-gray-300 font-mono">
                                            <span className="text-gray-500 font-sans text-xs">
                                                MAC:
                                            </span>{" "}
                                            {equipo.mac_address || "N/A"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-4 mb-4 mt-8">
                            Especificaciones Técnicas
                        </h3>

                        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4">
                            {specsItems.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                                    No hay especificaciones de hardware
                                    registradas.
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {specsItems.map(([key, value], idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700"
                                        >
                                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 font-medium text-sm">
                                                <Cpu className="w-4 h-4 text-brand/60" />
                                                {key}
                                            </div>
                                            <div className="text-gray-900 dark:text-white font-semibold text-sm">
                                                {value}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Historial de Intervenciones */}
                    <div className="bg-white dark:bg-gray-800 shadow-sm rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                        <div className="flex items-center gap-2 border-b border-gray-100 dark:border-gray-700 pb-4 mb-6">
                            <Clock className="w-5 h-5 text-gray-400" />
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                Historial de Intervenciones
                            </h3>
                        </div>

                        {!equipo.intervenciones ||
                        equipo.intervenciones.length === 0 ? (
                            <div className="text-center py-10 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                                <PenLine className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                                <p className="text-gray-500 dark:text-gray-400 text-sm">
                                    Aún no hay registros para este equipo.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 dark:before:via-gray-700 before:to-transparent">
                                {equipo.intervenciones.map((int, i) => (
                                    <div
                                        key={int.id}
                                        className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
                                    >
                                        <button
                                            onClick={() => openModal(int)}
                                            className="flex items-center justify-center w-10 h-10 rounded-full border border-white dark:border-gray-800 bg-gray-100 dark:bg-gray-700 hover:bg-brand hover:text-white hover:border-brand-light text-gray-500 dark:text-gray-400 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-all outline-none cursor-pointer"
                                            title="Editar Intervención"
                                        >
                                            <PenLine className="w-4 h-4" />
                                        </button>
                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm shadow-gray-100/50 dark:shadow-none hover:border-brand/40 dark:hover:border-brand/40 transition-colors">
                                            <div className="flex items-center justify-between space-x-2 mb-2">
                                                <div className="font-bold text-gray-900 dark:text-white text-sm">
                                                    {int.user
                                                        ? int.user.name
                                                        : "Sistema"}
                                                </div>
                                                <time className="font-mono text-xs font-medium text-brand dark:text-brand-light">
                                                    {new Date(
                                                        int.created_at,
                                                    ).toLocaleDateString(
                                                        "es-ES",
                                                        {
                                                            day: "2-digit",
                                                            month: "short",
                                                            year: "numeric",
                                                        },
                                                    )}
                                                </time>
                                            </div>

                                            <div className="flex flex-wrap gap-2 mb-2">
                                                {int.tipo_intervencion
                                                    ?.tipo_hardware && (
                                                    <span className="inline-flex items-center gap-1 bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                        Hardware
                                                    </span>
                                                )}
                                                {int.tipo_intervencion
                                                    ?.tipo_software && (
                                                    <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                        Software
                                                    </span>
                                                )}
                                                {int.tipo_intervencion
                                                    ?.tipo_licencia && (
                                                    <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                        Licenciamiento
                                                    </span>
                                                )}
                                                {int.tipo_intervencion
                                                    ?.oportunidad_mejora && (
                                                    <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                        Mejora
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-gray-600 dark:text-gray-300 text-sm whitespace-pre-line">
                                                {int.descripcion}
                                            </p>

                                            {int.tipo_intervencion
                                                ?.oportunidad_mejora &&
                                                int.tipo_intervencion
                                                    ?.detalles_mejora && (
                                                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-3 mt-3 text-sm text-gray-700 dark:text-gray-300">
                                                        <span className="font-bold block mb-1 text-yellow-800 dark:text-yellow-500">
                                                            💡 Oportunidad de
                                                            Mejora:
                                                        </span>
                                                        {
                                                            int
                                                                .tipo_intervencion
                                                                .detalles_mejora
                                                        }
                                                    </div>
                                                )}

                                            {/* Galería de Evidencias */}
                                            {int.evidencias &&
                                                int.evidencias.length > 0 && (
                                                    <div className="mt-4">
                                                        <p className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 mb-2 flex items-center gap-1">
                                                            <ImageIcon className="w-3 h-3" />
                                                            Evidencias Adjuntas
                                                            (
                                                            {
                                                                int.evidencias
                                                                    .length
                                                            }
                                                            )
                                                        </p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {int.evidencias.map(
                                                                (media) => (
                                                                    <div
                                                                        key={
                                                                            media.id
                                                                        }
                                                                        onClick={() =>
                                                                            setSelectedImage(
                                                                                media.url,
                                                                            )
                                                                        }
                                                                        className="group relative w-20 h-20 rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700 cursor-pointer shadow-sm hover:ring-2 hover:ring-brand transition-all"
                                                                    >
                                                                        <img
                                                                            src={
                                                                                media.thumb
                                                                            }
                                                                            alt={
                                                                                media.name
                                                                            }
                                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                                        />
                                                                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                                            <ExternalLink className="w-4 h-4 text-white" />
                                                                        </div>
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal para Registro de Intervención */}
            <Modal
                show={isIntervencionModalOpen}
                onClose={closeModal}
                maxWidth="xl"
            >
                <form onSubmit={submitIntervencion} className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                        {editingIntervencion
                            ? "Editar Intervención"
                            : "Registrar Intervención"}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                        {editingIntervencion
                            ? `Modificando registro de ${equipo.marca} ${equipo.modelo}.`
                            : `Documenta el soporte técnico sobre ${equipo.marca} ${equipo.modelo}.`}
                    </p>

                    <div className="space-y-5">
                        <div>
                            <InputLabel
                                htmlFor="descripcion"
                                value="Descripción de la intervención (Obligatorio)"
                                className="dark:text-gray-300 mb-1 font-semibold"
                            />
                            <textarea
                                id="descripcion"
                                className="w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-brand dark:focus:border-brand focus:ring-brand dark:focus:ring-brand rounded-xl shadow-sm"
                                rows="4"
                                value={data.descripcion}
                                onChange={(e) =>
                                    setData("descripcion", e.target.value)
                                }
                                required
                                placeholder="Detalla el problema inicial y las acciones correctivas tomadas..."
                            ></textarea>
                            <InputError
                                message={errors.descripcion}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                value="Categoría de Afectación"
                                className="dark:text-gray-300 mb-2 font-semibold"
                            />
                            <div className="grid grid-cols-2 gap-3 mb-2">
                                <label className="flex items-center p-3 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                    <Checkbox
                                        name="tipo_hardware"
                                        checked={data.tipo_hardware}
                                        onChange={(e) =>
                                            setData(
                                                "tipo_hardware",
                                                e.target.checked,
                                            )
                                        }
                                        className="text-green-600 focus:ring-green-500"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 font-medium">
                                        Falla Hardware
                                    </span>
                                </label>
                                <label className="flex items-center p-3 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                    <Checkbox
                                        name="tipo_software"
                                        checked={data.tipo_software}
                                        onChange={(e) =>
                                            setData(
                                                "tipo_software",
                                                e.target.checked,
                                            )
                                        }
                                        className="text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 font-medium">
                                        Asistencia Software
                                    </span>
                                </label>
                                <label className="flex items-center p-3 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                    <Checkbox
                                        name="tipo_licencia"
                                        checked={data.tipo_licencia}
                                        onChange={(e) =>
                                            setData(
                                                "tipo_licencia",
                                                e.target.checked,
                                            )
                                        }
                                        className="text-purple-600 focus:ring-purple-500"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 font-medium">
                                        Licenciamiento
                                    </span>
                                </label>
                                <label className="flex items-center p-3 border border-orange-200 dark:border-orange-900/50 bg-orange-50/50 dark:bg-orange-900/10 rounded-xl cursor-pointer hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors">
                                    <Checkbox
                                        name="oportunidad_mejora"
                                        checked={data.oportunidad_mejora}
                                        onChange={(e) =>
                                            setData(
                                                "oportunidad_mejora",
                                                e.target.checked,
                                            )
                                        }
                                        className="text-orange-600 focus:ring-orange-500"
                                    />
                                    <span className="ml-2 text-sm text-orange-800 dark:text-orange-300 font-medium">
                                        Identifica Mejora
                                    </span>
                                </label>
                            </div>
                        </div>

                        {data.tipo_licencia && (
                            <div className="animate-in fade-in slide-in-from-top-4 duration-300">
                                <InputLabel
                                    htmlFor="licencia_id"
                                    value="Asignar Licencia"
                                    className="dark:text-gray-300 mb-1 font-semibold"
                                />
                                <select
                                    id="licencia_id"
                                    className="w-full border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-gray-300 focus:border-brand dark:focus:border-brand focus:ring-brand dark:focus:ring-brand rounded-xl shadow-sm py-2 px-3"
                                    value={data.licencia_id}
                                    onChange={(e) =>
                                        setData("licencia_id", e.target.value)
                                    }
                                    required={data.tipo_licencia}
                                >
                                    <option value="">
                                        Seleccione una licencia...
                                    </option>
                                    {licencias.map((lic) => (
                                        <option key={lic.id} value={lic.id}>
                                            {lic.nombre} - {lic.tipo} (
                                            {lic.cupos_disponibles} cupos
                                            disponibles)
                                        </option>
                                    ))}
                                </select>
                                <InputError
                                    message={errors.licencia_id}
                                    className="mt-2"
                                />
                            </div>
                        )}

                        {data.oportunidad_mejora && (
                            <div className="animate-in fade-in slide-in-from-top-4 duration-300">
                                <InputLabel
                                    htmlFor="detalles_mejora"
                                    value="📝 Detalles de la mejora sugerida"
                                    className="text-orange-800 dark:text-orange-300 mb-1 font-semibold"
                                />
                                <textarea
                                    id="detalles_mejora"
                                    className="w-full border-orange-200 dark:border-orange-800 bg-orange-50/30 dark:bg-orange-900/10 dark:text-orange-100 focus:border-orange-400 dark:focus:border-orange-600 focus:ring-orange-400 dark:focus:ring-orange-600 rounded-xl shadow-sm"
                                    rows="2"
                                    value={data.detalles_mejora}
                                    onChange={(e) =>
                                        setData(
                                            "detalles_mejora",
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Ej: Aumentar la RAM a 16GB, requerir unidad SSD..."
                                    required={data.oportunidad_mejora}
                                ></textarea>
                                <InputError
                                    message={errors.detalles_mejora}
                                    className="mt-2"
                                />
                            </div>
                        )}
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
                            className="bg-brand hover:bg-brand-dark transition-colors shadow-lg shadow-brand/20 dark:shadow-none outline-none"
                            disabled={processing}
                        >
                            {processing ? "Guardando..." : "Guardar Bitácora"}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal para Visualizar Imagen */}
            <Modal
                show={!!selectedImage}
                onClose={() => setSelectedImage(null)}
                maxWidth="2xl"
            >
                <div className="relative p-1 bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-2xl">
                    <button
                        onClick={() => setSelectedImage(null)}
                        className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-md z-10 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                    <img
                        src={selectedImage}
                        alt="Evidencia a tamaño completo"
                        className="w-full h-auto max-h-[85vh] object-contain rounded-xl"
                    />
                    <div className="px-6 py-4 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300 italic">
                            Previsualización de Evidencia
                        </span>
                        <a
                            href={selectedImage}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand hover:text-brand-dark flex items-center gap-1.5 text-sm font-bold"
                        >
                            Ver original <ExternalLink className="w-4 h-4" />
                        </a>
                    </div>
                </div>
            </Modal>
        </DashboardLayout>
    );
}
