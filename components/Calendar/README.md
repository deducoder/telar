# Calendar

Base de los campos de fecha: un mes con su título, sus flechas y sus días. La usa `DatePicker`; el producto usa esa pieza y no esta.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string \| null` | | el día elegido, `YYYY-MM-DD` |
| `locale` | `string` | obligatorio | el idioma de los nombres de los meses y los días |

## Events

| Evento | Firma | |
|---|---|---|
| `onpick` | `(day: string) => void` | se tocó un día, también uno del mes de al lado |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/dates`: cuenta días y meses sobre el texto `YYYY-MM-DD` y los escribe en un idioma

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Calendar.svelte.test.ts` | las seis semanas de un mes, desde el lunes, y cómo se lee cada día (jsdom) |
| `tests/Calendar.browser.test.ts` | el gris de los días del mes de al lado y las medidas |
