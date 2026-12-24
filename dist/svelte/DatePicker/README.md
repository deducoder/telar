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
| `placeholder` | `string` | `'Elige un día'` | lo que dice el campo sin un día |
| `locale` | `string` | `'es-MX'` | el idioma de los nombres de los meses y los días |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/anchored`: coloca el calendario a 8 del campo, desde su borde izquierdo y hacia donde hay lugar, y lo cierra con un toque afuera o con Escape
- `shared/dates`: lee el día y lo escribe en un idioma
- `shared/form`: avisa que el formulario se envía o se reinicia
- `shared/leave`: dice que se salió del campo al soltar lo que se presiona, para que el error no mueva un botón antes de su clic
- `Calendar`: el mes
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/DatePicker.server.test.ts` | lo que dibuja el servidor, que funciona sin JavaScript |
| `tests/DatePicker.svelte.test.ts` | el nombre, la ayuda, lo opcional y el error, iguales a los de `Field`, y cómo se nombra el botón que abre el calendario y qué pasa al tocar un día (jsdom) |
| `tests/DatePicker.browser.test.ts` | qué calendario abre en cada dispositivo, dónde aparece, también en una hoja, y cómo se cierra |
