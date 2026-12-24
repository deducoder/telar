# CodeBlock

Bloque de código de un ejemplo, con pestañas de Svelte y HTML, números de línea, sintaxis pintada y copiar. Es para sitios de documentación.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `svelte` | `string` | | |
| `html` | `string` | | |
| `file` | `string` | obligatorio | |
| `kind` | `string` | | |
| `label` | `string` | obligatorio | |
| `copyLabel` | `string` | obligatorio | |
| `copiedLabel` | `string` | obligatorio | |
| `compact` | `boolean` | `false` | |
| `tab` | `Version` | `'svelte'` | enlazable |

## Events

| Evento | Firma |
|---|---|
| `oncopy` | `(code: string, tab: Version) => void` |
| `oncopyerror` | `(code: string, tab: Version) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `code-highlight`: separa el código en tokens para pintar su sintaxis
- `shared/clipboard`: copia un texto con el portapapeles y, si el navegador no lo deja, con el comando viejo

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CodeBlock.svelte.test.ts` | la cabecera, las pestañas, el teclado y copiar (jsdom) |
| `tests/code-highlight.test.ts` | los tokens de sintaxis que salen del código |
| `tests/CodeBlock.browser.test.ts` | su dibujo en claro y oscuro, también con una sola versión |
