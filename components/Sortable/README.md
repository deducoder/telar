# Sortable

Lista que se ordena arrastrando una fila por su asa o con el teclado.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `items` | `Item[]` | obligatorio | enlazable |
| `moveLabel` | `string` | obligatorio | |
| `help` | `string` | obligatorio | |
| `announce` | `(item: Item, position: number, total: number) => string` | obligatorio | |
| `scroller` | `HTMLElement` | | |

## Events

| Evento | Firma |
|---|---|
| `onreorder` | `(items: Item[]) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Grip`: el asa para ordenar
- `shared/drag-bounds`: mantiene la fila arrastrada dentro de su lista

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Sortable.svelte.test.ts` | el asa, el orden, el teclado y los avisos (jsdom) |
| `tests/Sortable.browser.test.ts` | el arrastre con el dedo, los límites, el teclado y la lista que desaparece |
