# WideRows

Lista ancha de escritorio en filas alineadas en columnas, donde cada fila es un enlace.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `columns` | `Column[]` | obligatorio | |
| `rows` | `Row[]` | obligatorio | |
| `cols` | `string` | obligatorio | |
| `label` | `string` | obligatorio | |
| `current` | `string` | | |

## Snippets

| Snippet | |
|---|---|
| `end` | opcional; recibe `Row` |

## Events

| Evento | Firma |
|---|---|
| `onopen` | `(id: string) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/WideRows.svelte.test.ts` | el encabezado, las celdas, la fila actual y al tocarla (jsdom) |
