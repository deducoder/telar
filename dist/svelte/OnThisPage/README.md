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
| `rail` | `boolean` | `false` | la barra con el riel de las secciones al lado: su nombre no abre nada y quedan las flechas |
| `where` | `string` | | las migas de la página: la barra las dice antes de la posición cuando el título se fue, y la hoja bajo su título |
| `title` | `string` | | el `id` del título de la página, cuya salida trae las migas |
| `pills` | `boolean` | `false` | una fila de pastillas que se queda arriba; las secciones que van después de ella quedan justo debajo al elegir una pastilla, sin `scroll-margin-top` propio |
| `position` | `(n: number, total: number) => string` | | |
| `previousLabel` | `string` | | |
| `nextLabel` | `string` | | |
| `address` | `boolean` | `true` | |
| `current` | `string` | | enlazable |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Sheet`: la lista en la forma compacta
- `Layer`: si hay una capa abierta, que fija la página y mientras tanto no se mide
- `on-this-page`: decide cuál es la sección a la vista

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/OnThisPage.svelte.test.ts` | las cuatro formas, su teclado, qué toma como página y que no la mide mientras hay una capa abierta (jsdom) |
| `tests/OnThisPage.server.test.ts` | las pastillas sin JavaScript: ninguna marcada y cada una con su enlace |
| `tests/on-this-page.test.ts` | cuál es la sección a la vista |
| `tests/OnThisPage.browser.test.ts` | su comportamiento en teléfono, escritorio y cajas con scroll propio |
