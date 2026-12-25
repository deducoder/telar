# Badge

Insignia de estado: con un `status` lleva el símbolo de ese estado en contorno y su tono; compacta, es solo el símbolo; sin relleno (`plain`), símbolo y nombre en la línea de detalle. Con relleno es para un texto corto: al final de la cabecera de una tarjeta, y al final o en la segunda línea de una fila, el que no cabe se corta con «…»; sin relleno, uno largo se parte en las líneas que necesite, salvo en la segunda línea de una fila fija, donde termina en «…».

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `status` | `Status` | | |
| `tone` | `'neutral' \| 'accent' \| 'draft'` | `'neutral'` | |
| `compact` | `boolean` | `false` | |
| `plain` | `boolean` | `false` | |
| `role` | `'status' \| 'timer'` | | para una insignia cuyo texto cambia mientras la persona está en la página, así un lector de pantalla lo dice: `status` para un estado que cambia solo, como abierto y cerrado; `timer` para una cuenta que corre. Una insignia que no cambia no lo lleva. La compacta sigue siendo una imagen con su nombre |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/status`: guarda los ocho estados con su tono y su trazado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Badge.svelte.test.ts` | el símbolo y el tono de cada estado, que nunca queda solo en su color, la insignia sin icono, el nombre accesible de la compacta, la clase de la que no lleva relleno y el rol de estado o de cuenta, que la compacta no toma (jsdom) |
| `tests/Badge.browser.test.ts` | el tamaño y el tono de la compacta y su lugar en una fila, que los ocho símbolos son círculos del mismo tamaño y el de en curso queda quieto, que `neutral`, `accent` y `draft` conservan su fondo, su letra y su alto, sin borde ni símbolo, en claro y en oscuro, y la insignia sin relleno: su tono, su altura, su contraste AA en claro y en oscuro y su lugar en la línea de detalle de una fila, y la insignia con rol, que se ve igual que sin él |
