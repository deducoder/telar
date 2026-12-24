# TimePicker

El campo para elegir una sola hora: en un teléfono, con el reloj del dispositivo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string \| null` | | `HH:MM`, de 00:00 a 23:59; enlazable, y al vaciarse es `null` |
| `label` | `string` | obligatorio | |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `submitted` | `boolean` | `false` | |
| `step` | `1 \| 5 \| 10 \| 15 \| 20 \| 30` | `1` | cada cuántos minutos se puede elegir, contados desde la hora en punto |
| `min` | `string` | | la primera hora que se puede elegir, `HH:MM` |
| `max` | `string` | | la última hora que se puede elegir, `HH:MM` |
| `name` | `string` | | el nombre con que la envía su formulario, también sin JavaScript |
| `form` | `string` | | el `id` de su formulario, si no está dentro |
| `id` | `string` | | |
| `required` | `boolean` | `false` | |
| `disabled` | `boolean` | `false` | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/answers`: dice lo que está mal al salir del campo o al enviar su formulario, como `Field`, y no deja enviarlo mientras tanto
- `shared/times`: lee, escribe y limita una hora
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TimePicker.server.test.ts` | lo que dibuja el servidor, que funciona sin JavaScript |
| `tests/TimePicker.svelte.test.ts` | el nombre, la ayuda, lo opcional y el error, iguales a los de `Field` (jsdom) |
| `tests/TimePicker.browser.test.ts` | que en un teléfono el toque llegue entero al reloj del dispositivo, y lo que mide el campo |
