# FlowScreen

Pantalla de un flujo en tres zonas fijas, para que el título y la acción principal no se muevan entre variantes.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `line` | `'high' \| 'mid' \| 'short'` | `'high'` | |
| `title` | `string` | | texto del producto |
| `subtitle` | `string` | | texto del producto; solo con `title` |

## Snippets

| Snippet | |
|---|---|
| `back` | opcional |
| `help` | opcional |
| `notice` | opcional; el aviso del producto bajo el título, solo con `title` |
| `children` | obligatorio |
| `action` | obligatorio |
| `textAction` | opcional |
| `foot` | opcional |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/FlowScreen.svelte.test.ts` | las zonas, la línea del título, la cabecera con título, frase y aviso, y el estado con teclado (jsdom) |
| `tests/FlowScreen.server.test.ts` | la cabecera con título y frase, solo con título, con aviso y sin título, dibujada en el servidor |
| `tests/FlowScreen.browser.test.ts` | las posiciones en pantalla, el enlace bajo el último campo a 8 y del ancho de su texto, con los campos sueltos o dentro de un `<form>`, la cabecera en la línea con su letra y sus medidas (también escrita con `t-flow-head` y `t-flow-notice`), el aviso 8 bajo el título o la frase con su propia letra, la acción al pie de una pantalla donde el contenido cabe y debajo de uno que no cabe, sin taparlo, y en su lugar cuando el teclado sube el contenido |
