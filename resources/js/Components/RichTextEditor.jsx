import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect } from "react";
import {
    Bold,
    Italic,
    List,
    ListOrdered,
    Heading1,
    Heading2,
    Heading3,
    Quote,
    Code,
    Undo,
    Redo,
    Minus,
} from "lucide-react";

function ToolbarBtn({ onClick, active, title, disabled = false, children }) {
    return (
        <button
            type="button"
            onMouseDown={(e) => {
                e.preventDefault();
                onClick();
            }}
            title={title}
            disabled={disabled}
            className={`p-1.5 rounded-lg transition-colors disabled:opacity-30 ${
                active
                    ? "bg-brand/15 text-brand"
                    : "text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 hover:text-gray-900 dark:hover:text-white"
            }`}
        >
            {children}
        </button>
    );
}

function Divider() {
    return (
        <div className="w-px h-5 bg-gray-200 dark:bg-gray-600 mx-1 self-center" />
    );
}

export default function RichTextEditor({
    value = "",
    onChange,
    placeholder = "Escribe el contenido aquí...",
    minHeight = "min-h-[240px]",
}) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [1, 2, 3] },
            }),
            Placeholder.configure({ placeholder }),
        ],
        content: value,
        onUpdate: ({ editor }) => {
            onChange?.(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: [
                    "prose prose-sm dark:prose-invert max-w-none",
                    "focus:outline-none p-4",
                    minHeight,
                    "overflow-y-auto",
                    // Headings
                    "prose-headings:font-bold prose-headings:text-gray-900 dark:prose-headings:text-white",
                    "prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg",
                    // Body text
                    "prose-p:text-gray-700 dark:prose-p:text-gray-300 prose-p:my-1",
                    // Lists
                    "prose-ul:list-disc prose-ol:list-decimal",
                    "prose-li:text-gray-700 dark:prose-li:text-gray-300",
                    // Code
                    "prose-code:bg-gray-100 dark:prose-code:bg-gray-700 prose-code:rounded prose-code:px-1",
                    "prose-pre:bg-gray-900 dark:prose-pre:bg-black prose-pre:rounded-xl prose-pre:text-green-400",
                    // Blockquote
                    "prose-blockquote:border-l-brand prose-blockquote:text-gray-600 dark:prose-blockquote:text-gray-400",
                    // Link
                    "prose-a:text-brand hover:prose-a:underline",
                ].join(" "),
            },
        },
    });

    // Sync when value changes from outside (modal opens with new content)
    useEffect(() => {
        if (!editor) return;
        // Compare text content to avoid infinite loops from HTML normalization diffs
        const incoming = value || "";
        if (editor.getHTML() !== incoming) {
            editor.commands.setContent(incoming, false);
        }
    }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!editor) return null;

    return (
        <div className="border border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden bg-white dark:bg-gray-800 focus-within:ring-2 focus-within:ring-brand focus-within:border-brand transition-shadow">
            {/* ── Toolbar ─────────────────────────────── */}
            <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/60">
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    active={editor.isActive("bold")}
                    title="Negrita (Ctrl+B)"
                >
                    <Bold className="w-4 h-4" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    active={editor.isActive("italic")}
                    title="Cursiva (Ctrl+I)"
                >
                    <Italic className="w-4 h-4" />
                </ToolbarBtn>

                <Divider />

                <ToolbarBtn
                    onClick={() =>
                        editor.chain().focus().toggleHeading({ level: 1 }).run()
                    }
                    active={editor.isActive("heading", { level: 1 })}
                    title="Título H1"
                >
                    <Heading1 className="w-4 h-4" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() =>
                        editor.chain().focus().toggleHeading({ level: 2 }).run()
                    }
                    active={editor.isActive("heading", { level: 2 })}
                    title="Título H2"
                >
                    <Heading2 className="w-4 h-4" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() =>
                        editor.chain().focus().toggleHeading({ level: 3 }).run()
                    }
                    active={editor.isActive("heading", { level: 3 })}
                    title="Título H3"
                >
                    <Heading3 className="w-4 h-4" />
                </ToolbarBtn>

                <Divider />

                <ToolbarBtn
                    onClick={() =>
                        editor.chain().focus().toggleBulletList().run()
                    }
                    active={editor.isActive("bulletList")}
                    title="Lista de viñetas"
                >
                    <List className="w-4 h-4" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() =>
                        editor.chain().focus().toggleOrderedList().run()
                    }
                    active={editor.isActive("orderedList")}
                    title="Lista numerada"
                >
                    <ListOrdered className="w-4 h-4" />
                </ToolbarBtn>

                <Divider />

                <ToolbarBtn
                    onClick={() =>
                        editor.chain().focus().toggleBlockquote().run()
                    }
                    active={editor.isActive("blockquote")}
                    title="Cita"
                >
                    <Quote className="w-4 h-4" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() =>
                        editor.chain().focus().toggleCodeBlock().run()
                    }
                    active={editor.isActive("codeBlock")}
                    title="Bloque de código"
                >
                    <Code className="w-4 h-4" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() =>
                        editor.chain().focus().setHorizontalRule().run()
                    }
                    active={false}
                    title="Línea divisoria"
                >
                    <Minus className="w-4 h-4" />
                </ToolbarBtn>

                <Divider />

                <ToolbarBtn
                    onClick={() => editor.chain().focus().undo().run()}
                    active={false}
                    disabled={!editor.can().undo()}
                    title="Deshacer (Ctrl+Z)"
                >
                    <Undo className="w-4 h-4" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() => editor.chain().focus().redo().run()}
                    active={false}
                    disabled={!editor.can().redo()}
                    title="Rehacer (Ctrl+Y)"
                >
                    <Redo className="w-4 h-4" />
                </ToolbarBtn>
            </div>

            {/* ── Editor Area ────────────────────────── */}
            <EditorContent editor={editor} />
        </div>
    );
}
