# Pagination

Recorre una lista larga por páginas. Cada página es un enlace.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `page` | `number` | obligatorio | la página que está abierta, desde 1; si no existe, se marca la primera o la última |
| `pages` | `number` | obligatorio | cuántas páginas hay; con una sola no se dibuja nada, hasta 7 se ven todas y con más se ven siempre 7 lugares, contando los «…» |
| `href` | `(page: number) => string` | obligatorio | la dirección de cada página |
| `label` | `string` | obligatorio | de qué son las páginas, para un lector de pantalla |
| `previousLabel` | `string` | obligatorio | el texto del enlace a la página anterior |
| `nextLabel` | `string` | obligatorio | el texto del enlace a la página siguiente |
| `pageLabel` | `(page: number) => string` | obligatorio | lo que oye un lector de pantalla en cada número, como «Página 4» |
| `countLabel` | `(page: number, pages: number) => string` | obligatorio | lo que se lee entre las flechas donde los números no caben, como «Página 4 de 12» |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Pagination.svelte.test.ts` | qué páginas se ven y cuál es la actual, los textos del producto y que en la primera y en la última no se puede seguir, y que con una sola página no se dibuja (jsdom) |
| `tests/Pagination.server.test.ts` | que el servidor ya manda cada página como un enlace |
| `tests/Pagination.browser.test.ts` | la medida y el color de los números, que las flechas no cambian de lugar de una página a otra, que donde no caben, o donde el lugar mide lo que mide su contenido, solo quedan las flechas y la cuenta, cómo responden al apuntador, al toque y al teclado, y que los enlaces abren su página sin JavaScript |
