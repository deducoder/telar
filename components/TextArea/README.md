# TextArea

Área de texto que crece con lo escrito hasta un máximo.

Además acepta los atributos de `<textarea>`, menos `value`, `class`.

## Import

```js
import TextArea from "telar/components/TextArea.svelte";
```

## Use

Textos del producto: `label` y, si los lleva, `help`, `optional`, `count`, `error`, `checking` y `success`, que se ven y funcionan como en `Field`.

Crece con el texto de 104 a 240 y después se desplaza por dentro. Al volver a escribir, el éxito se quita y el producto revisa de nuevo: para darlo otra vez con el mismo texto, pasa antes por `checking` o quita `success`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | `''` | enlazable |
| `label` | `string` | | sin él, el producto pone la etiqueta del campo que la rodea o `aria-label` |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `count` | `(written: number, max: number \| undefined) => string` | | cuántos caracteres van, a partir de los escritos y de `maxlength` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `checking` | `string` | | |
| `success` | `string` | | se quita al volver a escribir |
| `submitted` | `boolean` | | con él sale el error; el producto lo activa al enviar |
| `invalid` | `string` | | deprecado: usa `error`; se quita en v0.16.0; el mensaje sale de inmediato |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso de `invalid`
- `shared/form`: avisa que el formulario se envía o se reinicia
- `shared/leave`: dice que se salió del campo al soltar lo que se presiona, para que el error no mueva un botón antes de su clic
- `FieldFrame`: el nombre, la ayuda, el contador y la respuesta

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TextArea.svelte.test.ts` | que crezca y se encoja con su texto, que llame el `oninput` del producto, su nombre, su ayuda y sus respuestas como en `Field`, y que con `invalid` lleve el borde de error, el mensaje debajo y lo diga a un lector de pantalla (jsdom) |
