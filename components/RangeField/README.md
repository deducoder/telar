# RangeField

El campo para pedir un periodo: un inicio y un final en dos cajas, con su nombre, su ayuda y su error una sola vez para las dos. Cada caja es la pieza de su dato. Un final igual al inicio es válido; uno antes del inicio es un error en cualquier tipo. Cualquier otra regla la valida el producto y la marca con `invalid`.

## Import

```js
import RangeField from "telar/components/RangeField.svelte";
```

## Use

Textos del producto: `label`, `startLabel`, `endLabel`, `separator` y `error`.

Cada caja es la pieza de su dato, con su ícono o su signo, su formato y lo que abre: un `Field` en los números, un `DatePicker` en la fecha y un `TimePicker` en la hora. En un teléfono abren el calendario y el reloj del dispositivo; en una tableta o una computadora, los de Telar, encima del contenido y bajo su caja. En `quantity` es un `Stepper` con forma de campo, que pide los nombres de sus botones (`decreaseLabel` y `increaseLabel`): se apaga el botón que pasaría el inicio del final, o un número de `min` o `max`.

Un final antes del inicio es un error y las dos cajas quedan en rojo; un final igual al inicio es válido. El error sale al salir de la segunda caja, al salir de la primera si se cambió, o al enviar el formulario. Un periodo de horas no cruza la medianoche: de 18:00 a 02:00 es un error. Con `min` y `max`, un valor fuera del límite sale como error solo en su caja, con el texto de `invalidText`, y nunca se cambia solo.

Una regla que solo sabe el producto, como dos turnos que se enciman, la marca él con `invalid` y su mensaje: las dos cajas quedan en rojo con ese mensaje debajo, también sobre los demás, y vuelven a la normalidad al quitarlo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `type` | `'quantity' \| 'number' \| 'money' \| 'percent' \| 'date' \| 'time' \| HTMLInputAttributes['type']` | `'text'` | el dato de las dos cajas. Los que no son `quantity`, `number`, `money`, `percent`, `date` o `time`, y no dar ninguno, se quitan en la v0.16.0 |
| `start` | `number \| string \| null` | | enlazable; un número en `number`, `money` y `percent`, donde vacío es `null`, y en `quantity`, que siempre lo pide: sin él muestra `min` y avisa en desarrollo; un texto en los demás, donde vacío es `''` |
| `end` | `number \| string \| null` | | enlazable, como `start` |
| `label` | `string` | | el nombre del periodo, sobre sus cajas |
| `labelledby` | `string` | | el `id` del nombre, si lo dibuja el producto, como en una línea con «Quitar» |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `startLabel` | `string` | obligatorio | el nombre de la primera caja, que oye un lector de pantalla |
| `endLabel` | `string` | obligatorio | el nombre de la segunda caja |
| `separator` | `string` | obligatorio | la palabra entre las dos cajas, como "a" |
| `error` | `string` | obligatorio | que el final va antes del inicio; sale al salir de una caja o al enviar su formulario |
| `submitted` | `boolean` | `false` | |
| `invalid` | `string` | | lo que solo el producto sabe, como dos turnos que se enciman; sale de inmediato y gana a los demás |
| `invalidText` | `(why: 'format' \| 'decimals' \| 'min' \| 'max' \| 'step') => string` | | lo que se dice de algo que una caja no toma; solo esa caja sale en rojo |
| `min` | `number \| string` | | el límite de las dos cajas |
| `max` | `number \| string` | | el límite de las dos cajas |
| `startName` | `string` | | el nombre con que el inicio viaja en su formulario, también sin JavaScript |
| `endName` | `string` | | el nombre con que viaja el final |
| `form` | `string` | | el `id` de su formulario, si no está dentro |
| `required` | `boolean` | | |
| `disabled` | `boolean` | | no se abre, no se envía y no dice ningún error |
| `decimals` | `number` | | como en `Field` |
| `currency` | `string` | `'MXN'` | como en `Field` |
| `showCurrency` | `boolean` | `false` | como en `Field` |
| `decreaseLabel` | `string` | | el nombre del botón de menos; `quantity` lo pide |
| `increaseLabel` | `string` | | el nombre del botón de más; `quantity` lo pide |
| `step` | `number` | `1` | en `quantity`, cuánto mueve cada toque; en `time`, cada cuántos minutos se puede elegir: 1, 5, 10, 15, 20 o 30; en los demás tipos no hace nada |
| `hourCycle` | `12 \| 24` | `24` | como en `TimePicker` |
| `hourLabel` | `string` | `'Hora'` | como en `TimePicker` |
| `minuteLabel` | `string` | `'Minuto'` | como en `TimePicker` |
| `placeholder` | `string` | `'Elige un día'` o `'Elige una hora'` | lo que dice una caja vacía |
| `clearLabel` | `string` | `'Borrar'` | el nombre del botón que vacía una caja; sale con `optional` donde el calendario o el panel es el de Telar |
| `locale` | `string` | `'es-MX'` | como en `DatePicker` |
| `yearsLabel` | `string` | `'Elegir año'` | como en `DatePicker` |
| `prevLabel` | `(step: 'month' \| 'year' \| 'years') => string` | | como en `DatePicker` |
| `nextLabel` | `(step: 'month' \| 'year' \| 'years') => string` | | como en `DatePicker` |
| `refusedText` | `string` | `'Revisa esta fecha.'` | como en `DatePicker` |

## Snippets

| Snippet | |
|---|---|
| `icon` | se quita en la v0.16.0; ya solo se dibuja en los tipos que se quitan |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/form`: avisa que el formulario se envía o se reinicia
- `shared/deprecated`: avisa una vez, en desarrollo, de lo que la pieza no puede usar
- `shared/times`: lee una hora para comparar las dos
- `shared/dates`: lee un día para comparar los dos
- `DatePicker`: cada caja de una fecha
- `Stepper`: cada caja de una cantidad
- `TimePicker`: cada caja de una hora
- `Field`: cada caja de un número, un monto o un porcentaje
- `FieldFrame`: el nombre, la ayuda y el error, una vez para las dos cajas
- `RangeBox`: cada caja, y cuándo se sale de ella

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/RangeField.svelte.test.ts` | las dos cajas de cada tipo, su nombre, su ayuda y su error una sola vez, cuándo aparece o se quita el error y que viajan con su formulario (jsdom) |
| `tests/RangeField.deprecated.svelte.test.ts` | que funcione igual con lo que un producto de la v0.14.0 le da, y qué avisa de lo que se quita en la v0.16.0 (jsdom) |
| `tests/Loose.test.svelte` | el formulario de esa prueba |
| `tests/RangeField.server.test.ts` | dibujado en el servidor, el inicio y el final llevan su nombre y su valor, para enviarse sin JavaScript, y el error del producto ya marcado |
| `tests/RangeField.browser.test.ts` | que lo que lleva cada caja quepa, también a 320 px (navegador real) |
| `tests/RangeField.boxes.svelte.test.ts` | en los seis tipos, el nombre de cada caja, sus límites, lo que envía, `required`, `disabled` y las props que pasa a la pieza de su dato (jsdom) |
| `tests/RangeField.boxes.browser.test.ts` | lo mismo como lo vive una persona: lo que se ve y se toca en teléfono, tableta y computadora, y lo que abre cada caja junto al borde de la ventana (navegador real) |
| `tests/RangeField.panels.browser.test.ts` | que en una tableta y una computadora lo que abre cada caja salga encima del contenido, bajo su caja, y que en un teléfono el toque llegue al dispositivo |
