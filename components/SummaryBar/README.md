# SummaryBar

Barra inferior que resume una selección y ofrece una sola acción.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `visible` | `boolean` | obligatorio | |
| `title` | `string` | obligatorio | |
| `detail` | `string` | `''` | |
| `actionLabel` | `string` | obligatorio | |
| `disabled` | `boolean` | `false` | |
| `disabledReason` | `string` | `''` | |
| `withTabBar` | `boolean` | `false` | |

## Snippets

| Snippet | |
|---|---|
| `above` | opcional |

## Events

| Evento | Firma |
|---|---|
| `onaction` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/SummaryBar.svelte.test.ts` | el resumen, la acción, su aviso al lector de pantalla y su posición (jsdom) |
