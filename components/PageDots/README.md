# PageDots

Los puntos de posición bajo una fila que se desliza de una en una: uno por tarjeta, y el de la tarjeta en pantalla más largo y del color del texto. Van justo después del elemento que se desliza de lado de una en una, y lo siguen; cada uno de sus hijos es una tarjeta.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `count` | `number` | obligatorio | cuántas tarjetas tiene el elemento anterior; con menos de dos no hay puntos |
| `position` | `(n: number, total: number) => string` | obligatorio | lo que oye un lector de pantalla de cada tarjeta, como "1 de 3" |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/PageDots.svelte.test.ts` | sin puntos con una tarjeta, un punto por tarjeta oculto al lector con el primero como actual, nada que tocar y la posición de cada tarjeta (jsdom) |
| `tests/PageDots.server.test.ts` | sin JavaScript, el primer punto es el actual |
| `tests/PageDots.browser.test.ts` | el punto largo que sigue a la tarjeta en pantalla, el anterior que se encoge mientras el nuevo crece y que tocar un punto no mueve la fila, bajo `CardRow` y bajo una fila del producto, que además no avisa nada |
