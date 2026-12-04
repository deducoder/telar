# EditableList

Lista de filas de campos que se agregan, se quitan y se ordenan: un nombre y, si se pide, un monto.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `rows` | `Row[]` | obligatorio | enlazable |
| `nameLabel` | `string` | obligatorio | |
| `amountLabel` | `string` | | |
| `moveLabel` | `string` | obligatorio | |
| `removeLabel` | `string` | obligatorio | |
| `addLabel` | `string` | obligatorio | |
| `prefix` | `string` | `''` | |
| `help` | `string` | obligatorio | |
| `announce` | `(row: Row, position: number, total: number) => string` | obligatorio | |
| `max` | `number` | `Infinity` | |

## Events

| Evento | Firma |
|---|---|
| `onadd` | `(row: Row) => void` |
| `onremove` | `(row: Row, index: number) => void` |
| `onreorder` | `(rows: Row[]) => void` |
| `onvalidate` | `(row: Row) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Grip`: el asa para ordenar
- `shared/drag-bounds`: mantiene la fila arrastrada dentro de su lista

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/EditableList.svelte.test.ts` | las filas, agregar, quitar, ordenar y la variante sin monto (jsdom) |
| `tests/EditableList.browser.test.ts` | el arrastre y qué pasa si la lista desaparece durante uno |
