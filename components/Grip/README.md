# Grip

Asa para ordenar una fila, con el puntero o con el teclado.

Además acepta los atributos de `<button>`, menos `class`, `type`, `aria-label`, `aria-pressed`, `children`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |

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
