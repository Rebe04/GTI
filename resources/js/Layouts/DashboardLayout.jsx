import React, { useState, useEffect, useRef } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import {
    LayoutDashboard,
    Monitor,
    Key,
    LifeBuoy,
    Book,
    Calendar,
    ShieldAlert,
    FileText,
    Moon,
    Sun,
    Search,
    Bell,
    Menu,
    X,
    ChevronDown,
    ChevronRight,
    LogOut,
    UserCircle,
    Layers,
} from "lucide-react";
import clsx from "clsx";

export default function DashboardLayout({ children }) {
    const {
        props: { auth, branding },
        url,
    } = usePage();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Realtime Notifications state
    const [notifications, setNotifications] = useState(
        auth.unread_notifications || [],
    );

    useEffect(() => {
        setNotifications(auth.unread_notifications || []);
    }, [auth.unread_notifications]);

    useEffect(() => {
        if (!window.Echo || !auth.user) return;

        const channel = window.Echo.private(
            `App.Models.User.${auth.user.id}`,
        ).notification((notification) => {
            // Map the raw broadcast format to match our expected format for consistency
            const newNotif = {
                id: notification.id || Date.now(),
                data: notification,
                read_at: null,
            };
            setNotifications((prev) => [newNotif, ...prev]);
        });

        return () => {
            window.Echo.leave(`App.Models.User.${auth.user.id}`);
        };
    }, [auth.user?.id]);

    // Manage expanded groups — empty by default; auto-open is derived from active routes
    const [openMenus, setOpenMenus] = useState({});

    const toggleMenu = (name) => {
        setOpenMenus((prev) => ({ ...prev, [name]: !prev[name] }));
    };

    // Reset manual opens on every Inertia navigation so groups auto-close when leaving them
    useEffect(() => {
        setOpenMenus({});
    }, [url]);

    // Dark mode state init
    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window !== "undefined") {
            return (
                document.documentElement.classList.contains("dark") ||
                localStorage.theme === "dark"
            );
        }
        return false;
    });

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add("dark");
            localStorage.theme = "dark";
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.theme = "light";
        }
    }, [darkMode]);

    const toggleDarkMode = () => setDarkMode(!darkMode);

    // Profile dropdown
    const [profileOpen, setProfileOpen] = useState(false);
    const profileRef = useRef(null);
    useEffect(() => {
        function handleClickOutside(e) {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Helpers de rol
    const userRoles = auth.user?.roles?.map((r) => r.name) || [];
    const isAdmin = userRoles.some((r) =>
        ["Admin", "SuperAdmin", "Super-Admin"].includes(r),
    );
    const isSuperAdmin = userRoles.some((r) =>
        ["SuperAdmin", "Super-Admin"].includes(r),
    );
    const isTecnico = userRoles.includes("Tecnico");
    const isUsuario = !isAdmin && !isTecnico;

    const navItems = [
        { name: "Dashboard", icon: LayoutDashboard, href: route("dashboard") },

        // Inventario — solo Admin/SuperAdmin
        ...(isAdmin
            ? [
                  {
                      name: "Inventario",
                      icon: Monitor,
                      children: [
                          {
                              name: "Equipos",
                              href: route("equipos.index"),
                              active: route().current("equipos.*"),
                          },
                          {
                              name: "Licencias",
                              href: route("licencias.index"),
                              active: route().current("licencias.*"),
                          },
                      ],
                  },
              ]
            : []),

        // Mesa de Ayuda — todos lo ven, pero con sub-items según rol
        {
            name: "Mesa de Ayuda",
            icon: LifeBuoy,
            children: [
                {
                    name: "Tickets",
                    href: route("tickets.index"),
                    active: route().current("tickets.*"),
                },
                {
                    name: "Base de Conocimiento",
                    href: route("conocimiento.index"),
                    active: route().current("conocimiento.*"),
                },
            ],
        },

        // Reportes — visible para todos con sub-items
        {
            name: "Reportes",
            icon: FileText,
            children: [
                {
                    name: "Generar Reporte",
                    href: route("reportes.index"),
                    active: route().current("reportes.index"),
                },
                {
                    name: "Validar Reporte",
                    href: route("reportes.validar"),
                    active: route().current("reportes.validar"),
                },
            ],
        },

        // Mantenimiento y Proyectos — Admin y Técnico
        ...(!isUsuario
            ? [
                  {
                      name: "Mantenimiento",
                      icon: Calendar,
                      children: [
                          {
                              name: "Mantenimientos",
                              href: route("mantenimientos.index"),
                              active: route().current("mantenimientos.*"),
                          },
                      ],
                  },
                  {
                      name: "Proyectos TI",
                      icon: Book,
                      children: [
                          {
                              name: "Todos los proyectos",
                              href: route("proyectos.index"),
                              active: route().current("proyectos.*"),
                          },
                      ],
                  },
              ]
            : []),

        // Repositorio AE — todos los autenticados
        {
            name: "Arquitectura",
            icon: Layers,
            children: [
                {
                    name: "Repositorio AE",
                    href: route("arquitectura.index"),
                    active: route().current("arquitectura.*"),
                },
            ],
        },

        // Configuración — solo Admin/SuperAdmin
        ...(isAdmin
            ? [
                  {
                      name: "Configuración",
                      icon: ShieldAlert,
                      children: [
                          {
                              name: "Personal y Accesos",
                              href: route("users.index"),
                              active: route().current("users.*"),
                          },
                          {
                              name: "Categorías KB",
                              href: route("categorias-conocimiento.index"),
                              active: route().current(
                                  "categorias-conocimiento.*",
                              ),
                          },
                          ...(isSuperAdmin
                              ? [
                                    {
                                        name: "Configuración Global",
                                        href: route("configuracion.index"),
                                        active: route().current(
                                            "configuracion.*",
                                        ),
                                    },
                                ]
                              : []),
                      ],
                  },
              ]
            : []),
    ];

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 font-sans">
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={clsx(
                    "fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-0 flex flex-col",
                    sidebarOpen ? "translate-x-0" : "-translate-x-full",
                )}
            >
                <div className="flex items-center justify-center h-16 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                    <div className="flex items-center gap-2 text-brand font-bold text-2xl tracking-tight">
                        {branding.escudo_url ? (
                            <img
                                src={branding.escudo_url}
                                alt={`Escudo de ${branding.nombre}`}
                                className="w-9 h-9 object-contain"
                            />
                        ) : (
                            <ShieldAlert className="w-8 h-8" />
                        )}
                        <span>GTI Admin</span>
                    </div>
                </div>

                <div className="overflow-y-auto flex-1 pt-6 pb-20">
                    <nav className="px-4 space-y-1">
                        {navItems.map((item, idx) => (
                            <div key={idx} className="mb-2">
                                {item.children ? (
                                    <>
                                        <button
                                            onClick={() =>
                                                toggleMenu(item.name)
                                            }
                                            className="w-full flex items-center justify-between px-4 py-3 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors font-medium outline-none"
                                        >
                                            <div className="flex items-center">
                                                <item.icon className="mr-3 h-5 w-5 text-gray-500 dark:text-gray-400" />
                                                {item.name}
                                            </div>
                                            {item.children.some(
                                                (c) => c.active,
                                            ) || openMenus[item.name] ? (
                                                <ChevronDown className="h-4 w-4 text-gray-400" />
                                            ) : (
                                                <ChevronRight className="h-4 w-4 text-gray-400" />
                                            )}
                                        </button>

                                        <div
                                            className={clsx(
                                                "overflow-hidden transition-all duration-300 ease-in-out",
                                                item.children.some(
                                                    (c) => c.active,
                                                ) || openMenus[item.name]
                                                    ? "max-h-48 opacity-100 mt-1"
                                                    : "max-h-0 opacity-0",
                                            )}
                                        >
                                            <div className="ml-12 border-l-2 border-gray-200 dark:border-gray-700 pl-1 py-1 space-y-1">
                                                {item.children.map(
                                                    (subItem, sIdx) => (
                                                        <Link
                                                            key={sIdx}
                                                            href={subItem.href}
                                                            className={clsx(
                                                                "block px-4 py-2 text-sm transition-colors rounded-lg",
                                                                subItem.active
                                                                    ? "text-brand font-bold bg-brand/10 dark:bg-brand/20"
                                                                    : "text-gray-600 dark:text-gray-400 hover:text-brand hover:bg-gray-50 dark:hover:text-brand dark:hover:bg-gray-700/50",
                                                            )}
                                                        >
                                                            {subItem.name}
                                                        </Link>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <Link
                                        href={item.href}
                                        className={clsx(
                                            "flex items-center px-4 py-3 rounded-xl transition-colors font-medium",
                                            route().current("dashboard") &&
                                                item.name === "Dashboard"
                                                ? "bg-brand text-white shadow-lg shadow-brand/30"
                                                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50",
                                        )}
                                    >
                                        <item.icon
                                            className={clsx(
                                                "mr-3 h-5 w-5",
                                                route().current("dashboard") &&
                                                    item.name === "Dashboard"
                                                    ? "text-white"
                                                    : "text-gray-500 dark:text-gray-400",
                                            )}
                                        />
                                        {item.name}
                                    </Link>
                                )}
                            </div>
                        ))}
                    </nav>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header */}
                <header className="flex-shrink-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-16 shadow-sm z-10 flex items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center">
                        <button
                            className="text-gray-500 dark:text-gray-400 focus:outline-none lg:hidden mr-4"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* Search */}
                        <div className="relative hidden md:block w-64">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                                <Search className="h-5 w-5 text-gray-400" />
                            </span>
                            <input
                                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-full text-sm placeholder-gray-500 dark:placeholder-gray-400 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand focus:border-brand transition-colors"
                                type="text"
                                placeholder="Buscar aquí..."
                            />
                        </div>

                        {/* Notifications */}
                        <div className="relative group">
                            <button className="relative p-2 text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors">
                                <Bell className="h-6 w-6" />
                                {notifications.length > 0 && (
                                    <span className="absolute top-1 right-1 flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white dark:ring-gray-800">
                                        {notifications.length}
                                    </span>
                                )}
                            </button>

                            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                                <div className="p-3 border-b border-gray-100 dark:border-gray-700">
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                                        Notificaciones
                                    </h3>
                                </div>
                                <div className="max-h-64 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">
                                            No tienes notificaciones nuevas
                                        </div>
                                    ) : (
                                        notifications.map((notif) => (
                                            <Link
                                                key={notif.id}
                                                href={route(
                                                    "notifications.read",
                                                    notif.id,
                                                )}
                                                method="post"
                                                as="button"
                                                onSuccess={() =>
                                                    (window.location.href =
                                                        notif.data.url)
                                                }
                                                className="w-full text-left block p-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-0 transition-colors"
                                            >
                                                <div className="w-1.5 h-1.5 bg-brand rounded-full absolute mt-1.5 -ml-2" />
                                                <p className="text-sm font-medium text-gray-900 dark:text-white ml-2">
                                                    {notif.data.titulo}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 ml-2 line-clamp-2">
                                                    {notif.data.mensaje}
                                                </p>
                                            </Link>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Dark Mode Toggle */}
                        <button
                            onClick={toggleDarkMode}
                            className="p-2 text-gray-400 hover:text-brand dark:hover:text-brand-light transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            {darkMode ? (
                                <Sun className="h-5 w-5" />
                            ) : (
                                <Moon className="h-5 w-5" />
                            )}
                        </button>

                        {/* Profile Dropdown */}
                        <div
                            ref={profileRef}
                            className="relative flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-700"
                        >
                            <button
                                onClick={() => setProfileOpen((o) => !o)}
                                className="flex items-center gap-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700/50 px-2 py-1.5 transition-colors focus:outline-none"
                            >
                                <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-brand to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow-md uppercase shrink-0">
                                    {auth.user.name.charAt(0)}
                                </div>
                                <div className="hidden sm:block text-left">
                                    <div className="text-sm font-medium text-gray-900 dark:text-white leading-tight">
                                        {auth.user.name}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                        {auth.user.email}
                                    </div>
                                </div>
                                <ChevronDown
                                    className={`hidden sm:block w-4 h-4 text-gray-400 transition-transform duration-200 ${profileOpen ? "rotate-180" : ""}`}
                                />
                            </button>

                            {profileOpen && (
                                <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-1 z-50">
                                    <div className="px-4 py-2.5 border-b border-gray-100 dark:border-gray-700">
                                        <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                                            {auth.user.name}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                            {auth.user.email}
                                        </p>
                                    </div>
                                    <Link
                                        href={route("profile.edit")}
                                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                                        onClick={() => setProfileOpen(false)}
                                    >
                                        <UserCircle className="w-4 h-4" />
                                        Mi Perfil
                                    </Link>
                                    <Link
                                        href={route("logout")}
                                        method="post"
                                        as="button"
                                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                        onClick={() => setProfileOpen(false)}
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Cerrar Sesión
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Main scrollable area */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
