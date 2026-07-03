import React, { useState } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import PrimaryButton from "@/Components/PrimaryButton";

export default function Edit({ auth, areas, equipo, tipos, usuarios }) {
    // Parse specs if valid JSON or start empty
    let initialSpecs = [];
    if (equipo.especificaciones) {
        Object.entries(equipo.especificaciones).forEach(([k, v]) => {
            initialSpecs.push({ key: k, value: v });
        });
    }
    if (initialSpecs.length === 0) initialSpecs.push({ key: "", value: "" });

    const { data, setData, put, processing, errors, transform } = useForm({
        tipo: equipo.tipo || "",
        marca: equipo.marca || "",
        modelo: equipo.modelo || "",
        ip_address: equipo.ip_address || "",
        mac_address: equipo.mac_address || "",
        estado: equipo.estado || "Activo",
        area_id: equipo.area_id || "",
        responsable_id: equipo.responsable_id || "",
        especificaciones: equipo.especificaciones || {},
    });

    const [specs, setSpecs] = useState(initialSpecs);

    const esTipoTic =
        tipos?.find((t) => t.value === data.tipo)?.tipo_tic ?? false;
    const tiposUsuario = tipos?.filter((t) => !t.tipo_tic) ?? [];
    const tiposTIC = tipos?.filter((t) => t.tipo_tic) ?? [];

    const handleAddSpec = () => {
        setSpecs([...specs, { key: "", value: "" }]);
    };

    const handleRemoveSpec = (index) => {
        const newSpecs = [...specs];
        newSpecs.splice(index, 1);
        setSpecs(newSpecs);
    };

    const handleSpecChange = (index, field, value) => {
        const newSpecs = [...specs];
        newSpecs[index][field] = value;
        setSpecs(newSpecs);
    };

    transform((data) => {
        const specsObject = {};
        specs.forEach((spec) => {
            if (spec.key.trim() !== "") {
                specsObject[spec.key.trim()] = spec.value.trim();
            }
        });

        return {
            ...data,
            especificaciones:
                Object.keys(specsObject).length > 0 ? specsObject : null,
        };
    });

    const submit = (e) => {
        e.preventDefault();
        put(route("equipos.update", equipo.id));
    };

    return (
        <DashboardLayout>
            <Head title={`Editar Equipo: ${equipo.tipo}`} />

            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Modificar Equipo
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Edita las propiedades de {equipo.tipo} - {equipo.marca}.
                    </p>
                </div>
                <Link
                    href={route("equipos.index")}
                    className="text-sm font-medium text-brand hover:text-brand-dark dark:hover:text-brand-light transition flex items-center gap-1"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                    >
                        <path
                            fillRule="evenodd"
                            d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                            clipRule="evenodd"
                        />
                    </svg>
                    Volver
                </Link>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-2xl border border-gray-100 dark:border-gray-700 p-8 md:p-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 -translate-x-4 -translate-y-12 pointer-events-none">
                    <div className="w-64 h-64 bg-brand/5 dark:bg-brand/10 rounded-full blur-3xl"></div>
                </div>

                <form onSubmit={submit} className="relative z-10 space-y-8">
                    <div className="border-b border-gray-200 dark:border-gray-700 pb-5">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                            Detalles del Hardware
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                        <div className="md:col-span-2">
                            <InputLabel
                                htmlFor="tipo"
                                value="Tipo de Equipo"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <select
                                id="tipo"
                                name="tipo"
                                value={data.tipo}
                                className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand transition-shadow"
                                onChange={(e) => {
                                    setData("tipo", e.target.value);
                                    const isTic =
                                        tipos?.find(
                                            (t) => t.value === e.target.value,
                                        )?.tipo_tic ?? false;
                                    if (isTic) setData("responsable_id", "");
                                }}
                                required
                            >
                                <option value="">Seleccione un tipo...</option>
                                {tiposUsuario.length > 0 && (
                                    <optgroup label="Equipos de Usuario">
                                        {tiposUsuario.map((t) => (
                                            <option
                                                key={t.value}
                                                value={t.value}
                                            >
                                                {t.label}
                                            </option>
                                        ))}
                                    </optgroup>
                                )}
                                {tiposTIC.length > 0 && (
                                    <optgroup label="Activos TIC (Red e Infraestructura)">
                                        {tiposTIC.map((t) => (
                                            <option
                                                key={t.value}
                                                value={t.value}
                                            >
                                                {t.label}
                                            </option>
                                        ))}
                                    </optgroup>
                                )}
                            </select>
                            <InputError
                                message={errors.tipo}
                                className="mt-2"
                            />
                        </div>

                        {!esTipoTic && (
                            <div className="md:col-span-2">
                                <InputLabel
                                    htmlFor="responsable_id"
                                    value="Responsable del Equipo (Opcional)"
                                    className="dark:text-gray-300 font-semibold mb-1"
                                />
                                <select
                                    id="responsable_id"
                                    name="responsable_id"
                                    value={data.responsable_id}
                                    className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand transition-shadow"
                                    onChange={(e) =>
                                        setData(
                                            "responsable_id",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="">
                                        Sin responsable asignado
                                    </option>
                                    {usuarios?.map((u) => (
                                        <option key={u.id} value={u.id}>
                                            {u.name}
                                        </option>
                                    ))}
                                </select>
                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Persona que tiene a cargo este equipo.
                                </p>
                                <InputError
                                    message={errors.responsable_id}
                                    className="mt-2"
                                />
                            </div>
                        )}

                        <div>
                            <InputLabel
                                htmlFor="marca"
                                value="Marca"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <TextInput
                                id="marca"
                                type="text"
                                name="marca"
                                value={data.marca}
                                className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand transition-shadow"
                                onChange={(e) =>
                                    setData("marca", e.target.value)
                                }
                                required
                            />
                            <InputError
                                message={errors.marca}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="modelo"
                                value="Modelo"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <TextInput
                                id="modelo"
                                type="text"
                                name="modelo"
                                value={data.modelo}
                                className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand transition-shadow"
                                onChange={(e) =>
                                    setData("modelo", e.target.value)
                                }
                                required
                            />
                            <InputError
                                message={errors.modelo}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="ip_address"
                                value="Dirección IP (Opcional)"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <TextInput
                                id="ip_address"
                                type="text"
                                name="ip_address"
                                value={data.ip_address}
                                className="mt-1 block w-full font-mono text-sm rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand transition-shadow"
                                placeholder="192.168.x.x"
                                onChange={(e) =>
                                    setData("ip_address", e.target.value)
                                }
                            />
                            <InputError
                                message={errors.ip_address}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="mac_address"
                                value="Dirección MAC (Opcional)"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <TextInput
                                id="mac_address"
                                type="text"
                                name="mac_address"
                                value={data.mac_address}
                                className="mt-1 block w-full font-mono text-sm uppercase rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand transition-shadow"
                                placeholder="00:1A:2B:3C:4D:5E"
                                onChange={(e) =>
                                    setData("mac_address", e.target.value)
                                }
                            />
                            <InputError
                                message={errors.mac_address}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="estado"
                                value="Estado Operativo"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <select
                                id="estado"
                                name="estado"
                                value={data.estado}
                                className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand transition-shadow"
                                onChange={(e) =>
                                    setData("estado", e.target.value)
                                }
                                required
                            >
                                <option value="Activo">Activo</option>
                                <option value="En Reparación">
                                    En Reparación
                                </option>
                                <option value="De baja">De baja</option>
                            </select>
                            <InputError
                                message={errors.estado}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="area_id"
                                value="Área Asignada (Opcional)"
                                className="dark:text-gray-300 font-semibold mb-1"
                            />
                            <select
                                id="area_id"
                                name="area_id"
                                value={data.area_id}
                                className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-brand focus:border-brand transition-shadow"
                                onChange={(e) =>
                                    setData("area_id", e.target.value)
                                }
                            >
                                <option value="">Seleccione un área...</option>
                                {areas.map((area) => (
                                    <option key={area.id} value={area.id}>
                                        {area.nombre}
                                    </option>
                                ))}
                            </select>
                            <InputError
                                message={errors.area_id}
                                className="mt-2"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <InputLabel
                                value="Especificaciones Técnicas"
                                className="dark:text-gray-300 font-semibold mb-2"
                            />
                            <div className="space-y-3 bg-gray-50 dark:bg-gray-800/50 p-5 rounded-xl border border-gray-200 dark:border-gray-700">
                                {specs.map((spec, index) => (
                                    <div
                                        key={index}
                                        className="flex flex-col sm:flex-row items-center gap-3"
                                    >
                                        <TextInput
                                            type="text"
                                            value={spec.key}
                                            placeholder="Componente (ej. RAM, Disco)"
                                            className="w-full sm:w-1/3 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white bg-white shadow-sm"
                                            onChange={(e) =>
                                                handleSpecChange(
                                                    index,
                                                    "key",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <span className="hidden sm:block text-gray-400 font-black">
                                            :
                                        </span>
                                        <TextInput
                                            type="text"
                                            value={spec.value}
                                            placeholder="Detalle (ej. 16GB, 1TB SSD)"
                                            className="w-full sm:w-1/2 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white bg-white shadow-sm"
                                            onChange={(e) =>
                                                handleSpecChange(
                                                    index,
                                                    "value",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <div className="w-full sm:w-auto mt-2 sm:mt-0 flex justify-end">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveSpec(index)
                                                }
                                                className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors inline-flex justify-center items-center"
                                                title="Eliminar línea"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="h-5 w-5"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                                <span className="ml-1 sm:hidden">
                                                    Borrar
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                <div className="pt-2">
                                    <button
                                        type="button"
                                        onClick={handleAddSpec}
                                        className="text-sm font-medium inline-flex items-center gap-1 text-brand hover:text-brand-dark dark:text-brand-light dark:hover:text-brand bg-brand/10 hover:bg-brand/20 px-3 py-1.5 rounded-lg transition-colors"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-4 w-4"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                        Añadir Componente
                                    </button>
                                </div>
                            </div>
                            <InputError
                                message={errors.especificaciones}
                                className="mt-2"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
                        <Link
                            href={route("equipos.index")}
                            className="mr-4 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white font-medium text-sm transition-colors"
                        >
                            Cancelar
                        </Link>
                        <PrimaryButton
                            className="px-8 py-3 bg-brand hover:bg-brand-dark rounded-xl transition-all shadow-lg shadow-brand/20 dark:shadow-none"
                            disabled={processing}
                        >
                            {processing ? "Actualizando..." : "Guardar Cambios"}
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </DashboardLayout>
    );
}
