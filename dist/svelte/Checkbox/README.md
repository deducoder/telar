# Checkbox

Una casilla para aceptar una sola cosa que se envía con un formulario, con su nombre, su ayuda y su error. Si algo se aplica al tocarlo, es `Switch`; para elegir varias opciones de una lista, `Choice`.

## Import

```js
import Checkbox from "@deducoder/telar/components/Checkbox.svelte";
```

## Use

```svelte
<Checkbox label="Acepto los términos" name="terminos" bind:checked />
```

Textos del producto: `label` y, si hacen falta, `detail`, `help` y `error`.

Es una línea (`t-checkline`) con la casilla y su nombre, y toda la línea responde. La ayuda y el error salen debajo como en `Field`.

Además acepta los atributos de `<input>`, menos `type`, `class`: con `name`, su formulario la envía mientras está marcada, también sin JavaScript.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | su nombre; con `children`, lo que oye un lector de pantalla |
| `detail` | `string` | | una segunda línea: qué hace, o por qué no se puede tocar |
| `checked` | `boolean` | `false` | enlazable; si está marcada |
| `disabled` | `boolean` | `false` | se ve apagada y no responde |
| `help` | `string` | | la ayuda, debajo de la línea; el error toma su lugar |
| `error` | `string` | | sale al salir de la casilla o al enviar su formulario; se quita al marcarla y vuelve al desmarcarla |
| `submitted` | `boolean` | `false` | con él sale el error; el producto lo activa al enviar |

## Snippets

| Snippet | Description |
|---|---|
| `children` | el texto de la línea cuando lleva enlaces (`t-link t-link--inline`), en lugar de `label`, que es lo que oye un lector de pantalla |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/form`: avisa que el formulario se envía o se reinicia
- `shared/leave`: dice que se salió de la casilla al soltar lo que se presiona, para que el error no mueva un botón antes de su clic
- `FieldFrame`: la ayuda y el error

## Tests

| File | Description |
|---|---|
| `tests/Checkbox.svelte.test.ts` | su nombre, su segunda línea, el texto con enlaces, cuándo no se puede tocar, su ayuda y su error: cuándo sale, cuándo se quita y qué oye un lector de pantalla (jsdom) |
| `tests/Checkbox.browser.test.ts` | lo que su formulario envía, también sin JavaScript, y cómo regresa al reiniciarlo, también si la dibujó el servidor; un enlace que no la marca, y el lugar y el tono de su error |
