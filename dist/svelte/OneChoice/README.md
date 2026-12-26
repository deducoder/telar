# OneChoice

**Deprecated.** Usa `Choice`. Se quita en v0.16.0.

Selección de una opción: con seis o menos, filas de un grupo con el círculo a la derecha y, con más, una fila con la elegida que abre una hoja con las mismas filas. Es la pareja de `MultiChoice` para una sola opción.

## Import

```js
import OneChoice from "@deducoder/telar/components/OneChoice.svelte";
```

## Use

Textos del producto: `label`, el `label` (y el `detail`, si lo hay) de cada opción en `options`, `placeholder`, `doneLabel` y `closeLabel`.

Se ve y responde igual que `MultiChoice`. Con seis opciones o menos son filas de un mismo grupo (`role="radiogroup"`), separadas por una línea, con el nombre a la izquierda y el círculo (`t-radio`) a la derecha. Toda la fila se toca, toma la misma forma que una fila de varias opciones y el foco del teclado rodea la fila. Elegir una deja de elegir la que estaba.

`detail` va en una segunda línea; una opción con `disabled` se ve apagada, no cambia al tocarla y su `detail` dice por qué.

### More than six options

Es una fila con la forma de una fila de enlace, que es un botón, con la elegida (o `placeholder`). Al tocarla abre una sección de hoja (`section`, por defecto) con las mismas filas y el check `doneLabel` en su cabecera; cada cambio se aplica al tocarlo y el check regresa a la fila con la nueva.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | lo que se puede elegir: cada opción lleva `value`, `label` y, si aplica, `detail` y `disabled` |
| `value` | `string \| undefined` | obligatorio | enlazable; el `value` elegido, o `undefined` si no hay |
| `label` | `string` | obligatorio | el nombre del grupo, que oye un lector de pantalla, y el título de la hoja |
| `placeholder` | `string` | obligatorio | lo que dice la fila mientras no hay nada elegido, como "Elige una" |
| `doneLabel` | `string` | obligatorio | el nombre del check de la hoja, como «Listo» |
| `closeLabel` | `string` | obligatorio | el nombre del botón que cierra la hoja |
| `section` | `boolean` | `true` | si la hoja va como sección de la hoja que ya está abierta; con `false`, se abre aparte |

## Events

| Event | Signature | Description |
|---|---|---|
| `onchange` | `(value: string) => void` | al elegir una opción; recibe su `value` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso de que se quita
- `Sheet`: la selección cuando hay más de seis opciones

## Tests

| File | Description |
|---|---|
| `tests/OneChoice.svelte.test.ts` | las dos formas según cuántas opciones hay, una sola elegida, el valor que da y el aviso de que se quita (jsdom) |
| `tests/OneChoice.browser.test.ts` | sus filas de un grupo con el círculo a la derecha, el toque en toda la fila, la misma forma que una fila de varias opciones, la segunda línea, la opción apagada, el anillo de foco en la fila y su sección con más de seis |
