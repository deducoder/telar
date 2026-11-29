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

- `OptionGroup`: el control segmentado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Board.svelte.test.ts` | las columnas, sus títulos y cuentas, y cuándo hay control segmentado (jsdom) |
| `tests/Board.browser.test.ts` | el ancho de las columnas y el cambio a una sola |
