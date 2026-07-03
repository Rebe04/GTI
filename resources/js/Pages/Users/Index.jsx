import React, { useState } from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Users, Plus, ShieldCheck, Mail, MapPin, Edit, Trash2 } from 'lucide-react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import clsx from 'clsx';

export default function Index({ users, areas, roles }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const { data, setData, post, put, delete: destroy, processing, errors, reset, clearErrors } = useForm({
        name: '',
        email: '',
        password: '',
        area_id: '',
        role: ''
    });

    const openModal = (user = null) => {
        if (user && !user.nativeEvent) {
            setEditingUser(user);
            setData({
                name: user.name,
                email: user.email,
                password: '',
                area_id: user.area_id || '',
                role: user.roles[0]?.name || ''
            });
        } else {
            setEditingUser(null);
            setData({
                name: '',
                email: '',
                password: '',
                area_id: '',
                role: roles.length > 0 ? roles[roles.length - 1].name : ''
            });
        }
        clearErrors();
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
        reset();
    };

    const submit = (e) => {
        e.preventDefault();
        if (editingUser) {
            put(route('users.update', editingUser.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('users.store'), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (user) => {
        if (confirm(`¿Estás seguro de eliminar a ${user.name}? Esta acción no se puede deshacer.`)) {
            destroy(route('users.destroy', user.id));
        }
    };

    const getRoleBadge = (roleName) => {
        if (!roleName) return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
        const name = roleName.toLowerCase();
        
        if (name.includes('super')) return 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50';
        if (name.includes('admin')) return 'bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800/50';
        if (name.includes('téc') || name.includes('tec')) return 'bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800/50';
        
        return 'bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:border-gray-600';
    };

    return (
        <DashboardLayout>
            <Head title="Gestión de Usuarios" />

            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Users className="w-6 h-6 text-brand" />
                        Directorio de Personal
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Gestión de accesos, roles y áreas de servicio.
                    </p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="inline-flex items-center px-4 py-2 bg-brand hover:bg-brand-dark transition-colors border border-transparent rounded-xl font-medium text-sm text-white shadow-md shadow-brand/20 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Registrar Usuario
                </button>
            </div>

            {/* Error alerts from layout/backend */}
            {Object.keys(errors).length > 0 && errors.message && (
                <div className="mb-6 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded-r-xl">
                    <p className="text-sm font-medium text-red-800 dark:text-red-400">{errors.message}</p>
                </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden relative">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-900/50 dark:text-gray-300">
                            <tr>
                                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Usuario</th>
                                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Contacto / Área</th>
                                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Rol de Sistema</th>
                                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow lowercase">
                                                {user.name.charAt(0)}{user.name.charAt(1)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900 dark:text-white">{user.name}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">ID: {user.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1.5">
                                            <span className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                                                <Mail className="w-3.5 h-3.5 opacity-70" /> {user.email}
                                            </span>
                                            <span className="flex items-center gap-1.5 text-xs text-brand font-medium">
                                                <MapPin className="w-3.5 h-3.5 opacity-70" /> {user.area?.nombre || 'Sin Asignar'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {user.roles.length > 0 ? (
                                            <div className="flex flex-wrap gap-1">
                                                {user.roles.map(r => (
                                                    <span key={r.id} className={clsx("inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider", getRoleBadge(r.name))}>
                                                        <ShieldCheck className="w-3 h-3" />
                                                        {r.name}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-400 italic">Sin Rol</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button 
                                                onClick={() => openModal(user)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors border border-transparent hover:border-blue-200 dark:hover:border-blue-800"
                                                title="Editar Usuario"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(user)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:hover:border-red-800"
                                                title="Eliminar Usuario"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal show={isModalOpen} onClose={closeModal} maxWidth="md">
                <form onSubmit={submit} className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                        <Users className="w-5 h-5 text-brand" />
                        {editingUser ? 'Actualizar Expediente' : 'Alta de Nuevo Personal'}
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <InputLabel htmlFor="name" value="Nombre Completo" className="dark:text-gray-300" />
                            <TextInput
                                id="name"
                                type="text"
                                name="name"
                                value={data.name}
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand rounded-xl"
                                onChange={(e) => setData('name', e.target.value)}
                                required
                            />
                            <InputError message={errors.name} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="email" value="Correo Electrónico" className="dark:text-gray-300" />
                            <TextInput
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand rounded-xl"
                                onChange={(e) => setData('email', e.target.value)}
                                required
                            />
                            <InputError message={errors.email} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="password" value={editingUser ? "Nueva Contraseña (Opcional)" : "Contraseña"} className="dark:text-gray-300" />
                            <TextInput
                                id="password"
                                type="password"
                                name="password"
                                value={data.password}
                                className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand rounded-xl"
                                onChange={(e) => setData('password', e.target.value)}
                                required={!editingUser}
                            />
                            {editingUser && <p className="text-[10px] text-gray-500 mt-1">Déjalo en blanco para conservar la actual.</p>}
                            <InputError message={errors.password} className="mt-2" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="role" value="Nivel de Acceso (Rol)" className="dark:text-gray-300" />
                                <select
                                    id="role"
                                    name="role"
                                    value={data.role}
                                    onChange={(e) => setData('role', e.target.value)}
                                    className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand py-2 px-3 rounded-xl"
                                    required
                                >
                                    <option value="">Seleccione...</option>
                                    {roles.map(r => (
                                        <option key={r.id} value={r.name}>{r.name}</option>
                                    ))}
                                </select>
                                <InputError message={errors.role} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="area_id" value="Área de Adscripción" className="dark:text-gray-300" />
                                <select
                                    id="area_id"
                                    name="area_id"
                                    value={data.area_id}
                                    onChange={(e) => setData('area_id', e.target.value)}
                                    className="mt-1 block w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 dark:text-white focus:border-brand py-2 px-3 rounded-xl"
                                >
                                    <option value="">Sin Asignar</option>
                                    {areas.map(a => (
                                        <option key={a.id} value={a.id}>{a.nombre}</option>
                                    ))}
                                </select>
                                <InputError message={errors.area_id} className="mt-2" />
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end space-x-3">
                        <SecondaryButton onClick={closeModal} disabled={processing}>
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton className="bg-brand hover:bg-brand-dark" disabled={processing}>
                            {processing ? 'Guardando...' : 'Guardar Información'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </DashboardLayout>
    );
}
