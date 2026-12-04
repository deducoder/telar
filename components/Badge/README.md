# Badge

Insignia de estado: con un `status` lleva el símbolo de ese estado en contorno y su tono; compacta, es solo el símbolo; sin relleno (`plain`), símbolo y nombre en la línea de detalle.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `status` | `Status` | | |
| `tone` | `'neutral' \| 'accent' \| 'draft'` | `'neutral'` | |
| `compact` | `boolean` | `false` | |
| `plain` | `boolean` | `false` | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/status`: guarda los ocho estados con su tono y su trazado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Badge.svelte.test.ts` | el símbolo y el tono de cada estado, la insignia sin icono, el nombre accesible de la compacta y la clase de la que no lleva relleno (jsdom) |
| `tests/Badge.browser.test.ts` | el tamaño y el tono de la compacta y su lugar en una fila, y la insignia sin relleno: su tono, su altura, su contraste AA en claro y en oscuro y su lugar en la línea de detalle de una fila |
