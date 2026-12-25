# PasswordField

Campo de contraseña con un botón para mostrarla u ocultarla y el error que da el producto. Deprecado: usa `Field` con `type="password"`; se quita en v0.16.0. Mientras tanto funciona igual.

Además acepta los atributos de `<input>`, menos `value`, `type`, `class`.

## Import

```js
import PasswordField from "@deducoder/telar/components/PasswordField.svelte";
```

## Use

Textos del producto: `showLabel` y `hideLabel` (el botón de mostrar u ocultar).

Los caracteres ocultos se escriben en la fuente del sistema, que trae su punto: Safari del iPhone lo toma solo de la fuente del campo, y la del texto puede no traerlo. El placeholder y la contraseña visible van en la del texto.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | `''` | enlazable |
| `showLabel` | `string` | obligatorio | |
| `hideLabel` | `string` | obligatorio | |
| `error` | `string` | `''` | lo que está mal, dicho por el producto; se muestra al salir del campo o cuando `submitted` es verdadero |
| `submitted` | `boolean` | `false` | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso de que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/PasswordField.svelte.test.ts` | mostrar y ocultar, el foco, cuándo aparece el error, que el campo queda descrito por su error y por lo que da el producto, y el aviso de que se quita (jsdom) |
