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

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/FlowScreen.svelte.test.ts` | las zonas, la línea del título y el estado con teclado (jsdom) |
| `tests/FlowScreen.browser.test.ts` | las posiciones en pantalla y la elevación de la zona inferior |
