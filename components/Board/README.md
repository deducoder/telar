# Board

Tablero de escritorio en columnas de tarjetas. Cuando no caben, muestra una columna y un control segmentado para elegirla.

## Import

```js
import Board from "@deducoder/telar/components/Board.svelte";
```

## Use

Textos del producto: `label` y el `title` de cada una de las `columns`.

El tablero de escritorio: tres columnas (`t-board-col`) de al menos 280 que se reparten el ancho (365 a 1440, 283 con el panel lateral abierto), cada una con su título, la cuenta de tarjetas (`count`) y las tarjetas que el snippet `column` dibuja para su `key`. Cuando tres de 280 con 16 entre ellas no caben en su contenedor (1024 con el panel abierto, una tableta) el tablero se vuelve `t-board--one`: el control segmentado del teléfono (`OptionGroup`, "Título · cuenta") y una sola columna, la de `value` (enlazable; sin él, la primera). Nunca hay desplazamiento horizontal ni una columna cortada.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `columns` | `Column[]` | obligatorio | cada una con su `title`, su `key` y su `count` |
| `label` | `string` | obligatorio | lo que dice el control segmentado |
| `value` | `string` | | enlazable |

## Snippets

| Snippet | |
|---|---|
| `column` | obligatorio; recibe `string`; el snippet que dibuja las tarjetas de una columna |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `OptionGroup`: el control segmentado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Board.svelte.test.ts` | las columnas, sus títulos y cuentas, y cuándo hay control segmentado (jsdom) |
| `tests/Board.browser.test.ts` | el ancho de las columnas y el cambio a una sola |
