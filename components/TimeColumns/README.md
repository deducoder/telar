# TimeColumns

Base de los campos de hora: dos columnas, hora y minuto, donde lo que queda en la banda del centro es lo elegido. La usa `TimePicker`; el producto usa esa pieza y no esta.

## Import

```js
import TimeColumns from "@deducoder/telar/components/TimeColumns.svelte";
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | | la hora elegida, `HH:MM`; sin ella las columnas están en la hora actual y nada está elegido |
| `min` | `string` | | la primera hora que se puede elegir, `HH:MM` |
| `max` | `string` | | la última hora que se puede elegir, `HH:MM`; antes de `min`, el horario cruza la medianoche |
| `step` | `number` | obligatorio | cada cuántos minutos se puede elegir |
| `hourCycle` | `12 \| 24` | obligatorio | con 12, la hora lleva su am o pm |
| `hourLabel` | `string` | obligatorio | el nombre de la columna de la hora |
| `minuteLabel` | `string` | obligatorio | el nombre de la columna de los minutos |

## Events

| Event | Signature | Description |
|---|---|---|
| `onpick` | `(time: string) => void` | cambió lo que está en la banda, también mientras una columna se desliza; `HH:MM` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/times`: lee, escribe y limita una hora

## Tests

| File | Description |
|---|---|
| `tests/TimeColumns.svelte.test.ts` | lo que oye un lector de pantalla y qué horas y minutos se ofrecen (jsdom) |
| `tests/TimeColumns.browser.test.ts` | las cinco filas de cada columna y sus medidas, y que al deslizar una se detenga en una fila completa y dé en cada momento lo que está en la banda; que un número que se toca vaya a la banda y se quede en ella, también si la columna se acababa de detener; que lo que se desliza se quede elegido aunque el navegador avise tarde, que la rueda y las flechas muevan una sola fila, que los minutos que pasan de su hora lleven la hora con ellos, que después de la última hora siga la primera, que los minutos no pasen de `min` ni de `max`, también si el horario cruza la medianoche, y el anillo de la columna que tiene el foco |
