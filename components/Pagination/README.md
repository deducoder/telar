# Pagination

Recorre una lista larga por páginas. Cada página es un enlace.

## Import

```js
import Pagination from "@deducoder/telar/components/Pagination.svelte";
```

## Use

```svelte
<Pagination
	page={4}
	pages={12}
	href={(page) => `?pagina=${page}`}
	label="Páginas de elementos"
	previousLabel="Anterior"
	nextLabel="Siguiente"
	pageLabel={(page) => `Página ${page}`}
	countLabel={(page, pages) => `Página ${page} de ${pages}`}
/>
```

Cada número es un enlace: se puede compartir y funciona sin JavaScript. En la primera no se puede ir a la anterior ni en la última a la siguiente. Decidir cuántas filas lleva cada página le toca al producto.

### Places

Con más de 7 páginas los lugares no cambian, para que "Siguiente" no se mueva al avanzar: la primera, la última, la actual (con `aria-current="page"`) y las de sus lados, y puntos suspensivos donde se saltan dos páginas o más. Desde 5 cifras los números ocupan más y las flechas sí se pueden mover un poco.

### Narrow places

En un lugar de menos de 600 de ancho, como un teléfono o un panel, los números no caben: quedan las dos flechas y, en medio, la cuenta.

Lo mismo pasa donde el lugar mide lo que mide su contenido, como un hijo de un `flex` sin ancho propio: ahí mide 280 y sale la forma corta. Para ver los números, dale ancho a su lugar (`flex: 1`, `width: 100%`).

Con textos largos en las flechas, como "Página anterior", o números de 6 cifras, los números pueden pasar a dos renglones en un lugar de poco más de 600; nunca se salen de él.

### Values that are not whole

`pages` puede ser el resultado de una división: 5.5 son 6 páginas, porque la última cuenta aunque no esté llena. De `page` con decimales cuenta solo la parte entera.

Si `page` no es un número, se marca la primera. Si `pages` no es un número, no se dibuja nada: avisarlo le toca al producto.

## Props

| Prop | Type | Default | Description |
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

| File | Description |
|---|---|
| `tests/Pagination.svelte.test.ts` | qué páginas se ven y cuál es la actual, los textos del producto y que en la primera y en la última no se puede seguir, y que con una sola página no se dibuja (jsdom) |
| `tests/Pagination.server.test.ts` | que el servidor ya manda cada página como un enlace |
| `tests/Pagination.browser.test.ts` | la medida y el color de los números, que las flechas no cambian de lugar de una página a otra, que donde no caben, o donde el lugar mide lo que mide su contenido, solo quedan las flechas y la cuenta, cómo responden al apuntador, al toque y al teclado, y que los enlaces abren su página sin JavaScript |
