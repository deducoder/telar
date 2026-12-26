# Card

Una caja para un tema, con tres partes que siempre van en el mismo orden: cabecera, contenido y acciones. Cada una es opcional.

## Import

```js
import Card from "@deducoder/telar/components/Card.svelte";
```

## Use

```svelte
<Card title="Elemento uno" detail="Vence el 30 de diciembre">
	<p>Falta una firma.</p>
	{#snippet actions()}
		<Button variant="secondary" onclick={reject}>Rechazar</Button>
		<Button onclick={accept}>Aceptar</Button>
	{/snippet}
</Card>
```

Los textos son del producto: `title`, `detail` y `help`, y lo que lleven `status`, `options`, el contenido y `actions`. La tarjeta mide lo que su contenido.

### Parts

En la cabecera van el título (`title`), una línea de detalle (`detail`) con el estado antes (`status`, con `<Badge plain …>`) y, al final, el botón de opciones (`options`).

Debajo va el contenido, lo que el producto quiera (`t-card-body`, en 16).

Al final van las acciones (`actions`): los botones miden 40 y no llevan envoltorio; uno ocupa todo el ancho y dos se reparten en columnas iguales.

### Opening its detail

```svelte
<Card title="Elemento uno" detail="Sábados, 10:00" href="/elementos/uno">
	<p>Quedan 4 lugares.</p>
</Card>
```

La tarjeta que abre su detalle no lleva flecha ni texto de acción (`t-card--open`). Una tarjeta tiene botones o abre su detalle, no las dos cosas: los de su contenido quedarían debajo del enlace. Si una tarjeta con botones también necesita su detalle, va en sus opciones.

### Long text

Una palabra más ancha que la tarjeta se parte dentro de ella; con las clases a mano, lo que va suelto en la tarjeta fuera de `h4`, `p` y `t-card-body` no se parte.

### Written by hand

A mano, la línea de detalle son tres partes: el estado como `t-badge--plain`, un `span.t-card-sub-sep` vacío justo después y un `span` con el resto, sin el «·», que lo dibuja Telar; si el resto trae un «·» propio, escribe `&nbsp;` antes de él.

El estado con relleno, al final de la cabecera de una tarjeta escrita a mano (`t-badge`), es para un texto corto. Se corta con «…», en una línea, solo cuando no cabe: cuando dejaría al título menos que su palabra más larga, hasta 128 (en una tarjeta demasiado angosta para eso, lo que deje el estado en 44). El título conserva esa palabra, así que un título corto puede pasar a dos líneas.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | | el título de la cabecera; con `href`, el nombre del enlace |
| `detail` | `string` | | una línea bajo el título: una fecha, un lugar, qué falta |
| `href` | `string` | | la página de su detalle: toda la tarjeta se toca para abrirla, menos sus opciones; necesita `title` (sin él no hay enlace, y la tarjeta se abre con `onopen` si lo tiene), no dibuja sus `actions` y su contenido no lleva botones ni enlaces |
| `help` | `string` | | una línea al final, en una tarjeta sin `actions` |
| `current` | `boolean` | `false` | su detalle está abierto: un lector de pantalla lo dice (`aria-current`) |

## Snippets

| Snippet | Description |
|---|---|
| `status` | el estado, con `<Badge plain>`, antes de `detail` en su línea; si no cabe, se parte en varias líneas y `detail` baja completo, sin punto |
| `options` | el botón de opciones, al final de la cabecera |
| `children` | el contenido, debajo de la cabecera |
| `actions` | uno o dos botones sueltos, al final |

## Events

| Event | Signature | Description |
|---|---|---|
| `onopen` | `() => void` | al tocar la tarjeta fuera de sus botones, enlaces y campos, o con Enter o espacio cuando tiene el foco; con `href` y `title` no se llama |

## Deprecated

Mientras tanto todo se ve igual y cada una avisa una vez en desarrollo.

