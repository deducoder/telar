# PasswordField

Campo de contraseña con un botón para mostrarla u ocultarla y el error que da el producto.

Además acepta los atributos de `<input>`, menos `value`, `type`, `class`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | `''` | enlazable |
| `showLabel` | `string` | obligatorio | |
| `hideLabel` | `string` | obligatorio | |
| `error` | `string` | `''` | |
| `submitted` | `boolean` | `false` | |

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/PasswordField.svelte.test.ts` | mostrar y ocultar, el foco y cuándo aparece el error (jsdom) |
