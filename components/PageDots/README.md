# PageDots

Los puntos de posición bajo una fila que se desliza de una en una: uno por tarjeta, y el de la tarjeta en pantalla más largo y del color del texto.

## Import

```js
import PageDots from "@deducoder/telar/components/PageDots.svelte";
```

## Use

```svelte
<div class="fila">
	{#each items as item (item.id)}<div class="t-card">{item.name}</div>{/each}
</div>
<PageDots count={items.length} position={(n, total) => `${n} de ${total}`} />
```

Textos del producto: `position(n, total)`.

Los puntos de posición (`t-dots`, pieza 15 Position dots) van justo después del elemento que se desliza de lado de una en una; cada uno de sus hijos es una tarjeta. Nunca bajo la fila de destacados, donde asoma la siguiente.

Siguen a la fila solos: al deslizarla, el punto largo pasa a la tarjeta en pantalla, el anterior se encoge mientras el nuevo crece, y con movimiento reducido cambia sin animación. No son botones: tocarlos no hace nada, la fila se cambia deslizando.

Un lector de pantalla no los lee; cada tarjeta dice su posición con `position`. Sin JavaScript marcan la primera y la fila se sigue deslizando.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `count` | `number` | obligatorio | cuántas tarjetas tiene el elemento anterior; con menos de dos no hay puntos |
| `position` | `(n: number, total: number) => string` | obligatorio | lo que oye un lector de pantalla de cada tarjeta, como "1 de 3" |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/PageDots.svelte.test.ts` | sin puntos con una tarjeta, un punto por tarjeta oculto al lector con el primero como actual, nada que tocar y la posición de cada tarjeta (jsdom) |
| `tests/PageDots.server.test.ts` | sin JavaScript, el primer punto es el actual |
| `tests/PageDots.browser.test.ts` | el punto largo que sigue a la tarjeta en pantalla, el anterior que se encoge mientras el nuevo crece y que tocar un punto no mueve la fila, bajo `CardRow` y bajo una fila del producto, que además no avisa nada |
