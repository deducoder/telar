# Board

Tablero de escritorio en columnas de tarjetas. Cuando no caben, muestra una columna y un control segmentado para elegirla.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `columns` | `Column[]` | obligatorio | |
| `label` | `string` | obligatorio | |
| `value` | `string` | | enlazable |

## Snippets

| Snippet | |
|---|---|
| `column` | obligatorio; recibe `string` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `OptionGroup`: el control segmentado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Board.svelte.test.ts` | las columnas, sus títulos y cuentas, y cuándo hay control segmentado (jsdom) |
| `tests/Board.browser.test.ts` | el ancho de las columnas y el cambio a una sola |