Con `fixed` la tarjeta siempre mide 252 de alto (`t-card--fixed`), y lo que va bajo la cabecera va en `t-card-clip`, que corta lo que no cabe sin cortar el menú de sus opciones. Sin decirlo, también la mide una tarjeta con `summary`, `total` o `totalLabel` y sin contenido. Solo con ese alto `current` dibuja el contorno de acento. Se quitan también las dos clases y ese contorno; `current` se queda.

Decide `fixed` desde el inicio: si cambia con la tarjeta ya en pantalla (también porque le llega `summary` o `total`), lo que va bajo la cabecera se vuelve a montar y pierde lo escrito y el foco; la cabecera y su menú se quedan como están. Si escribes esa tarjeta a mano con las clases, agrega `t-card-clip`; sin ella la tarjeta se ve como antes y su menú se corta en el borde.

`summary` es una línea con lo que hay en la tarjeta; `total`, una cifra con su nombre (`totalLabel`) y su ayuda debajo (`totalHelp`). Si llegan `detail` y `time`, se escribe `detail`; si llegan `options` y `end`, se dibuja `options`.

| Name | Use instead | Removed in |
|---|---|---|
| `fixed` | nada lo reemplaza: si quieres tarjetas del mismo alto, ponlo en tu código | v0.16.0 |
| `summary` | `children`: escríbelo en el contenido | v0.16.0 |
| `total` | `children`: escríbelo en el contenido, con `t-total` si quieres el mismo dibujo | v0.16.0 |
| `totalLabel` | `children`, junto con el total | v0.16.0 |
| `totalHelp` | `children`, junto con el total | v0.16.0 |
| `time` | `detail` | v0.16.0 |
| `end` | `options`, o `status` si llevaba una insignia de estado | v0.16.0 |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez en desarrollo de cada prop que se quita, y de lo que no puede usar: `href` sin `title`, o `actions` con `href`

## Tests

| File | Description |
|---|---|
| `tests/Card.svelte.test.ts` | sus tres partes y que cada una sale solo si trae algo, sus textos, el estado en la línea de detalle, cómo se abre su detalle, que con `href` no dibuja `actions` y sin `title` no dibuja el enlace, que `fixed` avisa solo cuando la pasa el producto y `current` sigue sin ella, y las props que se quitan, que se ven igual, ceden ante las nuevas y avisan una vez, y que un cambio de alto fijo no vuelve a montar la cabecera ni su menú (jsdom) |
| `tests/Card.browser.test.ts` | el alto fijo, el corte del resumen, el contorno de la tarjeta abierta, el título a todo el ancho con el estado bajo él, la letra del título y los botones de 40 que se tocan en 44 |
| `tests/CardOpen.browser.test.ts` | con `href`, que se abre al tocarla en cualquier parte, que sus opciones se tocan aparte y su menú queda sobre la tarjeta siguiente, que no lleva flecha, línea ni texto de acción, y que es un solo enlace con su título, para el teclado y el lector de pantalla |
| `tests/CardOptions.browser.test.ts` | las opciones solas o dentro de una caja, un `Tooltip`, un `Button` o un `Menu`: actúan sin abrir el detalle, se ven de 40 y se tocan en 44, y su menú queda sobre la tarjeta siguiente |
| `tests/CardParts.browser.test.ts` | la letra del título, de la línea de detalle y de la ayuda, el alto fijo con contenido y con `href`, el orden del resumen, el contenido y el total, y que un contenido vacío no deja hueco |
| `tests/CardCut.browser.test.ts` | con alto fijo, que lo que no cabe se corta en su borde, con las esquinas redondas, con el menú cerrado y abierto, y que el menú de sus opciones se ve completo, también al recorrerlo con el teclado, al cerrarse y con `href`; que una cabecera que no cabe, a lo ancho o a lo alto, se corta sin salirse, y que los anillos de foco quedan enteros |
| `tests/Card.server.test.ts` | el enlace en el HTML del servidor |
| `tests/CardFoot.browser.test.ts` | que dos botones de decisión quepan en el pie de columnas angostas |
