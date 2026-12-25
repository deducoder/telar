# TimePicker

El campo para elegir una sola hora: en un teléfono, con el reloj del dispositivo; en una tableta o una computadora, con dos columnas que se deslizan o escribiéndola.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string \| null` | | `HH:MM`, de 00:00 a 23:59; enlazable, y al vaciarse es `null`. También lee `HH:MM:SS` sin sus segundos; otro texto deja el campo vacío y avisa en desarrollo |
| `label` | `string` | obligatorio | |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `submitted` | `boolean` | `false` | |
| `step` | `1 \| 5 \| 10 \| 15 \| 20 \| 30` | `1` | cada cuántos minutos se puede elegir, contados desde la hora en punto |
| `min` | `string` | | la primera hora que se puede elegir, `HH:MM` |
| `max` | `string` | | la última hora que se puede elegir, `HH:MM`; antes de `min`, el horario cruza la medianoche |
| `invalidText` | `(why: 'format' \| 'min' \| 'max' \| 'step') => string` | | lo que dice de una hora que no toma: no es una hora, va antes de `min`, después de `max` o su minuto no se ofrece; gana a `error`. Sin él lo dice Telar: «Los minutos van de 15 en 15» |
| `hourCycle` | `12 \| 24` | `24` | cómo se ve la hora; no cambia su `value`, y en un teléfono la muestra el dispositivo a su manera |
| `name` | `string` | | el nombre con que la envía su formulario, también sin JavaScript |
| `form` | `string` | | el `id` de su formulario, si no está dentro |
| `id` | `string` | | |
| `required` | `boolean` | `false` | |
| `disabled` | `boolean` | `false` | |
| `placeholder` | `string` | `'Elige una hora'` | lo que dice el campo sin una hora |
| `clearLabel` | `string` | `'Borrar'` | el nombre del botón que lo deja vacío, que solo lleva uno con `optional` |
| `hourLabel` | `string` | `'Hora'` | el nombre de la columna de la hora |
| `minuteLabel` | `string` | `'Minuto'` | el nombre de la columna de los minutos |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/anchored`: el panel sobre el contenido, junto a su campo: dónde va, cuándo se ve y qué lo cierra
- `shared/answers`: dice lo que está mal al salir del campo o al enviar su formulario, como `Field`, y no deja enviarlo mientras tanto
- `shared/own-panel`: dice si el panel es el de Telar o el del dispositivo
- `shared/range-box`: dice si es la caja de un `RangeField`, donde en un teléfono no lleva el botón que la vacía
- `shared/deprecated`: avisa una vez, en desarrollo, de un `value` que no es una hora
- `shared/times`: lee, escribe y limita una hora
- `shared/form`: olvida lo escrito cuando su formulario se reinicia
- `FieldFrame`: el nombre, la ayuda y la respuesta
- `TimeColumns`: las columnas de la hora y el minuto

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TimePicker.server.test.ts` | lo que dibuja el servidor, que funciona sin JavaScript |
| `tests/TimePicker.svelte.test.ts` | el nombre, la ayuda, lo opcional y el error, iguales a los de `Field`, y qué dice de una hora del producto que no se ofrece (jsdom) |
| `tests/TimePicker.browser.test.ts` | que en un teléfono el toque llegue entero al reloj del dispositivo, y lo que mide el campo |
| `tests/TimePicker.panel.browser.test.ts` | dónde aparece el panel, también sobre una hoja, un panel lateral y un diálogo, cómo se abre y se cierra, y que el campo cambie con sus columnas |
| `tests/TimePicker.typing.browser.test.ts` | qué horas escritas toma, cómo quedan, cómo las sigue el panel y qué dice de las que no toma |
| `tests/TimePicker.clear.browser.test.ts` | que uno opcional se deje vacío con su botón, que solo está mientras tiene algo |
