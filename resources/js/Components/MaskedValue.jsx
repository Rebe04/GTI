import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const maskValue = (value, visibleChars) => {
    if (value.length <= visibleChars) {
        return "X".repeat(value.length);
    }
    // Conserva guiones y espacios para mantener legible el formato de la clave.
    const hidden = value.slice(0, -visibleChars).replace(/[^\s-]/g, "X");
    return hidden + value.slice(-visibleChars);
};

export default function MaskedValue({ value, visibleChars = 4 }) {
    const [revealed, setRevealed] = useState(false);

    if (!value) {
        return (
            <span className="text-gray-400 dark:text-gray-500 italic text-xs">
                Sin registrar
            </span>
        );
    }

    return (
        <div className="flex items-center gap-2">
            <span className="font-mono text-gray-700 dark:text-gray-300">
                {revealed ? value : maskValue(value, visibleChars)}
            </span>
            <button
                type="button"
                onClick={() => setRevealed(!revealed)}
                className="p-1 text-gray-400 hover:text-brand hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                title={revealed ? "Ocultar valor" : "Mostrar valor"}
                aria-label={revealed ? "Ocultar valor" : "Mostrar valor"}
            >
                {revealed ? (
                    <EyeOff className="w-4 h-4" />
                ) : (
                    <Eye className="w-4 h-4" />
                )}
            </button>
        </div>
    );
}
