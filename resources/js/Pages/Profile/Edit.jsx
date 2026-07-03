import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, usePage } from "@inertiajs/react";
import { UserCircle, Lock, ShieldAlert } from "lucide-react";
import DeleteUserForm from "./Partials/DeleteUserForm";
import UpdatePasswordForm from "./Partials/UpdatePasswordForm";
import UpdateProfileInformationForm from "./Partials/UpdateProfileInformationForm";

export default function Edit({ mustVerifyEmail, status }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const roleName = user?.roles?.[0]?.name ?? "Usuario";

    return (
        <DashboardLayout>
            <Head title="Mi Perfil" />

            {/* Page header */}
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Mi Perfil
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Gestiona tus datos personales y la seguridad de tu cuenta.
                </p>
            </div>

            {/* Avatar hero card */}
            <div className="mb-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex items-center gap-5">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-brand to-cyan-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg uppercase shrink-0">
                    {user.name.charAt(0)}
                </div>
                <div>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {user.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {user.email}
                    </p>
                    <span className="mt-1 inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-light">
                        {roleName}
                    </span>
                </div>
            </div>

            <div className="space-y-6">
                {/* Información personal */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 -translate-x-4 -translate-y-12 pointer-events-none">
                        <div className="w-64 h-64 bg-brand/5 dark:bg-brand/10 rounded-full blur-3xl"></div>
                    </div>
                    <div className="relative flex items-center gap-3 mb-6 pb-5 border-b border-gray-100 dark:border-gray-700">
                        <div className="p-2 rounded-xl bg-brand/10 dark:bg-brand/20">
                            <UserCircle className="w-5 h-5 text-brand" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                Información Personal
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Actualiza tu nombre y dirección de correo.
                            </p>
                        </div>
                    </div>
                    <UpdateProfileInformationForm
                        mustVerifyEmail={mustVerifyEmail}
                        status={status}
                        className="max-w-xl relative"
                    />
                </div>

                {/* Contraseña */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 relative overflow-hidden">
                    <div className="relative flex items-center gap-3 mb-6 pb-5 border-b border-gray-100 dark:border-gray-700">
                        <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/30">
                            <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                Actualizar Contraseña
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Usa una contraseña larga y aleatoria para
                                mantener tu cuenta segura.
                            </p>
                        </div>
                    </div>
                    <UpdatePasswordForm className="max-w-xl" />
                </div>

                {/* Eliminar cuenta */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-red-100 dark:border-red-900/40 p-8 relative overflow-hidden">
                    <div className="relative flex items-center gap-3 mb-6 pb-5 border-b border-red-100 dark:border-red-900/40">
                        <div className="p-2 rounded-xl bg-red-100 dark:bg-red-900/30">
                            <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-red-700 dark:text-red-400">
                                Zona de Peligro
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Una vez eliminada, toda la información será
                                borrada permanentemente.
                            </p>
                        </div>
                    </div>
                    <DeleteUserForm className="max-w-xl" />
                </div>
            </div>
        </DashboardLayout>
    );
}
