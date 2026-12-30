# FieldFrame

Base de los campos: lo que va arriba y abajo de un control (su nombre, si es opcional, su ayuda, su contador y su respuesta). La usan `Field` y las piezas que dibujan su propio control; el producto usa esas piezas y no esta.

## Import

```js
import FieldFrame from "@deducoder/telar/components/FieldFrame.svelte";
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | | sin él no dibuja su `t-field`: el producto ya puso el suyo alrededor; vacío sí lo dibuja |
| `for` | `string` | | el `id` del campo del navegador que nombra; sin él, el nombre es solo texto |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto; va entre paréntesis después del nombre |
| `help` | `string` | | la ayuda, debajo del control; una respuesta toma su lugar |
| `count` | `string` | | el contador ya escrito, junto a la ayuda |
| `error` | `string \| boolean` | | lo que está mal, con el tono de error; gana a `checking` y a `success`. Con `true` solo el control dibuja su borde |
| `checking` | `string` | | lo que dice mientras el producto revisa; gana a `success` |
| `success` | `string` | | lo que el producto comprobó; se quita cuando el control avisa con `typed()` que la persona lo cambió |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; el control, que recibe `answer`, `labelledby` y `describedby` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/range-box`: en una caja de `RangeField`, deja su nombre solo para un lector de pantalla y no dibuja lo demás, que dice el rango
- `shared/status`: el símbolo de cada respuesta

## Tests

| File | Description |
|---|---|
| `tests/FieldFrame.svelte.test.ts` | cómo nombra un control que no es del navegador, qué dibuja sin nombre y qué respuesta gana (jsdom) |
| `tests/FieldFrame.browser.test.ts` | que la caja del campo no cambia mientras comprueba, y su símbolo que gira |
