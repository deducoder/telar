# Stepper

Control para subir o bajar un número, en sus variantes normal, chica y de campo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `number` | obligatorio | enlazable |
| `min` | `number` | `1` | |
| `max` | `number` | `Infinity` | |
| `step` | `number` | `1` | |
| `values` | `number[]` | | |
| `variant` | `'default' \| 'small' \| 'field'` | `'default'` | |
| `decreaseLabel` | `string` | obligatorio | |
| `increaseLabel` | `string` | obligatorio | |
| `removeLabel` | `string` | `'Quitar'` | |
| `maxText` | `string` | `''` | |
| `label` | `string` | `''` | |
| `rangeText` | `string` | `''` | |
| `name` | `string` | | |

## Events

| Evento | Firma |
|---|---|
| `onremove` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Stepper.svelte.test.ts` | las variantes, los límites, los pasos y el envío sin script (jsdom) |
| `tests/Stepper.browser.test.ts` | la variante chica que empieza en 0 dentro de un renglón |
