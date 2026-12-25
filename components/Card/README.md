# Card

Una caja para un tema, con tres partes que siempre van en el mismo orden: cabecera, contenido y acciones. Cada una es opcional.

El estado con relleno, al final de la cabecera de una tarjeta escrita a mano (`t-badge`), es para un texto corto. Se corta con «…», en una línea, solo cuando no cabe: cuando dejaría al título menos que su palabra más larga, hasta 128 (en una tarjeta demasiado angosta para eso, lo que deje el estado en 44). El título conserva esa palabra, así que un título corto puede pasar a dos líneas.

## Import

```js
import Card from "telar/components/Card.svelte";
```

## Use

Textos del producto: `title`, `detail` y `help`, y lo que lleven `status`, `options`, el contenido y `actions`.

En la cabecera van el título (`title`), una línea de detalle (`detail`) con el estado antes (`status`, con `<Badge plain …>`) y, al final, el botón de opciones (`options`). Debajo va el contenido, lo que el producto quiera (`t-card-body`, en 16). Al final van las acciones (`actions`): los botones van sueltos, sin envoltorio, y miden 40; uno ocupa todo el ancho y dos se reparten en columnas iguales. Sin acciones puede llevar una línea de ayuda (`help`). Mide lo que su contenido. Si escribes la tarjeta a mano con las clases, agrega `t-card-clip`; sin ella la tarjeta se ve como antes y su menú se corta en el borde. `fixed`, `t-card--fixed` y `t-card-clip` se quitan en v0.16.0, sin reemplazo, y con ellas el contorno de acento de la tarjeta abierta; `current` se queda y sigue poniendo `aria-current`. Mientras tanto se ven igual, y `fixed` avisa una vez en desarrollo. A mano, la línea de detalle son tres partes: el estado como `t-badge--plain`, un `span.t-card-sub-sep` vacío justo después y un `span` con el resto, sin el «·», que lo dibuja Telar; si el resto trae un «·» propio, escribe `&nbsp;` antes de él. Una palabra más ancha que la tarjeta se parte dentro de ella; con las clases a mano, lo que va suelto en la tarjeta fuera de `h4`, `p` y `t-card-body` no se parte.

Con `href`, toda la tarjeta se toca para abrir su detalle, sin flecha ni texto de acción (`t-card--open`): es un solo enlace, con el título como nombre, y solo su botón de opciones se toca aparte. Una tarjeta tiene botones o abre su detalle, no las dos cosas: con `href` no se dibujan sus `actions`, y su contenido no lleva botones ni enlaces, que quedarían debajo del enlace. Si una tarjeta con botones también necesita su detalle, va en sus opciones.

Mientras tanto, las props que se quitan en v0.16.0 se ven igual, con el alto fijo de 252, y cada una avisa una vez en desarrollo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | | con `href`, el nombre del enlace |
| `detail` | `string` | | una línea bajo el título: una fecha, un lugar, qué falta; si también llega `time`, se escribe `detail` |
| `href` | `string` | | la página de su detalle: toda la tarjeta se toca para abrirla, menos sus opciones; necesita `title` (sin él no hay enlace, y la tarjeta se abre con `onopen` si lo tiene), no lleva `actions` y su contenido no lleva botones ni enlaces |
| `help` | `string` | | una línea al final, en una tarjeta sin `actions` |
| `fixed` | `boolean` | `false`; `true` con `summary`, `total` o `totalLabel` y sin contenido | siempre mide 252 de alto (`t-card--fixed`); lo que va bajo la cabecera va en `t-card-clip`, que corta lo que no cabe sin cortar el menú de sus opciones. Deprecada: se quita en v0.16.0 y nada la reemplaza |
| `current` | `boolean` | `false` | su detalle está abierto (`aria-current`); el contorno de acento solo sale con alto fijo, que se quita en v0.16.0 |
| `summary` | `string` | | se quita en v0.16.0: va en el contenido |
| `total` | `string` | | se quita en v0.16.0: va en el contenido |
| `totalLabel` | `string` | | se quita en v0.16.0: va en el contenido |
| `totalHelp` | `string` | | se quita en v0.16.0: va en el contenido |
| `time` | `string` | | se quita en v0.16.0: usa `detail` |

Decide `fixed` desde el inicio: si cambia con la tarjeta ya en pantalla (también porque le llega `summary` o `total`), lo que va bajo la cabecera se vuelve a montar y pierde lo escrito y el foco; la cabecera y su menú se quedan como están.

## Snippets

| Snippet | |
|---|---|
| `status` | el estado, con `<Badge plain>`, antes de `detail` en su línea; si no cabe, se parte en varias líneas y `detail` baja completo, sin punto |
| `options` | el botón de opciones, al final de la cabecera; si también llega `end`, se dibuja `options` |
| `children` | el contenido |
| `actions` | uno o dos botones sueltos, al final |
| `end` | se quita en v0.16.0: usa `options` |

## Events

| Evento | Firma |
|---|---|
| `onopen` | `() => void`; con `href` y `title` no se llama |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez en desarrollo de cada prop que se quita en v0.16.0, y de lo que no puede usar: `href` sin `title`, o `actions` con `href`

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Card.svelte.test.ts` | sus tres partes y que cada una sale solo si trae algo, sus textos, el estado en la línea de detalle, cómo se abre su detalle, que con `href` no dibuja `actions` y sin `title` no dibuja el enlace, que `fixed` avisa solo cuando la pasa el producto y `current` sigue sin ella, y las props que se quitan, que se ven igual, ceden ante las nuevas y avisan una vez, y que un cambio de alto fijo no vuelve a montar la cabecera ni su menú (jsdom) |
| `tests/Card.browser.test.ts` | el alto fijo, el corte del resumen, el contorno de la tarjeta abierta, el título a todo el ancho con el estado bajo él, la letra del título y los botones de 40 que se tocan en 44 |
| `tests/CardOpen.browser.test.ts` | con `href`, que se abre al tocarla en cualquier parte, que sus opciones se tocan aparte y su menú queda sobre la tarjeta siguiente, que no lleva flecha, línea ni texto de acción, y que es un solo enlace con su título, para el teclado y el lector de pantalla |
| `tests/CardOptions.browser.test.ts` | las opciones solas o dentro de una caja, un `Tooltip`, un `Button` o un `Menu`: actúan sin abrir el detalle, se ven de 40 y se tocan en 44, y su menú queda sobre la tarjeta siguiente |
| `tests/CardParts.browser.test.ts` | la letra del título, de la línea de detalle y de la ayuda, el alto fijo con contenido y con `href`, el orden del resumen, el contenido y el total, y que un contenido vacío no deja hueco |
| `tests/CardCut.browser.test.ts` | con alto fijo, que lo que no cabe se corta en su borde, con las esquinas redondas, con el menú cerrado y abierto, y que el menú de sus opciones se ve completo, también al recorrerlo con el teclado, al cerrarse y con `href`; que una cabecera que no cabe, a lo ancho o a lo alto, se corta sin salirse, y que los anillos de foco quedan enteros |
| `tests/Card.server.test.ts` | el enlace en el HTML del servidor |
| `tests/CardFoot.browser.test.ts` | que dos botones de decisión quepan en el pie de columnas angostas |
