# SortableLinks

Lista de filas que abren su detalle y que también se ordenan.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `items` | `Item[]` | obligatorio | enlazable |
| `moveLabel` | `string` | obligatorio | |
| `announce` | `(item: Item, position: number, total: number) => string` | obligatorio | |
| `help` | `string` | | |

## Events

| Evento | Firma |
|---|---|
| `onreorder` | `(items: Item[]) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/drag-bounds`: mantiene la fila arrastrada dentro de su lista
- `Grip`: el asa para ordenar

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/SortableLinks.svelte.test.ts` | las filas, el asa, el orden y el teclado (jsdom) |
| `tests/SortableLinks.browser.test.ts` | el arrastre y qué pasa si la lista desaparece durante uno |
