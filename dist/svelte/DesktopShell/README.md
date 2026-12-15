# DesktopShell

Marco de una pantalla de escritorio, desde 1024 de ancho: navegación, bloque principal y panel lateral opcional.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `back` | `{ href: string; label: string }` | | la flecha atrás de una página abierta desde otra, a la izquierda del título |

## Snippets

| Snippet | |
|---|---|
| `nav` | obligatorio |
| `actions` | opcional |
| `panel` | opcional |
| `children` | obligatorio |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/DesktopShell.svelte.test.ts` | los bloques y el encabezado, con y sin flecha atrás (jsdom) |
| `tests/DesktopShell.browser.test.ts` | los márgenes, la separación entre bloques, el título y la flecha atrás a su izquierda |
