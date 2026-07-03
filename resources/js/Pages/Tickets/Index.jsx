import React, { useState, useEffect } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link, useForm, router, usePage } from "@inertiajs/react";
import {
    LifeBuoy,
    Plus,
    Inbox,
    Clock,
    User,
    UserCheck,
    BookOpen,
} from "lucide-react";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import clsx from "clsx";

export default function Index({
    tickets: initialTickets,
    users,
    tecnicos,
    isAdmin,
}) {
    const { auth } = usePage().props;
    const [tickets, setTickets] = useState(initialTickets || []);

    // Sync cuando Inertia refresca las props (ej: después de crear un ticket desde esta misma ventana)
    useEffect(() => {
        setTickets(initialTickets || []);
    }, [initialTickets]);

    // Escuchar nuevos tickets en tiempo real (para técnicos y solicitantes)
    useEffect(() => {
        if (!window.Echo || !auth.user) return;

        const channel = window.Echo.private(
            `App.Models.User.${auth.user.id}`,
        ).listen(".TicketCreado", (e) => {
            setTickets((prev) => {
                // Evitar duplicados si ya existe el ticket en la lista
                if (prev.some((t) => t.id === e.ticket.id)) return prev;
                return [e.ticket, ...prev];
            });
        });

        return () => {
            channel.stopListening(".TicketCreado");
        };
    }, [auth.user?.id]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [sugerencias, setSugerencias] = useState([]);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            titulo: "",
            descripcion: "",
            prioridad: "Media",
            requested_by_id: "",
            tecnico_id: "",
        });

    // Autosugerencias de Base de Conocimiento al escribir el título
    useEffect(() => {
        if (data.titulo.length <= 4) {
            setSugerencias([]);
            return;
        }
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(
                    route("conocimiento.buscar") +
                        "?q=" +
                        encodeURIComponent(data.titulo),
                    { headers: { "X-Requested-With": "XMLHttpRequest" } },
                );
                if (res.ok) setSugerencias(await res.json());
            } catch {
                /* silencioso */
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [data.titulo]);

    const openModal = () => setIsModalOpen(true);

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
        clearErrors();
        setSugerencias([]);
    };

    const submitTicket = (e) => {
        e.preventDefault();
        post(route("tickets.store"), {
            onSuccess: () => closeModal(),
        });
    };

    const getStatusBadge = (estado) => {
        switch (estado) {
            case "Abierto":
                return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800/50";
            case "En Progreso":
                return "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800/50";
            case "Resuelto":
                return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50";
            case "Cerrado":
                return "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700/50";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700";
        }
    };

    const getPriorityBadge = (prioridad) => {
        switch (prioridad) {
            case "Baja":
                return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
            case "Media":
                return "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400";
            case "Alta":
                return "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400";
            case "Crítica":
                return "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400";
            default:
                return "bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
        }
    };

    return (
        <DashboardLayout>
            <Head title="Mesa de Ayuda - Tickets" />

            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <LifeBuoy className="w-6 h-6 text-brand" />
                        Mesa de Ayuda - Tickets
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Bandeja de entrada y gestión de solicitudes de soporte.
                    </p>
                </div>
                <button
                    onClick={openModal}
                    className="inline-flex items-center px-4 py-2 bg-brand hover:bg-brand-dark transition-colors border border-transparent rounded-xl font-medium text-sm text-white shadow-md shadow-brand/20 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Nuevo Ticket
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden relative">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-900/50 dark:text-gray-300">
                            <tr>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    ID
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Asunto
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Estado / Prioridad
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Creador
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Técnico Asignado
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-4 font-semibold tracking-wider"
                                >
                                    Fecha
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {!tickets || tickets.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="px-6 py-12 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                            <Inbox className="w-12 h-12 mb-3 text-gray-300 dark:text-gray-600" />
                                            <p className="text-base font-medium">
                                                Bandeja de entrada vacía
                                            </p>
                                            <p className="text-sm mt-1">
                                                No hay tickets de soporte
                                                activos en este momento.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                tickets.map((ticket) => (
                                    <tr
                                        key={ticket.id}
                                        onClick={() =>
                                            router.visit(
                                                route(
                                                    "tickets.show",
                                                    ticket.id,
                                                ),
                                            )
                                        }
                                        className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                                    >
                                        <td className="px-6 py-4 font-mono font-medium text-gray-900 dark:text-white">
                                            #
                                            {ticket.id
                                                .toString()
                                                .padStart(4, "0")}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-semibold text-gray-900 dark:text-white block truncate max-w-xs">
                                                {ticket.titulo}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-2 items-start">
                                                <span
                                                    className={clsx(
                                                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
                                                        getStatusBadge(
                                                            ticket.estado,
                                                        ),
                                                    )}
                                                >
                                                    <div className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></div>
                                                    {ticket.estado}
                                                </span>
                                                <span
                                                    className={clsx(
                                                        "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                                                        getPriorityBadge(
                                                            ticket.prioridad,
                                                        ),
                                                    )}
                                                >
                                                    {ticket.prioridad}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-brand/10 flex items-center justify-center text-brand shrink-0">
                                                    <User className="w-3 h-3" />
                                                </div>
                                                <span className="text-gray-900 dark:text-gray-300">
                                                    {ticket.solicitante?.name}
                                                    {ticket.solicitante?.id !==
                                                        ticket.created_by_id && (
                                                        <span className="block text-[10px] text-gray-400">
                                                            Creado por{" "}
                                                            {
                                                                ticket
                                                                    .registrador
                                                                    ?.name
                                                            }
                                                        </span>
                                                    )}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {ticket.tecnico ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                                        <UserCheck className="w-3 h-3" />
                                                    </div>
                                                    <span className="text-gray-900 dark:text-gray-300">
                                                        {ticket.tecnico.name}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 dark:text-gray-500 italic text-xs">
                                                    Sin asignar...
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                                <Clock className="w-4 h-4 shrink-0" />
                                                <span className="text-xs">
                                                    {new Date(
                                                        ticket.created_at,
                                                    ).toLocaleDateString(
                                                        "es-ES",
                                                        {
                                                            day: "2-digit",
                                                            month: "short",
                                                            year: "numeric",
                                                        },
                                                    )}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Crear Ticket */}
            <Modal show={isModalOpen} onClose={closeModal} maxWidth="md">
                <form onSubmit={submitTicket} className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                        <LifeBuoy className="w-5 h-5 text-brand" />
                        Crear Nuevo Ticket
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <InputLabel
                                htmlFor="titulo"
                                value="Asunto / Título del Ticket"
                                className="dark:text-gray-300"
                            />
                            <TextInput
                                id="titulo"
                                type="text"
                                name="titulo"
                                value={data.titulo}
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm"
                                onChange={(e) =>
                                    setData("titulo", e.target.value)
                                }
                                required
                            />
                            <InputError
                                message={errors.titulo}
                                className="mt-2"
                            />

                            {/* Sugerencias de Base de Conocimiento */}
                            {sugerencias.length > 0 && (
                                <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl">
                                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2 flex items-center gap-1.5">
                                        <BookOpen className="w-3.5 h-3.5" />
                                        Artículos sugeridos que podrían resolver
                                        tu problema:
                                    </p>
                                    <ul className="space-y-1">
                                        {sugerencias.map((a) => (
                                            <li key={a.id}>
                                                <a
                                                    href={route(
                                                        "conocimiento.show",
                                                        a.id,
                                                    )}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-xs text-amber-700 dark:text-amber-400 hover:underline flex items-start gap-1"
                                                >
                                                    <span className="mt-0.5 opacity-60">
                                                        →
                                                    </span>
                                                    <span>{a.titulo}</span>
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="prioridad"
                                value="Prioridad"
                                className="dark:text-gray-300"
                            />
                            <select
                                id="prioridad"
                                name="prioridad"
                                value={data.prioridad}
                                onChange={(e) =>
                                    setData("prioridad", e.target.value)
                                }
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm py-2 px-3"
                                required
                            >
                                <option value="Baja">Baja</option>
                                <option value="Media">Media</option>
                                <option value="Alta">Alta</option>
                                <option value="Crítica">Crítica</option>
                            </select>
                            <InputError
                                message={errors.prioridad}
                                className="mt-2"
                            />
                        </div>

                        {isAdmin && (
                            <>
                                <div>
                                    <InputLabel
                                        htmlFor="requested_by_id"
                                        value="Crear en nombre de (Solicitante)"
                                        className="dark:text-gray-300"
                                    />
                                    <select
                                        id="requested_by_id"
                                        name="requested_by_id"
                                        value={data.requested_by_id}
                                        onChange={(e) =>
                                            setData(
                                                "requested_by_id",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm py-2 px-3"
                                    >
                                        <option value="">
                                            -- Asignarme a mí mismo --
                                        </option>
                                        {users.map((u) => (
                                            <option key={u.id} value={u.id}>
                                                {u.name}
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-[10px] text-gray-500 mt-1">
                                        Este usuario recibirá las notificaciones
                                        de actualización.
                                    </p>
                                    <InputError
                                        message={errors.requested_by_id}
                                        className="mt-2"
                                    />
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="tecnico_id"
                                        value="Asignar Técnico Inmediatamente"
                                        className="dark:text-gray-300"
                                    />
                                    <select
                                        id="tecnico_id"
                                        name="tecnico_id"
                                        value={data.tecnico_id}
                                        onChange={(e) =>
                                            setData(
                                                "tecnico_id",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm py-2 px-3"
                                    >
                                        <option value="">
                                            -- Sin asignar --
                                        </option>
                                        {tecnicos.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.name}
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-[10px] text-gray-500 mt-1">
                                        Puedes dejarlo en blanco para asignarlo
                                        luego.
                                    </p>
                                    <InputError
                                        message={errors.tecnico_id}
                                        className="mt-2"
                                    />
                                </div>
                            </>
                        )}

                        <div>
                            <InputLabel
                                htmlFor="descripcion"
                                value="Descripción detallada"
                                className="dark:text-gray-300"
                            />
                            <textarea
                                id="descripcion"
                                name="descripcion"
                                rows="4"
                                value={data.descripcion}
                                onChange={(e) =>
                                    setData("descripcion", e.target.value)
                                }
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand focus:ring-brand rounded-xl shadow-sm"
                                required
                            ></textarea>
                            <InputError
                                message={errors.descripcion}
                                className="mt-2"
                            />
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end space-x-3">
                        <SecondaryButton
                            onClick={closeModal}
                            disabled={processing}
                        >
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton
                            className="bg-brand hover:bg-brand-dark transition-colors shadow-md lg:shadow-xl"
                            disabled={processing}
                        >
                            {processing ? "Enviando..." : "Crear Ticket"}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </DashboardLayout>
    );
}
