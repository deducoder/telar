# Stepper

Control para subir o bajar un número, en sus variantes normal, chica y de campo. El chico cambia el menos por el bote de basura en su mínimo solo si recibe `onremove`; sin él, el menos se apaga como en el normal.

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
| `removeLabel` | `string` | `'Quitar'` | solo con `onremove` |
| `maxText` | `string` | `''` | |
| `label` | `string` | `''` | se dibuja sobre el control; en el chico solo lo oye un lector de pantalla |
| `rangeText` | `string` | `''` | sale en el máximo y, como error, con un número fuera del rango |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `error` | `string` | | sale de inmediato |
| `checking` | `string` | | |
| `success` | `string` | | se quita al cambiar el número |
| `name` | `string` | | |

## Events

| Evento | Firma |
|---|---|
| `onremove` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/range-box`: en una caja de `RangeField`, dónde paran sus botones, si está apagado y qué dice de un número que no toma
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Stepper.svelte.test.ts` | las variantes, los límites (con y sin acción de quitar), los pasos, su nombre, su ayuda y sus respuestas como en `Field`, y el envío sin script (jsdom) |
| `tests/Stepper.browser.test.ts` | la variante chica que empieza en 0 dentro de un renglón, el envío con Enter, y dónde van su nombre y su respuesta |
