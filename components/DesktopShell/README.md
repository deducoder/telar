# DesktopShell

Marco de una pantalla de escritorio, desde 1024 de ancho: navegación, bloque principal y panel lateral opcional.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |

## Snippets

| Snippet | |
|---|---|
| `nav` | obligatorio |
| `actions` | opcional |
| `panel` | opcional |
| `children` | obligatorio |

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/DesktopShell.svelte.test.ts` | los bloques y el encabezado (jsdom) |
| `tests/DesktopShell.browser.test.ts` | los márgenes, la separación entre bloques y el título |
