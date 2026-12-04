# CodeInput

Campo para un código corto, dibujado como cajas sobre un solo input.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | `''` | enlazable |
| `length` | `number` | `4` | |
| `label` | `string` | obligatorio | |
| `accept` | `RegExp` | `/[A-Z0-9]/` | |
| `inputmode` | `'text' \| 'numeric' \| 'decimal' \| 'tel' \| 'search' \| 'email' \| 'url' \| 'none'` | `'text'` | |
| `error` | `boolean` | `false` | |
| `describedby` | `string` | | |
| `name` | `string` | | |

## Events

| Evento | Firma |
|---|---|
| `oncomplete` | `(value: string) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CodeInput.svelte.test.ts` | la escritura, el filtro de caracteres y el envío sin script (jsdom) |
