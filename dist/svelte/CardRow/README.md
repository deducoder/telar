# CardRow

Fila de tarjetas destacadas que se desliza en horizontal y se detiene en cada una.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CardRow.svelte.test.ts` | su marcado, su nombre accesible y que no trae texto propio (jsdom) |
| `tests/CardRow.browser.test.ts` | el deslizamiento, la alineación y que no avanza sola |
