# RangeField

Dos campos para un inicio y un final, con un solo error cuando el final va antes del inicio. Un final igual al inicio es válido; cualquier otra regla la valida el producto y la marca con `invalid`, que pone los dos campos en rojo con su mensaje debajo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `start` | `string` | `''` | enlazable |
| `end` | `string` | `''` | enlazable |
| `startLabel` | `string` | obligatorio | |
| `endLabel` | `string` | obligatorio | |
| `separator` | `string` | obligatorio | |
| `error` | `string` | obligatorio | |
| `submitted` | `boolean` | `false` | |
| `invalid` | `string` | | |
| `startName` | `string` | | |
| `endName` | `string` | | |
| `type` | `HTMLInputAttributes['type']` | `'text'` | |

## Snippets

| Snippet | |
|---|---|
| `icon` | opcional |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/RangeField.svelte.test.ts` | los dos campos, cuándo aparece o se quita el error y que viajan con su formulario (jsdom) |
| `tests/RangeField.server.test.ts` | dibujado en el servidor, el inicio y el final llevan su nombre y su valor, para enviarse sin JavaScript, y el error del producto ya marcado |
| `tests/RangeField.browser.test.ts` | a 320 px, la hora de un campo sin ícono se ve completa y uno con ícono conserva su espacio (navegador real) |
