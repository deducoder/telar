# ScrollBack

Botón o encabezado de regreso que aparece cuando el de la página sale de la pantalla.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `target` | `HTMLElement` | | |
| `backLabel` | `string` | obligatorio | |
| `title` | `string` | | |

## Snippets

| Snippet | |
|---|---|
| `end` | opcional |

## Events

| Evento | Firma |
|---|---|
| `onback` | `() => void` |

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/ScrollBack.svelte.test.ts` | cuándo aparece, sus dos formas y el foco (jsdom) |
