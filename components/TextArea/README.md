# TextArea

Área de texto que crece con lo escrito hasta un máximo.

## Import

```js
import TextArea from "@deducoder/telar/components/TextArea.svelte";
```

## Use

```svelte
<TextArea label="Notas" optional="opcional" bind:value />
```

Textos del producto: `label` y, si los lleva, `help`, `optional`, `count`, `error`, `checking` y `success`, que se ven y funcionan como en `Field`.

Crece con el texto de 104 a 240 y después se desplaza por dentro. Además acepta los atributos de `<textarea>`, menos `value`, `class`.

Al volver a escribir, el producto revisa de nuevo: para dar otra vez el éxito con el mismo texto, pasa antes por `checking` o quita `success`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | `''` | enlazable; lo escrito |
| `label` | `string` | | sin él, el producto pone la etiqueta del campo que la rodea o `aria-label` |
| `help` | `string` | | la ayuda, debajo del campo; lo que el campo responde toma su lugar |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `count` | `(written: number, max: number \| undefined) => string` | | cuántos caracteres van, a partir de los escritos y de `maxlength` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `checking` | `string` | | lo que dice mientras el producto revisa, como «Revisando…»; el producto lo quita al terminar |
| `success` | `string` | | lo que el producto comprobó; se quita al volver a escribir |
| `submitted` | `boolean` | | con él sale el error; el producto lo activa al enviar |

## Deprecated

El mensaje de `invalid` sale de inmediato, con el borde de error, sin esperar a que la persona salga del campo. Mientras tanto se ve igual y avisa una vez en desarrollo.

| Name | Use instead | Removed in |
|---|---|---|
| `invalid` | `error`, que sale al salir del campo o al enviar su formulario; con `submitted`, de inmediato | v0.16.0 |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso de `invalid`
- `shared/form`: avisa que el formulario se envía o se reinicia
- `shared/leave`: dice que se salió del campo al soltar lo que se presiona, para que el error no mueva un botón antes de su clic
- `FieldFrame`: el nombre, la ayuda, el contador y la respuesta

## Tests

| File | Description |
|---|---|
| `tests/TextArea.svelte.test.ts` | que crezca y se encoja con su texto, que llame el `oninput` del producto, su nombre, su ayuda y sus respuestas como en `Field`, y que con `invalid` lleve el borde de error, el mensaje debajo y lo diga a un lector de pantalla (jsdom) |
