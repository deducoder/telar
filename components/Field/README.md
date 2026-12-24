# Field

El campo para todo lo que se escribe en una línea, con su nombre, su ayuda y su respuesta.

Además acepta los atributos de `<input>`, menos `value`, `type`, `class`, `prefix`, `min`, `max`.

Si le pasas `oninputcapture`, corren los dos: primero el de la pieza y luego el tuyo. No llames `event.stopPropagation()` ahí: el campo dejaría de tomar lo que se escribe.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `type` | `'text' \| 'email' \| 'url' \| 'tel' \| 'number' \| 'money' \| 'percent' \| 'password' \| 'search'` | `'text'` | trae el teclado, el formato y lo que va dentro |
| `value` | `number \| null` en `number`, `money` y `percent`; `string \| null` en los demás | | enlazable; al vaciarse es `null`, y puede empezar en `undefined` |
| `label` | `string` | obligatorio | |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `count` | `(written: number, max: number \| undefined) => string` | | cuántos caracteres van, a partir de los escritos y de `maxlength` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `checking` | `string` | | |
| `success` | `string` | | se quita al volver a escribir |
| `submitted` | `boolean` | `false` | |
| `decimals` | `number` | `0`; en `money`, los de su moneda | |
| `min` | `number` | | con uno bajo cero, el campo acepta el signo menos y abre el teclado completo |
| `max` | `number` | | |
| `invalidText` | `(why: 'format' \| 'decimals' \| 'min' \| 'max') => string` | | qué tiene de malo un número que el campo no puede tomar, dicho por el producto; gana sobre `error`, y mientras tanto su formulario no sale |
| `currency` | `string` | `'MXN'` | |
| `showCurrency` | `boolean` | `false` | escribe la clave de la moneda al final |
| `icon` | `string` | | el dibujo de un ícono al inicio |
| `prefix` | `string` | | un texto al inicio, en lugar del ícono |
| `suffix` | `string` | | una unidad al final |
| `action` | `{ icon: string; label: string; onclick: () => void }` | | un solo botón al final, en lugar de la unidad |
| `clearLabel` | `string` | `'Borrar'` | el nombre del botón que borra una búsqueda |
| `showLabel` | `string` | `'Mostrar'` | el nombre del ojo de una contraseña oculta |
| `hideLabel` | `string` | `'Ocultar'` | el nombre del ojo de una contraseña a la vista |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/form`: avisa que el formulario se envía o se reinicia
- `shared/leave`: dice que se salió del campo al soltar lo que se presiona, para que el error no mueva un botón antes de su clic
- `number`: el formato de un número y el signo y los decimales de una moneda
- `FieldFrame`: el nombre, la ayuda, el contador y la respuesta

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Field.svelte.test.ts` | el nombre, la ayuda, lo opcional, el contador, lo que trae cada tipo y cómo se escribe, se lee, se envía y toma su formato un número, qué dice cuando no lo puede tomar, y su respuesta: cuándo sale, cuál gana y cuándo se va, también cuando el producto vacía el campo, los botones de borrar y del ojo, y que llame también el `oninputcapture` del producto (jsdom) |
| `tests/Field.browser.test.ts` | el espacio del prefijo y de la unidad, el botón de 44 y que un número no toma letras, se pega y no cambia con la rueda ni las flechas; el cursor de una contraseña, el tono de cada respuesta, y cómo entran y salen borrar y el ojo; y cuándo su formulario no sale y a qué campo va el foco |
