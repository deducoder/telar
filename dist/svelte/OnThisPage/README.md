# OnThisPage

Índice de las secciones de la página que marca la actual: como riel, como fila que abre una hoja, como barra con avance o como fila de pastillas que se queda arriba.

## Import

```js
import OnThisPage from "telar/components/OnThisPage.svelte";
```

## Use

Textos del producto: `label`, `closeLabel` y `sections`. La lista sale de los encabezados de la página (h2, y h3 como `sub`), nunca de una lista escrita a mano; los `id` los pone quien arma la página.

Marca con `aria-current="true"` (y con el acento, `t-toc`) la sección que está en pantalla: la última cuyo encabezado ya llegó al lugar donde lo deja un salto (su arriba menos su `scroll-margin-top`, con 2 px de tolerancia), la primera mientras ninguna llega y la última al final de la página, aunque sea tan corta que nunca llegue arriba. Lee el desplazamiento de la ventana (`scroll` y `resize`), sin temporizadores ni cuadros de animación; `current` se puede ligar con `bind:current` para saber cuál es.

Elegir una sección lleva la página a su encabezado (`scrollIntoView` con `block: "start"`, así que el `scroll-margin-top` del encabezado deja su lugar bajo una barra fija), la marca al instante y deja `#id` en la dirección con `history.replaceState`, sin sumar una entrada al historial; una dirección que ya trae `#id` abre la página en esa sección, también si el encabezado llega después de la lista. El salto es suave y, con `prefers-reduced-motion`, instantáneo: el componente no anima nada por su cuenta.

Por omisión es el riel de las pantallas anchas: `nav.t-toc` con su encabezado `t-toc-h` y un enlace por sección (`t-toc-sub` en las de segundo nivel); el producto lo coloca, fijo a la derecha en 224 de ancho si quiere. Con `compact` (un teléfono; el ancho en que se compacta lo decide quien lo usa) es una fila `t-tocrow` de 56 con el icono de lista, "En esta página" y debajo, en el texto fuerte, la sección actual: al tocarla abre una `Sheet` con la lista (`t-toc t-toc--sheet`, la actual marcada), y tocar una sección cierra la hoja y, cuando el foco ya volvió a la fila, lleva a ella. La fila no se queda fija por sí sola: para que diga la sección mientras la persona baja, el producto la pega bajo su barra (`position: sticky`).

Con `pills` (un teléfono con secciones que se recorren de lado) es la fila de pastillas que sigue al contenido, `nav.t-pills--scroll.t-pills--follow`: se queda pegada arriba de la página, con un enlace `a.t-pill` por sección y ninguno para una sección dentro de otra, que marca la pastilla de la sección en la que está. La pastilla de la sección en pantalla lleva `is-on` y `aria-current="true"`, y la fila se desliza de lado hasta que se ve entera, moviendo solo la fila y nunca bajo un dedo que la está deslizando. La pastilla tocada sigue marcada mientras la página va a su sección, sin pasar por las del camino. Sin JavaScript ninguna pastilla está marcada y cada una lleva a su sección por su `href`. Va en el flujo de la página, no dentro de otra caja, o se pegaría solo dentro de esa caja.

Con `progress` es la barra con avance (un `nav` con la clase `t-tocbar`, en lugar del riel y de la fila). Muestra la sección en pantalla, su posición entre el total (las subsecciones también cuentan) y un segmento de avance por sección. La barra solo dice dónde va la página: no es un botón, no abre lista ni hoja y no lleva flechas; las secciones se eligen en el riel o en la fila. Con `breadcrumbs`, todos los niveles hasta esta página (`label` y `href`, como en `Breadcrumbs`), `breadcrumbsLabel`, el nombre de esa ruta para un lector de pantalla, y `title`, el `id` del título de la página, la segunda línea dice la ruta antes de la posición cuando el título pasa bajo lo que tapa la parte de arriba, donde la barra se pega («Foundations / Radius · 1 de 3»). Desde 1024 es `Breadcrumbs`, con un enlace a cada nivel de arriba; en un teléfono son los mismos nombres como texto. Llega con un fundido en `--motion-base`, sin él con movimiento reducido, y se va cuando el título regresa. Con una sola sección muestra solo su nombre y sin secciones no se dibuja.

Reglas de uso: para decir la sección en pantalla bajo la barra de arriba, en cualquier tamaño; junto al riel, que es donde se eligen las secciones; fuera de eso, una variante por pantalla, nunca dos a la vez. Un nombre largo pasa a dos líneas y no se corta. La barra no se queda fija por sí sola: el producto la pega bajo su barra superior (`position: sticky`) y da a cada encabezado un `scroll-margin-top` que sume las dos alturas. Sin `progress`, el riel y la fila se ven y funcionan igual.

En las tres formas, las secciones pueden estar en un contenedor con desplazamiento propio (un panel, un recuadro): el componente lo reconoce solo, marca por el desplazamiento de ese contenedor y al saltar mueve solo ese contenedor, no la página.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `sections` | `PageSection[]` | obligatorio | la lista de `{ id, title, sub? }`: el `id` del encabezado de la sección en la página, su título y `sub` para una sección dentro de otra, que va con sangría |
| `label` | `string` | obligatorio | "En esta página": el encabezado de la lista, el nombre del `nav`, la línea de la fila y el título de la hoja |
| `closeLabel` | `string` | obligatorio | el nombre del botón de cerrar de la hoja |
| `compact` | `boolean` | `false` | |
| `progress` | `boolean` | `false` | |
| `breadcrumbs` | `{ label: string; href: string }[]` | | todos los niveles hasta esta página, que es el último: la barra los dice antes de la posición cuando el título se fue, como enlaces desde 1024 y como texto en un teléfono |
| `breadcrumbsLabel` | `string` | | el nombre de esa ruta para un lector de pantalla; obligatorio con `breadcrumbs` |
| `where` | `string` | | deprecado: usa `breadcrumbs`; las migas de la página en un solo texto |
| `title` | `string` | | el `id` del título de la página, cuya salida trae las migas |
| `pills` | `boolean` | `false` | una fila de pastillas que se queda arriba; las secciones que van después de ella quedan justo debajo al elegir una pastilla, sin `scroll-margin-top` propio |
| `position` | `(n: number, total: number) => string` | | una función `(n, total) => string` ("5 de 10"), que pide `progress` |
| `address` | `boolean` | `true` | con `address={false}` elegir una sección no deja `#id` en la dirección, para donde la dirección no es de esas secciones |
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
