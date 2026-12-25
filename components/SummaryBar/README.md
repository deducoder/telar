# SummaryBar

Barra inferior que resume una selección y ofrece una sola acción.

## Import

```js
import SummaryBar from "@deducoder/telar/components/SummaryBar.svelte";
```

## Use

Textos del producto: `title`, `actionLabel` y, si hay, `detail` y `disabledReason`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `visible` | `boolean` | obligatorio | la muestra solo si hay una selección |
| `title` | `string` | obligatorio | |
| `detail` | `string` | `''` | |
| `actionLabel` | `string` | obligatorio | |
| `disabled` | `boolean` | `false` | apaga la acción |
| `disabledReason` | `string` | `''` | dice por qué |
| `withTabBar` | `boolean` | `false` | la sube sobre la barra de pestañas |

## Snippets

| Snippet | |
|---|---|
| `above` | opcional; el lugar del seguimiento (`Tracker` con `inline`), que mide 64: el contenido de la pantalla termina arriba de él. Cualquier cosa que pongas ahí cuenta como 64 más los 8 que la separan de la barra, mida lo que mida |

## Events

| Evento | Firma |
|---|---|
| `onaction` | `() => void`: resuelve la acción |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/SummaryBar.svelte.test.ts` | el resumen, la acción, su aviso al lector de pantalla y su posición (jsdom) |
