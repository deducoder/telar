# SummaryBar

Barra inferior que resume una selección y ofrece una sola acción.

## Import

```js
import SummaryBar from "@deducoder/telar/components/SummaryBar.svelte";
```

## Use

```svelte
<SummaryBar visible={count > 0} title="3 elementos" detail="Total $180" actionLabel="Ver selección" onaction={review} />
```

Los textos son del producto. Un lector de pantalla oye `title` y `detail` cuando la selección deja de cambiar, no en cada toque.

En una pantalla con `TabScreen` o `AppShell` va en su snippet `summary`, que la coloca sola.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `visible` | `boolean` | obligatorio | la muestra solo si hay una selección |
| `title` | `string` | obligatorio | lo elegido, como "3 elementos" |
| `detail` | `string` | `''` | la línea bajo `title`, como un total |
| `actionLabel` | `string` | obligatorio | el texto de la acción |
| `disabled` | `boolean` | `false` | apaga la acción; el resumen sigue a la vista |
| `disabledReason` | `string` | `''` | por qué la acción está apagada, en la línea bajo `title`, después de `detail`; solo con `disabled` |
| `withTabBar` | `boolean` | `false` | la sube sobre la barra de pestañas; dentro de `TabScreen` no hace falta |

## Snippets

| Snippet | Description |
|---|---|
| `above` | opcional; lo que va justo arriba de la barra, como el estado de un proceso en curso, de 64 de alto: el contenido de la pantalla termina arriba de él. Cualquier cosa que pongas ahí cuenta como 64 más los 8 que la separan de la barra, mida lo que mida |

## Events

| Event | Signature | Description |
|---|---|---|
| `onaction` | `() => void` | al tocar la acción; el producto la resuelve |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/SummaryBar.svelte.test.ts` | el resumen, la acción, su aviso al lector de pantalla y su posición (jsdom) |
| `tests/SummaryBar.browser.test.ts` | que la barra y lo que lleva arriba quedan debajo de una hoja abierta, y que va 8 debajo de lo que lleva arriba |
