# Field

El campo para todo lo que se escribe en una línea, con su nombre, su ayuda y su respuesta.

Además acepta los atributos de `<input>`, menos `value`, `type`, `class`, `prefix`, `min`, `max`.

Si le pasas `oninputcapture`, corren los dos: primero el de la pieza y luego el tuyo. No llames `event.stopPropagation()` ahí: el campo dejaría de tomar lo que se escribe.

## Import

```js
import Field from "telar/components/Field.svelte";
```

## Use

Textos del producto: `label` y, si los lleva, `help`, `optional` y `count`, una función que recibe cuántos caracteres van y el `maxlength`: `count={(n, max) => `${n} de ${max}`}`. Es un texto corto, como «5 de 20»: uno largo le quita el lugar a la ayuda en un teléfono angosto.

Trae su nombre, su ayuda y su respuesta: el producto no escribe `t-field` ni `t-label` alrededor. Lo que abre un panel o dibuja su propio control es otra pieza: `TextArea`, `CodeInput`, `Stepper`, `RangeField`.

Al inicio va un ícono (`icon`) o un prefijo (`prefix`, como `+52`), y el espacio se ajusta a su ancho; al final, una unidad (`suffix`) o un solo botón de 44 (`action`, con su `icon`, su `label` y su `onclick`).

En `number`, `money` y `percent`, `value` es un número (15 es 15 %) y el campo no acepta letras ni cambia con la rueda del mouse. Se puede pegar «$1,250»: los espacios de las orillas, el `%` y el signo de la moneda se quitan. Un espacio entre los dígitos vale solo en los miles, como una coma: «1 250» es 1250, y «12 50» no se lee. Una coma escrita fuera de los miles, como «12,50», no se lee: `value` es `null`. Con `name`, el formulario recibe el número sin formato, en un campo oculto, o lo escrito si no se pudo leer. Para vaciar el campo después de guardar, pon `value` en `undefined` o reinicia su formulario: el campo queda como si nadie lo hubiera tocado. `null` también lo vacía, salvo cuando ya era `null` porque lo escrito no se pudo leer: ahí Svelte no avisa de ningún cambio. Los números van en español de México: comas en los miles y punto en los decimales. `maxlength` cuenta lo que la persona escribe, sin las comas ni los ceros finales del formato. El formato se pone al salir del campo, nunca mientras se escribe, y un monto completa sus centavos.

Un número con más decimales de los que admite (`decimals`), fuera de `min` o `max`, o que no se puede leer, nunca se redondea ni se cambia: al salir, el campo lo dice como error. Un valor que el producto calcula, como `0.1 + 0.2`, se muestra con todos sus decimales y da ese mismo error: redondéalo antes de darlo. El texto lo da el producto con `invalidText`, que recibe la razón (`format`, `decimals`, `min` o `max`), y gana sobre `error`. Mientras tanto `value` trae el número como se escribió, o `null` si no se pudo leer o tiene más cifras de las que un número guarda sin cambiarlas (unas 15). Su formulario no sale mientras el número tenga ese error: el campo lo muestra, sin la burbuja del navegador, y el foco va al primer campo mal lleno. El `error` del producto no lo detiene. Con `novalidate` el formulario sale y el producto revisa con `form.checkValidity()`. Si el producto lo llama mientras la persona escribe, como para habilitar su botón, el foco no se mueve y el campo donde escribe no muestra su error, pero los demás sí; para solo preguntar, usa `form.matches(':valid')`. Un error que el producto revisa al recibir el envío sale hasta el segundo intento, cuando el número ya está bien, salvo que el campo tenga `required`. Si el producto cambia `value` y envía en el mismo turno, espera antes a `tick()`: la validez del campo todavía es la del valor anterior. El signo menos solo se acepta con un `min` bajo cero, y ese campo abre el teclado completo, porque el de números del iPhone no trae el signo.

Lo que responde lo escribe el producto y ocupa el lugar de la ayuda, con el símbolo y el tono de su estado; un lector de pantalla lo oye. Si hay varias respuestas, gana `error`, luego `checking` («Revisando el código…», con el símbolo «En curso» girando) y luego `success`. El error sale al salir del campo (tocar su botón no es salir), con Enter, al enviar su formulario o con `submitted`, que el producto activa al enviar. El éxito es solo para lo que se comprobó y la persona no podía saber, como un código que sirve: un campo bien llenado no se pone verde. Al volver a escribir, el éxito se quita y el producto revisa de nuevo: para darlo otra vez con el mismo texto, pasa antes por `checking` o quita `success`.

Una búsqueda con texto muestra un botón que la borra, y una contraseña trae un ojo que dibuja lo que hará al tocarlo; el cursor conserva su lugar. La contraseña vuelve a ocultarse al enviar el formulario o con `submitted`. Esos botones van en lugar de `action`, y sus nombres se cambian con `clearLabel`, `showLabel` y `hideLabel`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `type` | `'text' \| 'email' \| 'url' \| 'tel' \| 'number' \| 'money' \| 'percent' \| 'password' \| 'search'` | `'text'` | trae el teclado, el formato y lo que va dentro |
| `value` | `number \| null` en `number`, `money` y `percent`; `string \| null` en los demás | | enlazable; al vaciarse es `null`, y puede empezar en `undefined` |
| `label` | `string` | obligatorio | el nombre, siempre |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `count` | `(written: number, max: number \| undefined) => string` | | cuántos caracteres van, a partir de los escritos y de `maxlength` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `checking` | `string` | | |
| `success` | `string` | | se quita al volver a escribir |
| `submitted` | `boolean` | `false` | con él sale el error; el producto lo activa al enviar |
| `decimals` | `number` | `0`; en `money`, los de su moneda | cuántos admite |
| `min` | `number` | | con uno bajo cero, el campo acepta el signo menos y abre el teclado completo |
| `max` | `number` | | |
| `invalidText` | `(why: 'format' \| 'decimals' \| 'min' \| 'max') => string` | | qué tiene de malo un número que el campo no puede tomar, dicho por el producto; gana sobre `error`, y mientras tanto su formulario no sale |
| `currency` | `string` | `'MXN'` | un monto lleva el signo de su moneda |
| `showCurrency` | `boolean` | `false` | donde hay más de una moneda, escribe su clave al final |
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
