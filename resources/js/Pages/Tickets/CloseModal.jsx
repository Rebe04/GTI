import React, { useState } from "react";
import { router } from "@inertiajs/react";
import {
    X,
    Plus,
    Trash2,
    Upload,
    CheckCircle,
    HardDrive,
    Code,
    Key,
    Lightbulb,
    ChevronRight,
    AlertTriangle,
} from "lucide-react";
import clsx from "clsx";

const emptyIntervencion = () => ({
    equipo_id: "",
    descripcion: "",
    tipo_hardware: false,
    tipo_software: false,
    tipo_licencia: false,
    oportunidad_mejora: false,
    detalles_mejora: "",
    fotos: [],
    previews: [],
});

export default function CloseModal({ show, onClose, ticket, equipos }) {
    const [intervenciones, setIntervenciones] = useState([emptyIntervencion()]);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});

    if (!show) return null;

    const addIntervencion = () => {
        setIntervenciones((prev) => [...prev, emptyIntervencion()]);
    };

    const removeIntervencion = (index) => {
        setIntervenciones((prev) => prev.filter((_, i) => i !== index));
    };

    const updateField = (index, field, value) => {
        setIntervenciones((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item,
            ),
        );
    };

    const handleFotos = (index, files) => {
        const fileArray = Array.from(files);
        const previews = fileArray.map((f) => URL.createObjectURL(f));
        setIntervenciones((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, fotos: fileArray, previews } : item,
            ),
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        // Build FormData manually for file uploads
        const formData = new FormData();
        intervenciones.forEach((interv, i) => {
            formData.append(
                `intervenciones[${i}][equipo_id]`,
                interv.equipo_id,
            );
            formData.append(
                `intervenciones[${i}][descripcion]`,
                interv.descripcion,
            );
            formData.append(
                `intervenciones[${i}][tipo_hardware]`,
                interv.tipo_hardware ? "1" : "0",
            );
            formData.append(
                `intervenciones[${i}][tipo_software]`,
                interv.tipo_software ? "1" : "0",
            );
            formData.append(
                `intervenciones[${i}][tipo_licencia]`,
                interv.tipo_licencia ? "1" : "0",
            );
            formData.append(
                `intervenciones[${i}][oportunidad_mejora]`,
                interv.oportunidad_mejora ? "1" : "0",
            );
            if (interv.oportunidad_mejora && interv.detalles_mejora) {
                formData.append(
                    `intervenciones[${i}][detalles_mejora]`,
                    interv.detalles_mejora,
                );
            }
            interv.fotos.forEach((foto) => {
                formData.append(`intervenciones[${i}][fotos][]`, foto);
            });
        });

        router.post(route("tickets.close", ticket.id), formData, {
            forceFormData: true,
            onSuccess: () => {
                setProcessing(false);
                onClose();
            },
            onError: (errs) => {
                setProcessing(false);
                setErrors(errs);
            },
        });
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-700 bg-emerald-50 dark:bg-emerald-900/20 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
                            <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                Resolver Ticket
                            </h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Registra los equipos intervenidos y las acciones
                                realizadas
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Alerta */}
                <div className="mx-6 mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl flex items-start gap-2 shrink-0">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                        Al guardar, el ticket pasará a estado{" "}
                        <strong>Cerrado</strong> y las intervenciones quedarán
                        registradas en el historial de cada equipo.
                    </p>
                </div>

                {/* Body scrollable */}
                <form
                    onSubmit={handleSubmit}
                    className="flex-1 overflow-y-auto p-6 space-y-6"
                >
                    {intervenciones.map((interv, index) => (
                        <div
                            key={index}
                            className="bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
                        >
                            {/* Fila header de intervención */}
                            <div className="flex items-center justify-between px-5 py-3 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
                                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <span className="w-5 h-5 rounded-full bg-brand text-white flex items-center justify-center text-xs font-bold">
                                        {index + 1}
                                    </span>
                                    Intervención #{index + 1}
                                </span>
                                {intervenciones.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeIntervencion(index)
                                        }
                                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            <div className="p-5 space-y-4">
                                {/* Equipo */}
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                        Equipo Intervenido{" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={interv.equipo_id}
                                        onChange={(e) =>
                                            updateField(
                                                index,
                                                "equipo_id",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full text-sm border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white rounded-xl focus:ring-brand focus:border-brand shadow-sm"
                                        required
                                    >
                                        <option value="">
                                            -- Selecciona un equipo --
                                        </option>
                                        {equipos.map((eq) => (
                                            <option key={eq.id} value={eq.id}>
                                                {eq.tipo} {eq.marca} {eq.modelo}{" "}
                                                {eq.area
                                                    ? `— ${eq.area.nombre}`
                                                    : ""}
                                            </option>
                                        ))}
                                    </select>
                                    {errors[
                                        `intervenciones.${index}.equipo_id`
                                    ] && (
                                        <p className="text-red-500 text-xs mt-1">
                                            {
                                                errors[
                                                    `intervenciones.${index}.equipo_id`
                                                ]
                                            }
                                        </p>
                                    )}
                                </div>

                                {/* Tipos de intervención */}
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        Categoría de la Intervención
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            {
                                                field: "tipo_hardware",
                                                label: "Hardware",
                                                icon: HardDrive,
                                                color: "green",
                                            },
                                            {
                                                field: "tipo_software",
                                                label: "Software",
                                                icon: Code,
                                                color: "blue",
                                            },
                                            {
                                                field: "tipo_licencia",
                                                label: "Licenciamiento",
                                                icon: Key,
                                                color: "purple",
                                            },
                                            {
                                                field: "oportunidad_mejora",
                                                label: "Mejora Detectada",
                                                icon: Lightbulb,
                                                color: "orange",
                                            },
                                        ].map(
                                            ({
                                                field,
                                                label,
                                                icon: Icon,
                                                color,
                                            }) => (
                                                <label
                                                    key={field}
                                                    className={clsx(
                                                        "flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition-all text-sm",
                                                        interv[field]
                                                            ? `bg-${color}-50 border-${color}-300 dark:bg-${color}-900/20 dark:border-${color}-700/50`
                                                            : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50",
                                                    )}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={interv[field]}
                                                        onChange={(e) =>
                                                            updateField(
                                                                index,
                                                                field,
                                                                e.target
                                                                    .checked,
                                                            )
                                                        }
                                                        className="rounded"
                                                    />
                                                    <Icon className="w-4 h-4" />
                                                    <span className="font-medium">
                                                        {label}
                                                    </span>
                                                </label>
                                            ),
                                        )}
                                    </div>
                                </div>

                                {/* Descripción */}
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                        Descripción de la intervención{" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        value={interv.descripcion}
                                        onChange={(e) =>
                                            updateField(
                                                index,
                                                "descripcion",
                                                e.target.value,
                                            )
                                        }
                                        rows={3}
                                        className="w-full text-sm border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white rounded-xl focus:ring-brand focus:border-brand shadow-sm resize-none"
                                        placeholder="Describe detalladamente lo que se realizó en este equipo..."
                                        required
                                    />
                                    {errors[
                                        `intervenciones.${index}.descripcion`
                                    ] && (
                                        <p className="text-red-500 text-xs mt-1">
                                            {
                                                errors[
                                                    `intervenciones.${index}.descripcion`
                                                ]
                                            }
                                        </p>
                                    )}
                                </div>

                                {/* Descripción de Mejora (condicional) */}
                                {interv.oportunidad_mejora && (
                                    <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800/50 rounded-xl p-4">
                                        <label className="flex items-center gap-2 text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider mb-1.5">
                                            <Lightbulb className="w-3.5 h-3.5" />
                                            Describe la Oportunidad de Mejora
                                            Detectada{" "}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <textarea
                                            value={interv.detalles_mejora}
                                            onChange={(e) =>
                                                updateField(
                                                    index,
                                                    "detalles_mejora",
                                                    e.target.value,
                                                )
                                            }
                                            rows={3}
                                            className="w-full text-sm border-orange-300 dark:border-orange-600 bg-white dark:bg-gray-800 dark:text-white rounded-xl focus:ring-orange-500 focus:border-orange-500 shadow-sm resize-none"
                                            placeholder="Describe qué mejora se detectó, qué se podría optimizar o qué prevención se recomienda..."
                                            required
                                        />
                                        {errors[
                                            `intervenciones.${index}.detalles_mejora`
                                        ] && (
                                            <p className="text-red-500 text-xs mt-1">
                                                {
                                                    errors[
                                                        `intervenciones.${index}.detalles_mejora`
                                                    ]
                                                }
                                            </p>
                                        )}
                                        <p className="text-xs text-orange-600 dark:text-orange-400 mt-2 italic">
                                            💡 Esta información ayudará a
                                            planificar mantenimientos
                                            preventivos futuros.
                                        </p>
                                    </div>
                                )}

                                {/* Fotos */}
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                        Evidencias Fotográficas (opcional)
                                    </label>
                                    <label className="flex items-center gap-3 p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer hover:border-brand dark:hover:border-brand transition-colors bg-white dark:bg-gray-800">
                                        <Upload className="w-5 h-5 text-gray-400" />
                                        <span className="text-sm text-gray-500 dark:text-gray-400">
                                            {interv.fotos.length > 0
                                                ? `${interv.fotos.length} archivo(s) seleccionado(s)`
                                                : "Haz clic para subir fotos (JPG, PNG, WEBP — máx. 10MB c/u)"}
                                        </span>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={(e) =>
                                                handleFotos(
                                                    index,
                                                    e.target.files,
                                                )
                                            }
                                        />
                                    </label>

                                    {/* Previews */}
                                    {interv.previews.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-3">
                                            {interv.previews.map((src, pi) => (
                                                <img
                                                    key={pi}
                                                    src={src}
                                                    alt={`Preview ${pi + 1}`}
                                                    className="w-16 h-16 object-cover rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Agregar intervención */}
                    <button
                        type="button"
                        onClick={addIntervencion}
                        className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-sm text-gray-500 dark:text-gray-400 hover:border-brand hover:text-brand dark:hover:border-brand dark:hover:text-brand transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Agregar otro equipo intervenido
                    </button>
                </form>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 flex justify-end gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={processing}
                        className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl transition-colors flex items-center gap-2 shadow-sm"
                    >
                        {processing ? (
                            <>Guardando...</>
                        ) : (
                            <>
                                <CheckCircle className="w-4 h-4" />
                                Cerrar Ticket y Registrar
                                <ChevronRight className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
