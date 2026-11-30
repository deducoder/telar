# Card

Tarjeta con acciones de un tablero, con encabezado, una línea de resumen, total y botones, de alto fijo por omisión.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `time` | `string` | | |
| `summary` | `string` | obligatorio | |
| `totalLabel` | `string` | obligatorio | |
| `totalHelp` | `string` | | |
| `total` | `string` | obligatorio | |
| `help` | `string` | | |
| `fixed` | `boolean` | `true` | |
| `current` | `boolean` | `false` | |

## Snippets

| Snippet | |
|---|---|
| `end` | opcional |
| `actions` | opcional |

## Events

| Evento | Firma |
|---|---|
| `onopen` | `() => void` |

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Card.svelte.test.ts` | su estructura, sus textos y cómo se abre su detalle (jsdom) |
| `tests/Card.browser.test.ts` | el alto fijo, el corte del resumen y el contorno de la tarjeta abierta |
| `tests/CardFoot.browser.test.ts` | que dos botones de decisión quepan en el pie de columnas angostas |
