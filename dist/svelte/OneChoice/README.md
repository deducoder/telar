# OneChoice

Selección de una opción: con seis o menos, filas de un grupo con el círculo a la derecha y, con más, una fila con la elegida que abre una hoja con las mismas filas. Es la pareja de `MultiChoice` para una sola opción. Deprecado: usa `Choice`; se quita en v0.16.0.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | |
| `value` | `string \| undefined` | obligatorio | enlazable |
| `label` | `string` | obligatorio | |
| `placeholder` | `string` | obligatorio | |
| `doneLabel` | `string` | obligatorio | |
| `closeLabel` | `string` | obligatorio | |
| `section` | `boolean` | `true` | |

## Events

| Evento | Firma |
|---|---|
| `onchange` | `(value: string) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso de que se quita
- `Sheet`: la selección cuando hay más de seis opciones

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/OneChoice.svelte.test.ts` | las dos formas según cuántas opciones hay, una sola elegida, el valor que da y el aviso de que se quita (jsdom) |
| `tests/OneChoice.browser.test.ts` | sus filas de un grupo con el círculo a la derecha, el toque en toda la fila, la misma forma que una fila de varias opciones, la segunda línea, la opción apagada, el anillo de foco en la fila y su sección con más de seis |
