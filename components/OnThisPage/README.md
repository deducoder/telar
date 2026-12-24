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
| `breadcrumbs` | `{ label: string; href: string }[]` | | todos los niveles hasta esta página, que es el último: la barra los dice antes de la posición cuando el título se fue, como enlaces desde 1024 y como texto en un teléfono |
| `breadcrumbsLabel` | `string` | | el nombre de esa ruta para un lector de pantalla; obligatorio con `breadcrumbs` |
| `where` | `string` | | deprecado: usa `breadcrumbs`; las migas de la página en un solo texto |
| `title` | `string` | | el `id` del título de la página, cuya salida trae las migas |
| `pills` | `boolean` | `false` | una fila de pastillas que se queda arriba; las secciones que van después de ella quedan justo debajo al elegir una pastilla, sin `scroll-margin-top` propio |
| `position` | `(n: number, total: number) => string` | | |
| `address` | `boolean` | `true` | |
| `current` | `string` | | enlazable |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa en desarrollo, una vez, que `where` se quita y que a `breadcrumbs` le falta `breadcrumbsLabel`
- `Breadcrumbs`: la ruta de la página en la barra con avance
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
