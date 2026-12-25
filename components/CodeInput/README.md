# CodeInput

Campo para un código corto, dibujado como cajas sobre un solo input.

## Import

```js
import CodeInput from "telar/components/CodeInput.svelte";
```

## Use

Textos del producto: `label` y, si los lleva, `help`, `optional`, `error`, `checking` y `success`, que se ven como en `Field`. Aquí la respuesta sale de inmediato, porque el código se revisa sin salir del campo. Al volver a escribir, el éxito se quita y el producto revisa de nuevo: para darlo otra vez con el mismo texto, pasa antes por `checking` o quita `success`.

Un solo input real sobre las cajas. Las cajas miden 56 × 64 con 8 entre ellas y solo se angostan cuando el código no cabe en el ancho de la pantalla con sus márgenes (seis cajas a 390, o a 320). El cursor marca dónde cae el siguiente carácter: con el código completo ninguna caja lo muestra y la última conserva su contorno de foco. `error={true}` solo pinta las cajas: el texto lo escribe el producto y lo enlaza con `describedby`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | `''` | enlazable |
| `length` | `number` | `4` | fija cuántas cajas hay |
| `label` | `string` | obligatorio | se dibuja sobre las cajas |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `accept` | `RegExp` | `/[A-Z0-9]/` | filtra los caracteres |
| `inputmode` | `'text' \| 'numeric' \| 'decimal' \| 'tel' \| 'search' \| 'email' \| 'url' \| 'none'` | `'text'` | |
| `error` | `string \| boolean` | `false` | sale de inmediato; con `true` solo las cajas lo muestran |
| `checking` | `string` | | |
| `success` | `string` | | se quita al cambiar el código |
| `describedby` | `string` | | el `id` de un texto del producto que se lee además de la ayuda |
| `name` | `string` | | con `name`, un formulario sin script lleva el valor en un campo oculto |

## Events

| Evento | Firma |
|---|---|
| `oncomplete` | `(value: string) => void`: avisa al llenarse |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CodeInput.svelte.test.ts` | la escritura, el filtro de caracteres, su nombre, su ayuda y sus respuestas como en `Field`, y el envío sin script (jsdom) |
