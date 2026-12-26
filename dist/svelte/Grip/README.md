# Grip

Asa para ordenar una fila, con el puntero o con el teclado.

Además acepta los atributos de `<button>`, menos `class`, `type`, `aria-label`, `aria-pressed`, `children`.

## Import

```js
import Grip from "@deducoder/telar/components/Grip.svelte";
```

## Use

```svelte
<Grip label="Mover" onlift={lift} onmove={(step) => move(row, step)} ondrop={drop} oncancel={putBack} />
```

Texto del producto: `label`.

Es el asa de 44 × 44 que comparten todas las listas que se ordenan (`.t-grip`). El producto mueve la fila y avisa su nueva posición en una región `aria-live`; con una sola fila no se pone asa. `Sortable` ya la usa.

Con Espacio levanta la fila (`onlift`), con las flechas pide moverla un lugar (`onmove` recibe -1 o 1), con Espacio o Enter la suelta (`ondrop`) y con Escape pide devolverla a su lugar (`oncancel`).

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | lo que lee un lector de pantalla, como "Mover" |

## Events

| Event | Signature | Description |
|---|---|---|
| `onlift` | `() => void` | Espacio levantó la fila |
| `onmove` | `(step: -1 \| 1) => void` | una flecha pide mover la fila un lugar: `-1` hacia arriba y `1` hacia abajo; también si no está levantada |
| `ondrop` | `() => void` | Espacio o Enter soltó la fila levantada donde está, o el foco salió del asa |
| `oncancel` | `() => void` | Escape pide devolver la fila levantada a donde estaba |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Grip.svelte.test.ts` | su marcado y el uso con teclado (jsdom) |
