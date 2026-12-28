# Skeleton

La forma de lo que está por llegar mientras carga: rectángulo, línea de texto, píldora o círculo.

## Import

```js
import Skeleton from "@deducoder/telar/components/Skeleton.svelte";
```

## Use

```svelte
<div aria-busy="true">
	<Skeleton height={96} />
	<Skeleton shape="line" width="60%" />
</div>
```

Es la forma de `t-skel`: un rectángulo con las esquinas de una tarjeta. No lleva textos.

### Shapes

`shape` dice la forma de lo que va a llegar: `rectangle`, `line` (la línea de texto, de 12 de alto), `pill` (redonda en sus extremos, con cualquier alto) o `circle`.

`radius` pone las esquinas de un `rectangle`, con el nombre de su token: `card` (16), `photo` (8), `inner` (22) o `block` (28). Con otra forma no hace nada. A mano, con las clases, las esquinas van en el `style`: `border-radius:var(--radius-photo)`.

Al círculo le basta una medida, `width` o `height`, y la otra es igual; con las dos, manda `width`. No se encoge ni se estira en una fila o una columna.

### Its size

Un número en `width` o `height` es en px, y un texto es cualquier medida de CSS. Sin `width` es tan ancho como su lugar. Toda forma necesita `height`, o un `style` que le dé alto, como `aspect-ratio`, menos la línea, que ya lo tiene, y el círculo, al que le basta `width`: sin eso no se ve, y en desarrollo sale un aviso en la consola.

Recibe además los atributos de un `span`. Su `style` va al final, así que gana: sirve para las esquinas, los márgenes o que no se encoja en una fila (`flex:none`).

### Nothing jumps

Dale a cada forma el lugar de lo que va a llegar: el mismo alto y los mismos espacios. Una línea mide 12, así que en un texto de 24 de alto lleva `style="margin-block:6px"`.

### Screen readers

Un lector de pantalla no oye nada de él. Que algo está cargando lo dicen el contenedor, con `aria-busy`, y el producto: un texto que diga qué se carga, en una región que se anuncia.

```svelte
<span class="t-vh" role="status">{loading ? 'Cargando tus mensajes' : ''}</span>
<div aria-busy={loading}>
	{#if loading}
		<Skeleton shape="line" width="60%" />
	{:else}
		<p>No tienes mensajes nuevos.</p>
	{/if}
</div>
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `shape` | `'rectangle' \| 'line' \| 'pill' \| 'circle'` | `'rectangle'` | la forma de lo que va a llegar |
| `radius` | `'card' \| 'photo' \| 'inner' \| 'block'` | `'card'` | las esquinas de un `rectangle`, con el nombre de su token. Con otra forma no hace nada |
| `width` | `number \| string` | | cuánto mide de ancho: un número es en px, un texto es cualquier medida de CSS. Sin él, lo que mida su lugar |
| `height` | `number \| string` | | cuánto mide de alto, como `width`. La línea mide 12 sin él, al círculo le basta `width` y las demás formas lo necesitan |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso en la consola de un bloque sin alto

## Tests

| File | Description |
|---|---|
| `tests/Skeleton.svelte.test.ts` | que es el `span` de `t-skel`, con la clase de cada forma; las esquinas de cada `radius`, que solo van en un `rectangle`; su tamaño, con número o con texto; que al círculo le basta una medida; que recibe los atributos y el `style` del producto, que un lector de pantalla no oye nada de él, y el aviso de una forma sin alto (jsdom) |
| `tests/Skeleton.browser.test.ts` | que mide lo que se le pide; que cada forma y cada `radius` tienen las esquinas de su token y se ven igual que escritos a mano; que el círculo sigue redondo en una fila y en una columna; que pulsa en `--motion-pulse` y queda quieto con menos movimiento; que se distingue en claro, en oscuro y con colores forzados, y que su contenedor no dice nada de él |
