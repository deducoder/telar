# Choice

Elegir de una lista, con filas de un grupo que llevan su nombre a la izquierda y su círculo a la derecha, y el nombre y la ayuda de un campo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | |
| `value` | `string \| null` | | enlazable; sin elegir es `null`, y puede empezar en `undefined` |
| `label` | `string` | obligatorio | |
| `help` | `string` | | |
| `name` | `string` | | |

Cada opción de `options` lleva `value`, `label` y, si aplica, `detail` (una segunda línea: qué hace, o por qué no se puede elegir) y `disabled`.

## Events

| Evento | Firma |
|---|---|
| `onchange` | `(value: string) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/form`: avisa que el formulario se reinicia
- `FieldFrame`: el nombre y la ayuda
- `Layer`: si el foco llegó con el teclado, para dibujar el anillo en la fila a la que llevan las flechas también en Safari

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Choice.svelte.test.ts` | sus filas y su control, el nombre, la segunda línea y la opción apagada, la ayuda y el valor que da (jsdom) |
| `tests/Choice.browser.test.ts` | el teclado y el anillo de la fila; lo que su formulario envía, también sin JavaScript, y a qué regresa al reiniciarlo; el lugar de su nombre, su grupo y su ayuda |
