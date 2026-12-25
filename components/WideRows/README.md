# WideRows

Lista ancha de escritorio en filas alineadas en columnas, donde cada fila es un enlace.

## Import

```js
import WideRows from "@deducoder/telar/components/WideRows.svelte";
```

## Use

Textos del producto: `label` y, de cada columna de `columns`, su `label`; los textos de `rows` los pone el producto.

Una lista ancha de escritorio como filas con columnas (`t-wrows`): un encabezado (`t-wrows-head`) y una fila (`t-wrow`, un enlace) por elemento de `rows`, todas sobre las mismas columnas, que salen de `--t-cols`. La primera columna es la principal y lleva debajo su `note`; las columnas `numeric` se alinean a la derecha (`t-num`). Cada fila es una superficie, nunca una tabla con líneas.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `columns` | `Column[]` | obligatorio | |
| `rows` | `Row[]` | obligatorio | |
| `cols` | `string` | obligatorio | el valor de `--t-cols`: una pista por columna y una más para el final de la fila |
| `label` | `string` | obligatorio | |
| `current` | `string` | | la fila de `current` lleva el contorno de acento |

## Snippets

| Snippet | |
|---|---|
| `end` | opcional; recibe `Row`; al final de cada fila va un chevron, o lo que dibuje el snippet `end` |

## Events

| Evento | Firma |
|---|---|
| `onopen` | `(id: string) => void`: con `onopen` tocar una fila avisa su `id` en lugar de seguir el enlace |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/WideRows.svelte.test.ts` | el encabezado, las celdas, la fila actual y al tocarla (jsdom) |
