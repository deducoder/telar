# Card

Una caja para un tema, con tres partes que siempre van en el mismo orden: cabecera, contenido y acciones. Cada una es opcional.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | | |
| `detail` | `string` | | una línea bajo el título: una fecha, un lugar, qué falta |
| `help` | `string` | | una línea al final, en una tarjeta sin `actions` |
| `fixed` | `boolean` | `false`; `true` con `summary`, `total` o `totalLabel` y sin contenido | siempre mide 252 de alto |
| `current` | `boolean` | `false` | su detalle está abierto; con alto fijo lleva el contorno de acento |
| `summary` | `string` | | se quita en v0.16.0: va en el contenido |
| `total` | `string` | | se quita en v0.16.0: va en el contenido |
| `totalLabel` | `string` | | se quita en v0.16.0: va en el contenido |
| `totalHelp` | `string` | | se quita en v0.16.0: va en el contenido |
| `time` | `string` | | se quita en v0.16.0: usa `detail` |

## Snippets

| Snippet | |
|---|---|
| `status` | el estado, con `<Badge plain>`, antes de `detail` en su línea |
| `options` | el botón de opciones, al final de la cabecera |
| `children` | el contenido |
| `actions` | uno o dos botones sueltos, al final |
| `end` | se quita en v0.16.0: usa `options` |

## Events

| Evento | Firma |
|---|---|
| `onopen` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez en desarrollo de cada prop que se quita en v0.16.0

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Card.svelte.test.ts` | sus tres partes y que cada una sale solo si trae algo, sus textos, el estado en la línea de detalle, cómo se abre su detalle, y las props que se quitan, que se ven igual y avisan una vez (jsdom) |
| `tests/Card.browser.test.ts` | el alto fijo, el corte del resumen, el contorno de la tarjeta abierta, el título a todo el ancho con el estado bajo él, la letra del título y los botones de 40 que se tocan en 44 |
| `tests/CardFoot.browser.test.ts` | que dos botones de decisión quepan en el pie de columnas angostas |
