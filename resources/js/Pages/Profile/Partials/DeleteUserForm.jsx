import DangerButton from "@/Components/DangerButton";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import Modal from "@/Components/Modal";
import SecondaryButton from "@/Components/SecondaryButton";
import TextInput from "@/Components/TextInput";
import { useForm } from "@inertiajs/react";
import { useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";

export default function DeleteUserForm({ className = "" }) {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const passwordInput = useRef();

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: "",
    });

    const confirmUserDeletion = () => setConfirmingUserDeletion(true);

    const deleteUser = (e) => {
        e.preventDefault();
        destroy(route("profile.destroy"), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);
        clearErrors();
        reset();
    };

    return (
        <section className={`space-y-4 ${className}`}>
            <p className="text-sm text-gray-600 dark:text-gray-400">
                Una vez eliminada tu cuenta, todos tus datos serán borrados
                permanentemente. Asegúrate de descargar cualquier información
                que desees conservar antes de continuar.
            </p>

            <DangerButton
                onClick={confirmUserDeletion}
                className="rounded-xl px-6 py-2.5"
            >
                Eliminar mi cuenta
            </DangerButton>

            <Modal show={confirmingUserDeletion} onClose={closeModal}>
                <form onSubmit={deleteUser} className="p-8">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/30">
                            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                        </div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            ¿Eliminar cuenta definitivamente?
                        </h2>
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                        Esta acción no se puede deshacer. Toda tu información
                        será eliminada. Ingresa tu contraseña para confirmar.
                    </p>

                    <div>
                        <InputLabel
                            htmlFor="password"
                            value="Contraseña"
                            className="dark:text-gray-300 font-semibold mb-1"
                        />
                        <TextInput
                            id="password"
                            type="password"
                            name="password"
                            ref={passwordInput}
                            value={data.password}
                            onChange={(e) =>
                                setData("password", e.target.value)
                            }
                            className="mt-1 block w-full rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-red-500 focus:border-red-500"
                            isFocused
                            placeholder="Ingresa tu contraseña"
                        />
                        <InputError
                            message={errors.password}
                            className="mt-2"
                        />
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <SecondaryButton
                            onClick={closeModal}
                            className="rounded-xl px-5 py-2.5"
                        >
                            Cancelar
                        </SecondaryButton>
                        <DangerButton
                            className="rounded-xl px-6 py-2.5"
                            disabled={processing}
                        >
                            {processing
                                ? "Eliminando..."
                                : "Sí, eliminar mi cuenta"}
                        </DangerButton>
                    </div>
                </form>
            </Modal>
        </section>
    );
}
