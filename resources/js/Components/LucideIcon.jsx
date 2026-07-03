import React from "react";
import {
    BookOpen,
    Network,
    Printer,
    Code2,
    Cpu,
    Mail,
    Monitor,
    Server,
    Shield,
    Database,
    Globe,
    Wifi,
    Settings,
    HardDrive,
    Laptop,
    Smartphone,
    Headphones,
    FileText,
    Lock,
    Package,
    Zap,
    AlertTriangle,
    Clock,
    Folder,
    Tag,
    Wrench,
    Bug,
    Star,
    Key,
    Terminal,
    Cloud,
} from "lucide-react";

/**
 * All icons available for category selection.
 * The key is the string stored in the DB (e.g. 'Network').
 */
export const AVAILABLE_ICONS = {
    BookOpen,
    Network,
    Printer,
    Code2,
    Cpu,
    Mail,
    Monitor,
    Server,
    Shield,
    Database,
    Globe,
    Wifi,
    Settings,
    HardDrive,
    Laptop,
    Smartphone,
    Headphones,
    FileText,
    Lock,
    Package,
    Zap,
    AlertTriangle,
    Clock,
    Folder,
    Tag,
    Wrench,
    Bug,
    Star,
    Key,
    Terminal,
    Cloud,
};

/**
 * Renders a Lucide icon by string name. Falls back to BookOpen if unknown.
 */
export default function LucideIcon({ name, className }) {
    const Icon = AVAILABLE_ICONS[name] ?? BookOpen;
    return <Icon className={className} />;
}
