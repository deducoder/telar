# OnThisPage

Índice de las secciones de la página que marca la actual: como riel, como fila que abre una hoja, como barra con avance o como fila de pastillas que se queda arriba.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `sections` | `PageSection[]` | obligatorio | |
| `label` | `string` | obligatorio | |
| `closeLabel` | `string` | obligatorio | |
| `compact` | `boolean` | `false` | |
| `progress` | `boolean` | `false` | |
| `pills` | `boolean` | `false` | |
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
| `tests/OnThisPage.svelte.test.ts` | las cuatro formas, su teclado y qué toma como página (jsdom) |
| `tests/OnThisPage.server.test.ts` | las pastillas sin JavaScript: ninguna marcada y cada una con su enlace |
| `tests/on-this-page.test.ts` | cuál es la sección a la vista |
| `tests/OnThisPage.browser.test.ts` | su comportamiento en teléfono, escritorio y cajas con scroll propio |
