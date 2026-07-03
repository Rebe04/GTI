import React, { useRef, useEffect, useState } from "react";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link, useForm, usePage, router } from "@inertiajs/react";
import {
    LifeBuoy,
    ArrowLeft,
    Send,
    User,
    Clock,
    CheckCircle,
    ShieldAlert,
    MessagesSquare,
    Maximize2,
    X,
    Lock,
    RotateCcw,
    PlayCircle,
} from "lucide-react";
import clsx from "clsx";
import PrimaryButton from "@/Components/PrimaryButton";
import InputError from "@/Components/InputError";
import CloseModal from "./CloseModal";

export default function Show({
    ticket,
    tecnicos,
    equipos,
    isAdmin,
    isTecnico,
    isSuperAdmin,
}) {
    const { auth } = usePage().props;
    const [comentarios, setComentarios] = useState(ticket.comentarios || []);
    const scrollContainerRef = useRef(null);
    const [isChatExpanded, setIsChatExpanded] = useState(false);
    const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);

    useEffect(() => {
        if (isChatExpanded) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
            // Only scroll the specific chat container, to avoid shifting the entire browser window
            if (scrollContainerRef.current) {
                scrollContainerRef.current.scrollTop =
                    scrollContainerRef.current.scrollHeight;
            }
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isChatExpanded]);

    // Helpers de acceso
    const userRoles = auth.user?.roles?.map((r) => r.name) || [];
    const isCurrentUserSuperAdmin = userRoles.some((r) =>
        ["SuperAdmin", "Super-Admin"].includes(r),
    );
    const isCurrentUserTecnico = userRoles.includes("Tecnico");
    const isCurrentUserAdmin = isAdmin; // ya viene del controlador

    // ¿Es el solicitante el usuario actual?
    const isOwner = auth.user?.id === ticket.requested_by_id;

    // ¿Está el ticket cerrado definitivamente?
    const isLockedForever = ticket.estado === "Cerrado Definitivamente";

    const {
        data: updateData,
        setData: setUpdateData,
        put: updateTicket,
        processing: updating,
    } = useForm({
        estado: ticket.estado,
        tecnico_id: ticket.tecnico_id || "",
    });

    const submitUpdate = () => {
        updateTicket(route("tickets.update", ticket.id), {
            preserveScroll: true,
        });
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        mensaje: "",
    });

    const submitComentario = (e) => {
        e.preventDefault();
        post(route("tickets.comentarios.store", ticket.id), {
            onSuccess: () => reset("mensaje"),
            preserveScroll: true,
        });
    };

    useEffect(() => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop =
                scrollContainerRef.current.scrollHeight;
        }
    }, [ticket.comentarios]);

    // WebSocket Listener para nuevos comentarios
    useEffect(() => {
        if (!window.Echo) return;

        const channel = window.Echo.private(`ticket.${ticket.id}`).listen(
            "ComentarioCreado",
            (e) => {
                // Actualizar props locales inyectando el nuevo comentario
                setComentarios((prev) => [...prev, e.comentario]);
                // Forzar re-render desplazando el scroll
                setTimeout(() => {
                    if (scrollContainerRef.current) {
                        scrollContainerRef.current.scrollTop =
                            scrollContainerRef.current.scrollHeight;
                    }
                }, 100);
            },
        );

        return () => {
            channel.stopListening("ComentarioCreado");
            window.Echo.leave(`ticket.${ticket.id}`);
        };
    }, [ticket.id]);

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
            case "Cerrado Definitivamente":
                return "bg-red-100 text-red-900 border-red-300 dark:bg-red-900/40 dark:text-red-300 dark:border-red-700/50";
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
            <Head
                title={`Ticket #${ticket.id.toString().padStart(4, "0")} - ${ticket.titulo}`}
            />

            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <LifeBuoy className="w-6 h-6 text-brand" />
                        Ticket #{ticket.id.toString().padStart(4, "0")}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Visualización y seguimiento de solicitud de soporte.
                    </p>
                </div>
                <Link
                    href={route("tickets.index")}
                    className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl font-medium text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Volver a la Bandeja
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Columna Principal (70%) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Tarjeta de Descripción Original */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                {ticket.titulo}
                            </h3>
                            <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5 shrink-0">
                                <Clock className="w-4 h-4" />
                                {new Date(ticket.created_at).toLocaleString(
                                    "es-ES",
                                )}
                            </span>
                        </div>
                        <div className="p-6 bg-gray-50/50 dark:bg-gray-900/20">
                            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed">
                                {ticket.descripcion}
                            </p>
                        </div>
                    </div>

                    {/* Hilo de Comentarios - single flat card */}
                    {isChatExpanded && (
                        <div className="fixed inset-0 z-[100] flex flex-col p-4 sm:p-8 md:p-12 lg:p-24 bg-gray-900/80 backdrop-blur-sm">
                            <div className="flex flex-col h-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
                                    <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                        <MessagesSquare className="w-5 h-5 text-brand" />
                                        Registro de Actividad y Comunicación
                                    </h4>
                                    <button
                                        onClick={() => setIsChatExpanded(false)}
                                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                        title="Cerrar"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>
                                <div
                                    ref={scrollContainerRef}
                                    className="flex-1 overflow-y-auto p-6 space-y-6"
                                >
                                    {comentarios.length === 0 ? (
                                        <div className="text-center py-8">
                                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                                                Todavía no hay comentarios.
                                            </p>
                                        </div>
                                    ) : (
                                        comentarios.map((comentario) => {
                                            const isCreator =
                                                ticket.requested_by_id ===
                                                comentario.user_id;
                                            const isTech =
                                                ticket.tecnico_id ===
                                                comentario.user_id;
                                            return (
                                                <div
                                                    key={comentario.id}
                                                    className={clsx(
                                                        "flex gap-4 p-4 rounded-xl border",
                                                        isTech
                                                            ? "bg-emerald-50/50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-800/30 ml-4 lg:ml-12"
                                                            : "bg-gray-50 border-gray-100 dark:bg-gray-900/30 dark:border-gray-700 mr-4 lg:mr-12",
                                                    )}
                                                >
                                                    <div
                                                        className={clsx(
                                                            "w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white mt-1",
                                                            isTech
                                                                ? "bg-emerald-500"
                                                                : "bg-brand",
                                                        )}
                                                    >
                                                        <User className="w-4 h-4" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="font-semibold text-sm text-gray-900 dark:text-white">
                                                                {
                                                                    comentario
                                                                        .user
                                                                        .name
                                                                }
                                                                {isTech && (
                                                                    <span className="ml-2 text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                                                                        SOPORTE
                                                                        TÉCNICO
                                                                    </span>
                                                                )}
                                                                {isCreator && (
                                                                    <span className="ml-2 text-[10px] bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-full">
                                                                        SOLICITANTE
                                                                    </span>
                                                                )}
                                                            </span>
                                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                                {new Date(
                                                                    comentario.created_at,
                                                                ).toLocaleString(
                                                                    "es-ES",
                                                                    {
                                                                        day: "2-digit",
                                                                        month: "short",
                                                                        hour: "2-digit",
                                                                        minute: "2-digit",
                                                                    },
                                                                )}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line mt-2">
                                                            {comentario.mensaje}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                                <form
                                    onSubmit={submitComentario}
                                    className="p-6 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-100 dark:border-gray-700 shrink-0"
                                >
                                    <textarea
                                        rows="3"
                                        className="w-full border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-brand focus:border-brand resize-none"
                                        placeholder="Escribe aquí tu respuesta..."
                                        value={data.mensaje}
                                        onChange={(e) =>
                                            setData("mensaje", e.target.value)
                                        }
                                        required
                                    ></textarea>
                                    <InputError
                                        message={errors.mensaje}
                                        className="mt-2"
                                    />
                                    <div className="mt-3 flex justify-end">
                                        <PrimaryButton
                                            disabled={
                                                processing ||
                                                !data.mensaje.trim()
                                            }
                                            className="bg-brand hover:bg-brand-dark px-6"
                                        >
                                            <Send className="w-4 h-4 mr-2" />{" "}
                                            Enviar Respuesta
                                        </PrimaryButton>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Tarjeta normal (siempre visible, acotada) */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                            <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <MessagesSquare className="w-5 h-5 text-brand" />
                                Registro de Actividad y Comunicación
                            </h4>
                            <button
                                onClick={() => setIsChatExpanded(true)}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                title="Expandir Chat"
                            >
                                <Maximize2 className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Lista acotada de comentarios con su propio scroll */}
                        <div
                            ref={scrollContainerRef}
                            className="overflow-y-auto max-h-[480px] p-6 space-y-6"
                        >
                            {comentarios.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                                        Todavía no hay comentarios en este
                                        ticket.
                                    </p>
                                </div>
                            ) : (
                                comentarios.map((comentario) => {
                                    const isCreator =
                                        ticket.requested_by_id ===
                                        comentario.user_id;
                                    const isTech =
                                        ticket.tecnico_id ===
                                        comentario.user_id;
                                    return (
                                        <div
                                            key={comentario.id}
                                            className={clsx(
                                                "flex gap-4 p-4 rounded-xl border",
                                                isTech
                                                    ? "bg-emerald-50/50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-800/30 ml-4 lg:ml-12"
                                                    : "bg-gray-50 border-gray-100 dark:bg-gray-900/30 dark:border-gray-700 mr-4 lg:mr-12",
                                            )}
                                        >
                                            <div
                                                className={clsx(
                                                    "w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white mt-1",
                                                    isTech
                                                        ? "bg-emerald-500"
                                                        : "bg-brand",
                                                )}
                                            >
                                                <User className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="font-semibold text-sm text-gray-900 dark:text-white">
                                                        {comentario.user.name}
                                                        {isTech && (
                                                            <span className="ml-2 text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                                                                SOPORTE TÉCNICO
                                                            </span>
                                                        )}
                                                        {isCreator && (
                                                            <span className="ml-2 text-[10px] bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-full">
                                                                SOLICITANTE
                                                            </span>
                                                        )}
                                                    </span>
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                                        {new Date(
                                                            comentario.created_at,
                                                        ).toLocaleString(
                                                            "es-ES",
                                                            {
                                                                day: "2-digit",
                                                                month: "short",
                                                                hour: "2-digit",
                                                                minute: "2-digit",
                                                            },
                                                        )}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line mt-2">
                                                    {comentario.mensaje}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Input pegado al fondo de la tarjeta */}
                        <form
                            onSubmit={submitComentario}
                            className="p-6 bg-gray-50 dark:bg-gray-800/60 border-t border-gray-100 dark:border-gray-700"
                        >
                            <textarea
                                id="mensaje"
                                rows="3"
                                className="w-full border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-brand focus:border-brand resize-none"
                                placeholder="Escribe aquí tu respuesta o actualización sobre el caso..."
                                value={data.mensaje}
                                onChange={(e) =>
                                    setData("mensaje", e.target.value)
                                }
                                required
                            ></textarea>
                            <InputError
                                message={errors.mensaje}
                                className="mt-2"
                            />
                            <div className="mt-3 flex justify-end">
                                <PrimaryButton
                                    disabled={
                                        processing || !data.mensaje.trim()
                                    }
                                    className="bg-brand hover:bg-brand-dark px-6"
                                >
                                    <Send className="w-4 h-4 mr-2" />
                                    Enviar Respuesta
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Columna Lateral Técnica (30%) */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sticky top-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 border-b border-gray-100 dark:border-gray-700 pb-4">
                            Detalles del Ticket
                        </h3>

                        <div className="space-y-6">
                            {/* Estado */}
                            <div>
                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-1">
                                    Estado Actual
                                </span>

                                {/* Admin: selector completo */}
                                {isAdmin && !isLockedForever && (
                                    <select
                                        value={updateData.estado}
                                        onChange={(e) =>
                                            setUpdateData(
                                                "estado",
                                                e.target.value,
                                            )
                                        }
                                        className={clsx(
                                            "w-full text-sm font-medium border-gray-300 dark:border-gray-600 rounded-lg focus:ring-brand focus:border-brand shadow-sm cursor-pointer",
                                            updateData.estado === "Abierto" &&
                                                "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
                                            updateData.estado ===
                                                "En Progreso" &&
                                                "bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
                                            updateData.estado === "Resuelto" &&
                                                "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                                            updateData.estado === "Cerrado" &&
                                                "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
                                            updateData.estado ===
                                                "Cerrado Definitivamente" &&
                                                "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                                        )}
                                    >
                                        <option value="Abierto">Abierto</option>
                                        <option value="En Progreso">
                                            En Progreso
                                        </option>
                                        <option value="Resuelto">
                                            Resuelto
                                        </option>
                                        <option value="Cerrado">Cerrado</option>
                                        {isCurrentUserSuperAdmin && (
                                            <option value="Cerrado Definitivamente">
                                                🔒 Cerrado Definitivamente
                                            </option>
                                        )}
                                    </select>
                                )}

                                {/* Badge de estado (para usuarios no-admin) */}
                                {!isAdmin && (
                                    <span
                                        className={clsx(
                                            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border",
                                            getStatusBadge(ticket.estado),
                                        )}
                                    >
                                        {isLockedForever && (
                                            <Lock className="w-3.5 h-3.5" />
                                        )}
                                        <div className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></div>
                                        {ticket.estado}
                                    </span>
                                )}
                            </div>

                            {/* Prioridad */}
                            <div>
                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-1">
                                    Nivel de Prioridad
                                </span>
                                <span
                                    className={clsx(
                                        "inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider border border-transparent",
                                        getPriorityBadge(ticket.prioridad),
                                    )}
                                >
                                    <ShieldAlert className="w-4 h-4 mr-1.5 opacity-70" />
                                    {ticket.prioridad}
                                </span>
                            </div>

                            {/* Reportado Por */}
                            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-2">
                                    Reportado Por
                                </span>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center text-brand">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {ticket.solicitante?.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {ticket.solicitante?.email}
                                        </p>
                                        {ticket.solicitante?.id !==
                                            ticket.created_by_id && (
                                            <p className="text-[10px] text-gray-400 mt-0.5">
                                                Registrado por:{" "}
                                                {ticket.registrador?.name}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Técnico Asignado */}
                            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-2">
                                    Técnico Asignado
                                </span>
                                {isAdmin && !isLockedForever ? (
                                    <select
                                        value={updateData.tecnico_id}
                                        onChange={(e) =>
                                            setUpdateData(
                                                "tecnico_id",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full text-sm font-medium bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 dark:text-white rounded-lg focus:ring-brand focus:border-brand shadow-sm cursor-pointer"
                                    >
                                        <option value="">Sin Asignar</option>
                                        {tecnicos.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.name}
                                            </option>
                                        ))}
                                    </select>
                                ) : ticket.tecnico ? (
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 flex items-center justify-center">
                                            <CheckCircle className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                {ticket.tecnico.name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                Soporte Técnico GTI
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 text-center">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            Ningún técnico ha tomado este caso
                                            aún.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* ========== ACCIONES DE ESTADO ========== */}

                            {/* Admin: botón Guardar Cambios */}
                            {isAdmin && !isLockedForever && (
                                <div className="pt-2">
                                    <PrimaryButton
                                        onClick={submitUpdate}
                                        disabled={updating}
                                        className="w-full justify-center bg-brand hover:bg-brand-dark"
                                    >
                                        {updating
                                            ? "Guardando..."
                                            : "Guardar Cambios"}
                                    </PrimaryButton>
                                </div>
                            )}

                            {/* Técnico: controles progresivos de estado + wizard de cierre */}
                            {isCurrentUserTecnico &&
                                !isAdmin &&
                                !isLockedForever && (
                                    <div className="pt-2 space-y-2">
                                        {/* Botones de estado progresivo */}
                                        {ticket.estado === "Abierto" && (
                                            <button
                                                onClick={() => {
                                                    router.put(
                                                        route(
                                                            "tickets.update",
                                                            ticket.id,
                                                        ),
                                                        {
                                                            estado: "En Progreso",
                                                            tecnico_id:
                                                                updateData.tecnico_id ||
                                                                ticket.tecnico_id,
                                                        },
                                                        {
                                                            preserveScroll: true,
                                                        },
                                                    );
                                                }}
                                                disabled={updating}
                                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors shadow-sm"
                                            >
                                                <PlayCircle className="w-4 h-4" />
                                                {updating
                                                    ? "Actualizando..."
                                                    : "Tomar Caso (En Progreso)"}
                                            </button>
                                        )}
                                        {ticket.estado === "En Progreso" && (
                                            <button
                                                onClick={() =>
                                                    setIsCloseModalOpen(true)
                                                }
                                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-colors shadow-sm"
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                                Marcar como Resuelto
                                            </button>
                                        )}
                                        {ticket.estado === "Cerrado" && (
                                            <p className="text-sm text-center text-emerald-600 dark:text-emerald-400 font-medium py-2 flex items-center justify-center gap-2">
                                                <CheckCircle className="w-4 h-4" />
                                                Ticket cerrado correctamente
                                            </p>
                                        )}
                                    </div>
                                )}

                            {/* Usuario solicitante: botón Reabrir (solo si está Cerrado, no Definitivamente) */}
                            {isOwner &&
                                !isAdmin &&
                                !isCurrentUserTecnico &&
                                ticket.estado === "Cerrado" && (
                                    <div className="pt-2">
                                        <button
                                            onClick={() => {
                                                router.put(
                                                    route(
                                                        "tickets.update",
                                                        ticket.id,
                                                    ),
                                                    {
                                                        estado: "Abierto",
                                                        tecnico_id:
                                                            updateData.tecnico_id ||
                                                            ticket.tecnico_id,
                                                    },
                                                    {
                                                        preserveScroll: true,
                                                    },
                                                );
                                            }}
                                            disabled={updating}
                                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors shadow-sm"
                                        >
                                            <RotateCcw className="w-4 h-4" />
                                            {updating
                                                ? "Reabriendo..."
                                                : "Reabrir Ticket"}
                                        </button>
                                    </div>
                                )}

                            {/* Mensaje cuando está bloqueado definitivamente */}
                            {isLockedForever && (
                                <div className="pt-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-xl p-4 flex items-start gap-3">
                                    <Lock className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                                            Ticket Bloqueado
                                        </p>
                                        <p className="text-xs text-red-600 dark:text-red-500 mt-1">
                                            Este ticket ha sido cerrado
                                            definitivamente por un administrador
                                            y no puede modificarse.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <CloseModal
                show={isCloseModalOpen}
                onClose={() => setIsCloseModalOpen(false)}
                ticket={ticket}
                equipos={equipos}
            />
        </DashboardLayout>
    );
}
