# DesktopShell

Marco de una pantalla de escritorio, desde 1024 de ancho: navegación, bloque principal y panel lateral opcional. Una pantalla que también va en teléfono usa `AppShell`: se escribe una vez y el CSS elige el marco por el ancho, de modo que el servidor ya manda el escritorio desde 1024 y el teléfono abajo, sin esperar a JavaScript y sin parpadear; elegir entre `DesktopShell` y `TabScreen` con `matchMedia` hace que el primer dibujo sea siempre el de teléfono.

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
