# OnThisPage

Índice de las secciones de la página que marca la actual: como riel, como fila que abre una hoja o como barra con avance.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `sections` | `PageSection[]` | obligatorio | |
| `label` | `string` | obligatorio | |
| `closeLabel` | `string` | obligatorio | |
| `compact` | `boolean` | `false` | |
| `progress` | `boolean` | `false` | |
| `position` | `(n: number, total: number) => string` | | |
| `previousLabel` | `string` | | |
| `nextLabel` | `string` | | |
| `address` | `boolean` | `true` | |
| `current` | `string` | | enlazable |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Sheet`: la lista en la forma compacta
- `on-this-page`: decide cuál es la sección a la vista

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/OnThisPage.svelte.test.ts` | las tres formas, su teclado y qué toma como página (jsdom) |
| `tests/on-this-page.test.ts` | cuál es la sección a la vista |
| `tests/OnThisPage.browser.test.ts` | su comportamiento en teléfono, escritorio y cajas con scroll propio |
