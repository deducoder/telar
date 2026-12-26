# PasswordField

**Deprecated.** Usa `Field` con `type="password"`. Se quita en v0.16.0.

Campo de contraseña con un botón para mostrarla u ocultarla y el error que da el producto.

## Import

```js
import PasswordField from "@deducoder/telar/components/PasswordField.svelte";
```

## Use

Textos del producto: `showLabel` y `hideLabel` (el botón de mostrar u ocultar).

Los caracteres ocultos se escriben en la fuente del sistema, que trae su punto: Safari del iPhone lo toma solo de la fuente del campo, y la del texto puede no traerlo. El placeholder y la contraseña visible van en la del texto.

Además acepta los atributos de `<input>`, menos `value`, `type`, `class`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | `''` | enlazable; la contraseña |
| `showLabel` | `string` | obligatorio | el nombre del botón mientras la contraseña está oculta |
| `hideLabel` | `string` | obligatorio | el nombre del botón mientras la contraseña está a la vista |
| `error` | `string` | `''` | lo que está mal, dicho por el producto; se muestra al salir del campo o cuando `submitted` es verdadero |
| `submitted` | `boolean` | `false` | con él sale el error aunque nadie haya salido del campo; el producto lo activa al enviar |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso de que se quita

## Tests

| File | Description |
|---|---|
| `tests/PasswordField.svelte.test.ts` | mostrar y ocultar, el foco, cuándo aparece el error, que el campo queda descrito por su error y por lo que da el producto, y el aviso de que se quita (jsdom) |
