# Grip

Asa para ordenar una fila, con el puntero o con el teclado.

Además acepta los atributos de `<button>`, menos `class`, `type`, `aria-label`, `aria-pressed`, `children`.

## Import

```js
import Grip from "@deducoder/telar/components/Grip.svelte";
```

## Use

Texto del producto: `label`.

Es el asa de 44 × 44 que comparten todas las listas que se ordenan (`.t-grip`). Con Espacio levanta la fila (`onlift`), con las flechas pide moverla un lugar (`onmove` recibe -1 o 1), con Espacio o Enter la suelta (`ondrop`) y con Escape pide devolverla a su lugar (`oncancel`). El producto mueve la fila y avisa su nueva posición en una región `aria-live`; con una sola fila no se pone asa. `Sortable` ya la usa.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | lo que lee un lector de pantalla, como "Mover" |

## Events

| Evento | Firma |
|---|---|
| `onlift` | `() => void` |
| `onmove` | `(step: -1 \| 1) => void` |
| `ondrop` | `() => void` |
| `oncancel` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Grip.svelte.test.ts` | su marcado y el uso con teclado (jsdom) |
