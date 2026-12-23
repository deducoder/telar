# CodeInput

Campo para un código corto, dibujado como cajas sobre un solo input.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | `''` | enlazable |
| `length` | `number` | `4` | |
| `label` | `string` | obligatorio | se dibuja sobre las cajas |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `accept` | `RegExp` | `/[A-Z0-9]/` | |
| `inputmode` | `'text' \| 'numeric' \| 'decimal' \| 'tel' \| 'search' \| 'email' \| 'url' \| 'none'` | `'text'` | |
| `error` | `string \| boolean` | `false` | sale de inmediato; con `true` solo las cajas lo muestran |
| `checking` | `string` | | |
| `success` | `string` | | se quita al cambiar el código |
| `describedby` | `string` | | el `id` de un texto del producto que se lee además de la ayuda |
| `name` | `string` | | |

## Events

| Evento | Firma |
|---|---|
| `oncomplete` | `(value: string) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CodeInput.svelte.test.ts` | la escritura, el filtro de caracteres, su nombre, su ayuda y sus respuestas como en `Field`, y el envío sin script (jsdom) |
