# TabScreen

El marco de una pantalla de pestaña: la cabecera arriba, el contenido en una columna de hasta 480 y la barra de pestañas fija abajo, con el espacio de abajo ya calculado. Un producto sin pestañas la usa igual: sin `tabs` es la misma pantalla sin la barra. Una pantalla que también va en escritorio usa `AppShell`, que desde 1024 la dibuja como `DesktopShell` sin esperar a JavaScript.

## Import

```js
import TabScreen from "@deducoder/telar/components/TabScreen.svelte";
```

## Use

```svelte
<TabScreen title="Lista" {tabs} current={1} label="Secciones">
	<p>El contenido de la pantalla.</p>
</TabScreen>
```

El marco lleva el marcado de `t-screen`: `title` en la cabecera (`AppBar`), `actions` a su derecha, `children` debajo y la barra de pestañas (`TabBar`) fija abajo.

### Header actions

`actions` lleva crear, en la mitad izquierda de la pastilla `t-headpill`, o solo si no hay alternativa. Con `back` van en la línea de la flecha, y el título debajo. La pantalla de pestaña no lleva botón flotante.

### Tab bar

`TabBar` recibe `tabs`, `current`, `label`, `onselect` y `onreselect`. Va fija a 24 del fondo, o justo arriba de la rayita de inicio en un iPhone que la tiene; en Safari del iPhone, unos 24 arriba de la barra de Safari.

`tabs`, `current` y `label` van juntos y son opcionales: sin `tabs`, o con la lista vacía, es la misma pantalla sin la barra de pestañas, y la barra de resumen va en el lugar de ellas.

### Space and scroll

El contenido va en una columna de hasta 480, centrada, a 16 de los lados y 24 entre bloques. Telar calcula el espacio de abajo por lo que está fijo: al final de la lista, el último elemento se detiene 24 arriba de la barra de pestañas, o de la barra de resumen cuando está.

Una pantalla que no llena el alto no se desplaza. Se desplaza la página, no un contenedor propio.

### Change of tab

Lo hace `changePage` de `@deducoder/telar/page-change.js` con una transición de vista, y el producto la llama desde su navegación, antes de que cambie la página:

```js
import { onNavigate } from "$app/navigation";
import { changePage } from "@deducoder/telar/page-change.js";

onNavigate((navigation) => changePage(navigation));
```

La página que se va se desvanece hacia el lado contrario y la nueva llega 24 desde el lado de la pestaña tocada, sin verse nunca encimadas, mientras la barra de abajo se queda quieta y su marca se desliza.

Con movimiento reducido la página solo hace un fundido corto y las acciones toman su tamaño sin animación. Un navegador sin transiciones de vista cambia la página sin animación.

### Actions in the change of tab

Las acciones de la cabecera (la pastilla `t-headpill` o una acción sola) se quedan en su lugar y toman el ancho de las de la nueva página con el mismo resorte que la marca: los íconos que se van se encogen, los nuevos crecen y uno que está en las dos se desliza a su lugar.

Si solo una de las dos páginas tiene acciones, sus acciones se desvanecen o aparecen en su lugar, con su tamaño.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | obligatorio | el nombre de la pantalla, el `h1` de su cabecera |
| `subtitle` | `string` | | una frase debajo del título |
| `back` | `{ href: string; label: string; name?: string }` | | la flecha atrás de una página abierta desde otra, sobre el título; la barra, si la hay, sigue con su pestaña marcada |
| `actions` | `{ label: string; icon: string; onclick?: () => void; href?: string }[] \| Snippet` | | las acciones de la cabecera, como en `AppBar`: una lista, con la principal primero, o tus propios botones en un snippet, uno solo o la pastilla `t-headpill` |
| `moreLabel` | `string` | `'Más opciones'` | el nombre del botón que abre el menú, cuando `actions` es una lista |
| `actionsLabel` | `string` | `'Acciones de la página'` | lo que se oye al llegar a los dos botones juntos de esa lista |
| `sticky` | `boolean` | `false` | al desplazar, los botones de la cabecera se quedan arriba y el título los acompaña |
| `tabs` | `Tab[]` | | las pestañas de la barra, con la misma forma que en `TabBar`; sin ellas, o con la lista vacía, no hay barra |
| `current` | `number` | | obligatorio con `tabs`: la pestaña donde está la persona |
| `label` | `string` | | obligatorio con `tabs`: el nombre de la barra para el lector de pantalla |

## Snippets

| Snippet | Description |
|---|---|
| `status` | opcional; el estado de lo que muestra la pantalla, un `Badge` debajo del título |
| `children` | obligatorio; el contenido de la pantalla, debajo de la cabecera |
| `summary` | opcional; recibe la barra de resumen (`SummaryBar`), que se coloca sola 16 arriba de las pestañas, sin `withTabBar` |

## Events

| Event | Signature | Description |
|---|---|---|
| `onselect` | `(index: number) => void` | al tocar una pestaña que no es la actual, antes de que su enlace cambie de página; recibe su índice |
| `onreselect` | `(index: number) => void` | al tocar la pestaña actual en su propia página, que además sube al inicio; recibe su índice |

## Internal pieces

- `AppBar`: la cabecera, siempre con su forma de teléfono
- `TabBar`: la barra de pestañas, dentro de su envoltura fija, cuando hay `tabs`
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/TabScreen.svelte.test.ts` | el cuerpo con la cabecera, la barra de resumen y la barra de pestañas, en ese orden, crear en la cabecera y la flecha atrás sobre el título; sin pestañas, o con la lista vacía, no hay barra (jsdom) |
| `tests/TabScreen.browser.test.ts` | el mismo marco y el mismo espacio de abajo que las clases solas, con lista larga, barra de resumen y una sola cosa, con pestañas y sin ellas, y la flecha atrás arriba con las acciones en su línea y el título 12 debajo a 390; la frase debajo del título y la cabecera que se queda al desplazar; lo que toma el foco al pie queda arriba de la barra de pestañas, de la de resumen o de lo que ella lleva arriba, con su línea de error a la vista |
| `tests/TabScreen.page-change.browser.test.ts` | el cambio de pestaña con `changePage`: un toque de pestaña que no cambió la página no deja su paso de lado a un enlace posterior; la página sale hacia el lado contrario y la nueva llega 24 desde el lado de la pestaña tocada, sin encimarse; la barra se queda quieta y su marca se desliza; la pastilla de acciones cambia de ancho con el resorte, con los íconos que se van, los que llegan y el que se desliza, o se desvanece o aparece con su tamaño si solo una página tiene acciones; con Atrás o un enlace la página solo se funde, y con movimiento reducido hace un fundido corto sin resorte; sin transiciones de vista cambia sin animación |
