# SecondLanguageList

Los nombres de una lista editable en un segundo idioma: un campo por fila de la lista principal, en su orden.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `source` | `{ id: string; name: string }[]` | obligatorio | |
| `values` | `Record<string, string>` | obligatorio | enlazable |
| `label` | `string` | obligatorio | |
| `help` | `string` | | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/SecondLanguageList.svelte.test.ts` | un campo por fila de la lista principal en su orden, con el nombre principal de ejemplo, sin agregar, quitar ni mover, y cómo sigue a la lista principal sin perder lo escrito en cada fila (jsdom) |
