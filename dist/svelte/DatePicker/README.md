# DatePicker

El campo para elegir un solo día: en un teléfono con el calendario del dispositivo, y en una tableta o una computadora con el de Telar.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string \| null` | | `YYYY-MM-DD`; enlazable, y al vaciarse es `null` |
| `label` | `string` | obligatorio | |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `submitted` | `boolean` | `false` | |
| `min` | `string` | | el primer día que se puede elegir, `YYYY-MM-DD` |
| `max` | `string` | | el último día que se puede elegir, `YYYY-MM-DD` |
| `name` | `string` | | el nombre con que lo envía su formulario, también sin JavaScript |
| `form` | `string` | | el `id` de su formulario, si no está dentro |
| `id` | `string` | | |
| `required` | `boolean` | `false` | |
| `disabled` | `boolean` | `false` | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/form`: avisa que el formulario se envía o se reinicia
- `shared/leave`: dice que se salió del campo al soltar lo que se presiona, para que el error no mueva un botón antes de su clic
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/DatePicker.server.test.ts` | lo que dibuja el servidor, que funciona sin JavaScript |
| `tests/DatePicker.svelte.test.ts` | el nombre, la ayuda, lo opcional y el error, iguales a los de `Field` (jsdom) |
| `tests/DatePicker.browser.test.ts` | qué calendario abre en un teléfono |
