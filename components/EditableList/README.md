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
| `addName` | `string` | | lo que oye un lector de pantalla del botón de agregar cuando `addLabel` dice solo la acción: "Agregar tamaño" para "Agregar" |
| `prefix` | `string` | `''` | |
| `help` | `string` | obligatorio | |
| `announce` | `(row: Row, position: number, total: number) => string` | obligatorio | |
| `max` | `number` | `Infinity` | |
| `names` | `{ name: string; amount?: string }` | | |
| `headers` | `boolean` | `false` | |
| `errorLine` | `(position: number, text: string) => string` | | |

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
- `AddButton`: el botón de agregar, centrado bajo la lista
- `shared/drag-bounds`: mantiene la fila arrastrada dentro de su lista

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/EditableList.svelte.test.ts` | las filas, agregar, quitar, ordenar, la variante sin monto, la lista sin filas, la línea que dice cuál fila tiene error y el envío con su formulario (jsdom) |
| `tests/EditableList.server.test.ts` | dibujada en el servidor, cada campo con su nombre y su valor, para enviarse sin JavaScript, y la fila en blanco de una lista sin filas |
| `tests/EditableList.browser.test.ts` | los encabezados alineados con sus campos, el botón de agregar centrado bajo la lista, el arrastre y qué pasa si la lista desaparece durante uno |
