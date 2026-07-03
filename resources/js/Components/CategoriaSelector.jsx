import React from "react";
import {
    Listbox,
    ListboxButton,
    ListboxOptions,
    ListboxOption,
} from "@headlessui/react";
import { ChevronsUpDown } from "lucide-react";
import LucideIcon from "@/Components/LucideIcon";

/**
 * Cycling colour palette used to visually distinguish categories.
 * Color is determined by (category.id - 1) % PALETTE.length.
 */
export const PALETTE = [
    {
        color: "text-blue-500",
        bg: "bg-blue-50 dark:bg-blue-900/20",
        border: "border-blue-100 dark:border-blue-800/40",
    },
    {
        color: "text-green-500",
        bg: "bg-green-50 dark:bg-green-900/20",
        border: "border-green-100 dark:border-green-800/40",
    },
    {
        color: "text-purple-500",
        bg: "bg-purple-50 dark:bg-purple-900/20",
        border: "border-purple-100 dark:border-purple-800/40",
    },
    {
        color: "text-orange-500",
        bg: "bg-orange-50 dark:bg-orange-900/20",
        border: "border-orange-100 dark:border-orange-800/40",
    },
    {
        color: "text-red-500",
        bg: "bg-red-50 dark:bg-red-900/20",
        border: "border-red-100 dark:border-red-800/40",
    },
    {
        color: "text-teal-500",
        bg: "bg-teal-50 dark:bg-teal-900/20",
        border: "border-teal-100 dark:border-teal-800/40",
    },
    {
        color: "text-indigo-500",
        bg: "bg-indigo-50 dark:bg-indigo-900/20",
        border: "border-indigo-100 dark:border-indigo-800/40",
    },
    {
        color: "text-pink-500",
        bg: "bg-pink-50 dark:bg-pink-900/20",
        border: "border-pink-100 dark:border-pink-800/40",
    },
];

export function getPalette(categoryId) {
    if (!categoryId) return PALETTE[0];
    return PALETTE[
        (((categoryId - 1) % PALETTE.length) + PALETTE.length) % PALETTE.length
    ];
}

/**
 * Headless UI Listbox that shows a category's icon + name.
 * @param {Array}    categorias  - Array of { id, nombre, icono }
 * @param {number}   value       - Currently selected category id
 * @param {Function} onChange    - Callback receiving the new category id
 */
export default function CategoriaSelector({ categorias, value, onChange }) {
    const selected = categorias.find((c) => c.id === value) ?? null;
    const palette = selected ? getPalette(selected.id) : PALETTE[0];

    return (
        <Listbox value={value} onChange={onChange}>
            <div className="relative">
                <ListboxButton className="relative w-full flex items-center gap-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 py-2.5 pl-3 pr-10 text-sm text-left text-gray-900 dark:text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-brand cursor-pointer">
                    {selected ? (
                        <>
                            <span
                                className={`flex-shrink-0 p-1 rounded-md ${palette.bg}`}
                            >
                                <LucideIcon
                                    name={selected.icono}
                                    className={`w-3.5 h-3.5 ${palette.color}`}
                                />
                            </span>
                            <span className="flex-1">{selected.nombre}</span>
                        </>
                    ) : (
                        <span className="text-gray-400 flex-1">
                            Seleccionar categoría...
                        </span>
                    )}
                    <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </ListboxButton>

                <ListboxOptions className="absolute z-20 mt-1 w-full overflow-auto rounded-xl bg-white dark:bg-gray-800 py-1 shadow-xl ring-1 ring-black/5 dark:ring-white/10 max-h-52 focus:outline-none text-sm">
                    {categorias.map((cat) => {
                        const pal = getPalette(cat.id);
                        return (
                            <ListboxOption
                                key={cat.id}
                                value={cat.id}
                                className={({ focus, selected }) =>
                                    `flex items-center gap-2 px-3 py-2.5 cursor-pointer transition-colors ${
                                        focus ? "bg-brand/10" : ""
                                    } ${
                                        selected
                                            ? "font-semibold text-brand"
                                            : "text-gray-900 dark:text-white"
                                    }`
                                }
                            >
                                <span
                                    className={`flex-shrink-0 p-1 rounded-md ${pal.bg}`}
                                >
                                    <LucideIcon
                                        name={cat.icono}
                                        className={`w-3.5 h-3.5 ${pal.color}`}
                                    />
                                </span>
                                {cat.nombre}
                            </ListboxOption>
                        );
                    })}
                </ListboxOptions>
            </div>
        </Listbox>
    );
}
