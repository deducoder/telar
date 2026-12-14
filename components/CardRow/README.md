# CardRow

Fila de tarjetas destacadas que se desliza en horizontal y se detiene en cada una.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `full` | `boolean` | `false` | la fila de una en una, cada tarjeta a todo el ancho (`t-cardrow--full`); `PageDots` va justo después |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CardRow.svelte.test.ts` | su marcado, `full`, su nombre accesible y que no trae texto propio (jsdom) |
| `tests/CardRow.browser.test.ts` | el deslizamiento, la alineación y que no avanza sola |
