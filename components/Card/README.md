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
| `status` | opcional |
| `end` | opcional |
| `actions` | opcional |

## Events

| Evento | Firma |
|---|---|
| `onopen` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Card.svelte.test.ts` | su estructura, sus textos, el estado en la línea de detalle de su cabecera y cómo se abre su detalle (jsdom) |
| `tests/Card.browser.test.ts` | el alto fijo, el corte del resumen, el contorno de la tarjeta abierta el título a todo el ancho con el estado bajo él, la letra del título y los botones de 40 que se tocan en 44 |
| `tests/CardFoot.browser.test.ts` | que dos botones de decisión quepan en el pie de columnas angostas |
