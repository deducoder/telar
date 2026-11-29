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

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/SummaryBar.svelte.test.ts` | el resumen, la acción, su aviso al lector de pantalla y su posición (jsdom) |
