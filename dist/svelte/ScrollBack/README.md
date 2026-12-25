# ScrollBack

Botón o encabezado de regreso que aparece cuando el de la página sale de la pantalla.

## Import

```js
import ScrollBack from "@deducoder/telar/components/ScrollBack.svelte";
```

## Use

Texto del producto: `backLabel`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `target` | `HTMLElement` | | el elemento cuya salida de pantalla hace aparecer el flotante |
| `backLabel` | `string` | obligatorio | |
| `title` | `string` | | con `title` el flotante es un encabezado; sin él, solo el botón |

## Snippets

| Snippet | |
|---|---|
| `end` | opcional; acciones al final del encabezado |

## Events

| Evento | Firma |
|---|---|
| `onback` | `() => void`: regresa |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/ScrollBack.svelte.test.ts` | cuándo aparece, sus dos formas y el foco (jsdom) |
