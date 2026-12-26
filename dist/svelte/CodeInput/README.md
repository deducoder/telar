# CodeInput

Campo para un código corto, dibujado como cajas sobre un solo input.

## Import

```js
import CodeInput from "@deducoder/telar/components/CodeInput.svelte";
```

## Use

```svelte
<CodeInput label="Código" help="Son los 4 números de tu mensaje." accept={/[0-9]/} inputmode="numeric" bind:value />
```

Textos del producto: `label` y, si los lleva, `help`, `optional`, `error`, `checking` y `success`, que se ven como en `Field`.

### Answers

Aquí la respuesta sale de inmediato, porque el código se revisa sin salir del campo. Al volver a escribir, el producto revisa de nuevo: para dar otra vez el éxito con el mismo texto, pasa antes por `checking` o quita `success`.

`error={true}` solo pinta las cajas: el texto lo escribe el producto y lo enlaza con `describedby`.

### Boxes

Un solo input real sobre las cajas. Las cajas miden 56 × 64 con 8 entre ellas y solo se angostan cuando el código no cabe en el ancho de la pantalla con sus márgenes (seis cajas a 390, o a 320).

El cursor marca dónde cae el siguiente carácter: con el código completo ninguna caja lo muestra y la última conserva su contorno de foco.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | `''` | enlazable; lo escrito, en mayúsculas |
| `length` | `number` | `4` | fija cuántas cajas hay |
| `label` | `string` | obligatorio | se dibuja sobre las cajas |
| `help` | `string` | | la ayuda, debajo del campo; lo que el campo responde toma su lugar |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `accept` | `RegExp` | `/[A-Z0-9]/` | qué caracteres entran; se prueba uno por uno, ya en mayúsculas |
| `inputmode` | `'text' \| 'numeric' \| 'decimal' \| 'tel' \| 'search' \| 'email' \| 'url' \| 'none'` | `'text'` | el teclado que abre en un teléfono |
| `error` | `string \| boolean` | `false` | lo que está mal, dicho por el producto; sale de inmediato, y con `true` solo las cajas lo muestran |
| `checking` | `string` | | lo que dice mientras el producto revisa el código; el producto lo quita al terminar |
| `success` | `string` | | lo que el producto encontró con el código; se quita al cambiarlo |
| `describedby` | `string` | | el `id` de un texto del producto que se lee además de la ayuda |
| `name` | `string` | | el nombre con que su formulario envía el código, en un campo oculto; sin JavaScript va tal como se escribió, así que el servidor revisa sus caracteres y sus mayúsculas |

## Events

| Event | Signature | Description |
|---|---|---|
| `oncomplete` | `(value: string) => void` | al llenarse la última caja; recibe el código completo |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| File | Description |
|---|---|
| `tests/CodeInputForm.browser.test.ts` | dentro de un formulario, el código viaja una sola vez: sin JavaScript como se escribió, y con él ya filtrado |
| `tests/CodeInput.svelte.test.ts` | la escritura, el filtro de caracteres, su nombre, su ayuda y sus respuestas como en `Field`, y el envío sin script (jsdom) |
