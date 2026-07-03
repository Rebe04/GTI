<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;

/**
 * Sanitizador de HTML enriquecido con allowlist estricta.
 *
 * Pensado para el contenido del editor TipTap (StarterKit) de la Base de
 * Conocimiento. Preserva el formato de texto seguro y elimina cualquier
 * vector de XSS almacenado (scripts, atributos on*, javascript:, iframes, etc.)
 * incluso si el HTML llega por un POST directo saltándose el editor.
 *
 * Estrategia: se parsea con DOMDocument, se recorre el árbol y
 *   - las etiquetas peligrosas (script/style/iframe...) se eliminan con su contenido,
 *   - las etiquetas no permitidas se "desenvuelven" (se conserva solo su texto),
 *   - las etiquetas permitidas se conservan pero SIN ningún atributo.
 */
class HtmlSanitizer
{
    /** Etiquetas de formato permitidas (juego que emite TipTap StarterKit). */
    private const ALLOWED_TAGS = [
        'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'hr',
    ];

    /** Etiquetas que se eliminan junto con TODO su contenido. */
    private const DROP_WITH_CONTENT = [
        'script', 'style', 'iframe', 'object', 'embed', 'form',
        'svg', 'math', 'noscript', 'template', 'link', 'meta', 'base',
    ];

    public static function clean(?string $html): string
    {
        $html = trim((string) $html);

        if ($html === '') {
            return '';
        }

        $dom = new DOMDocument('1.0', 'UTF-8');

        // Evita que warnings de HTML5 rompan la ejecución.
        $previous = libxml_use_internal_errors(true);

        // El prefijo fuerza UTF-8; los flags evitan que se añadan <html>/<body>/DOCTYPE.
        $dom->loadHTML(
            '<?xml encoding="UTF-8"><div id="__root__">' . $html . '</div>',
            LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD
        );

        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        $root = $dom->getElementById('__root__');

        if (! $root) {
            return '';
        }

        self::sanitizeChildren($root);

        // Serializa solo el contenido interno del contenedor raíz.
        $out = '';
        foreach (iterator_to_array($root->childNodes) as $child) {
            $out .= $dom->saveHTML($child);
        }

        return trim($out);
    }

    private static function sanitizeChildren(DOMNode $node): void
    {
        // Copia estática: vamos a modificar la lista de hijos durante el recorrido.
        foreach (iterator_to_array($node->childNodes) as $child) {
            self::sanitizeNode($child);
        }
    }

    private static function sanitizeNode(DOMNode $node): void
    {
        // Nodos de texto: se conservan tal cual (DOMDocument escapa al serializar).
        if (! $node instanceof DOMElement) {
            if ($node->nodeType === XML_COMMENT_NODE) {
                $node->parentNode?->removeChild($node);
            }

            return;
        }

        $tag = strtolower($node->nodeName);

        if (in_array($tag, self::DROP_WITH_CONTENT, true)) {
            $node->parentNode?->removeChild($node);

            return;
        }

        if (! in_array($tag, self::ALLOWED_TAGS, true)) {
            // Etiqueta no permitida: la desenvolvemos conservando su contenido.
            self::sanitizeChildren($node);
            self::unwrap($node);

            return;
        }

        // Etiqueta permitida: eliminamos TODOS los atributos (on*, style, href js:, etc.).
        if ($node->hasAttributes()) {
            foreach (iterator_to_array($node->attributes) as $attr) {
                $node->removeAttribute($attr->nodeName);
            }
        }

        self::sanitizeChildren($node);
    }

    /** Reemplaza un elemento por sus hijos (conserva el texto, quita la etiqueta). */
    private static function unwrap(DOMElement $node): void
    {
        $parent = $node->parentNode;

        if (! $parent) {
            return;
        }

        while ($node->firstChild) {
            $parent->insertBefore($node->firstChild, $node);
        }

        $parent->removeChild($node);
    }
}
