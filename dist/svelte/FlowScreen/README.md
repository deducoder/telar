# FlowScreen

Pantalla de un flujo en tres zonas fijas, para que el título y la acción principal no se muevan entre variantes.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `line` | `'high' \| 'mid' \| 'short'` | `'high'` | |

## Snippets

| Snippet | |
|---|---|
| `back` | opcional |
| `help` | opcional |
| `children` | obligatorio |
| `action` | obligatorio |
| `textAction` | opcional |
| `foot` | opcional |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/FlowScreen.svelte.test.ts` | las zonas, la línea del título y el estado con teclado (jsdom) |
| `tests/FlowScreen.browser.test.ts` | las posiciones en pantalla y la elevación de la zona inferior |
