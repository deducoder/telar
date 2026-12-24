# Choice

Elegir una o varias opciones de una lista, con filas de un grupo que llevan su nombre a la izquierda y su círculo o su cuadro a la derecha, y el nombre y la ayuda de un campo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | |
| `multiple` | `boolean` | `false` | se pueden elegir varias: cambia el círculo por el cuadro, y `value` pasa de un texto a una lista |
| `value` | `string \| null`; con `multiple`, `string[]` | | enlazable; sin elegir es `null`, o una lista vacía, y puede empezar en `undefined` |
| `label` | `string` | obligatorio | |
| `all` | `string` | | solo con `multiple`: el texto de una primera fila que marca todas, como «Todos»; no es una opción ni se envía |
| `help` | `string` | | |
| `name` | `string` | | |

Cada opción de `options` lleva `value`, `label` y, si aplica, `detail` (una segunda línea: qué hace, o por qué no se puede elegir) y `disabled`.

## Events

| Evento | Firma |
|---|---|
| `onchange` | `(value: string) => void`; con `multiple`, `(value: string[]) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/form`: avisa que el formulario se reinicia
- `FieldFrame`: el nombre y la ayuda
- `Layer`: si el foco llegó con el teclado, para dibujar el anillo en la fila a la que llevan las flechas también en Safari

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Choice.svelte.test.ts` | sus filas y su control, el nombre, la segunda línea y la opción apagada, la ayuda, el valor que da, un texto o una lista, y la fila que marca todas (jsdom) |
| `tests/Choice.browser.test.ts` | el teclado, con una y con varias, y el anillo de la fila; lo que su formulario envía, también sin JavaScript, y a qué regresa al reiniciarlo; cómo se lee la fila que marca todas, que no se envía ni sale sin JavaScript; el lugar de su nombre, su grupo y su ayuda |
