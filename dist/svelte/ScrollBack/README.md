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

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/ScrollBack.svelte.test.ts` | cuándo aparece, sus dos formas y el foco (jsdom) |
