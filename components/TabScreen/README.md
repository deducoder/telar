# TabScreen

El marco de una pantalla de pestaña: la cabecera arriba, el contenido en una columna de hasta 480 y la barra de pestañas fija abajo, con el espacio de abajo ya calculado. Un producto sin pestañas la usa igual: sin `tabs` es la misma pantalla sin la barra. Una pantalla que también va en escritorio usa `AppShell`, que desde 1024 la dibuja como `DesktopShell` sin esperar a JavaScript.

## Import

```js
import TabScreen from "@deducoder/telar/components/TabScreen.svelte";
```

## Use

El marco de una pantalla de pestaña, con el marcado de `t-screen`: `title` en la cabecera (`t-pagehead--tab`), `actions` a su derecha (crear, en la mitad izquierda de la pastilla `t-headpill`, o solo si no hay alternativa; la pantalla de pestaña no lleva botón flotante), `children` debajo, en una columna de hasta 480, centrada, a 16 de los lados y 24 entre bloques, y la barra de pestañas (`TabBar`, con sus `tabs`, `current`, `label`, `onselect` y `onreselect`) fija a 24 del fondo, o justo arriba de la rayita de inicio en un iPhone que la tiene; en Safari del iPhone, unos 24 arriba de la barra de Safari. `tabs`, `current` y `label` van juntos y son opcionales: sin `tabs`, o con la lista vacía, es la misma pantalla sin la barra de pestañas, y la barra de resumen va en el lugar de ellas.

Telar calcula el espacio de abajo por lo que está fijo: al final de la lista, el último elemento se detiene 24 arriba de la barra de pestañas, o de la barra de resumen cuando está. Una pantalla que no llena el alto no se desplaza. Se desplaza la página, no un contenedor propio.

Al cambiar de pestaña, la página que se va se desvanece hacia el lado contrario y la nueva llega 24 desde el lado de la pestaña tocada, sin verse nunca encimadas, mientras la barra de abajo se queda quieta y su marca se desliza. Las acciones de la cabecera (la pastilla `t-headpill` o una acción sola) se quedan en su lugar y toman el ancho de las de la nueva página con el mismo resorte que la marca: los íconos que se van se encogen, los nuevos crecen y uno que está en las dos se desliza a su lugar. Si solo una de las dos páginas tiene acciones, sus acciones se desvanecen o aparecen en su lugar, con su tamaño. Lo hace `changePage` de `@deducoder/telar/page-change.js` con una transición de vista, y el producto la llama desde su navegación, antes de que cambie la página:

```js
import { onNavigate } from "$app/navigation";
import { changePage } from "@deducoder/telar/page-change.js";

onNavigate((navigation) => changePage(navigation));
```

Con movimiento reducido la página solo hace un fundido corto y las acciones toman su tamaño sin animación. Un navegador sin transiciones de vista cambia la página sin animación.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `back` | `{ href: string; label: string }` | | la flecha atrás de una página abierta desde otra, sobre el título; la barra, si la hay, sigue con su pestaña marcada |
| `tabs` | `Tab[]` | | las pestañas de la barra; sin ellas, o con la lista vacía, no hay barra |
| `current` | `number` | | obligatorio con `tabs`: la pestaña donde está la persona |
| `label` | `string` | | obligatorio con `tabs`: el nombre de la barra para el lector de pantalla |

## Snippets

| Snippet | |
|---|---|
| `actions` | opcional |
| `children` | obligatorio |
| `summary` | opcional; recibe la barra de resumen (`SummaryBar`), que se coloca sola 16 arriba de las pestañas, sin `withTabBar` |

## Events

| Evento | Firma |
|---|---|
| `onselect` | `(index: number) => void` |
| `onreselect` | `(index: number) => void` |

## Internal pieces

- `TabBar`: la barra de pestañas, dentro de su envoltura fija, cuando hay `tabs`
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TabScreen.svelte.test.ts` | el cuerpo con la cabecera, la barra de resumen y la barra de pestañas, en ese orden, crear en la cabecera y la flecha atrás sobre el título; sin pestañas, o con la lista vacía, no hay barra (jsdom) |
| `tests/TabScreen.browser.test.ts` | el mismo marco y el mismo espacio de abajo que las clases solas, con lista larga, barra de resumen y una sola cosa, con pestañas y sin ellas, y la flecha atrás arriba con el título 12 debajo a 390; lo que toma el foco al pie queda arriba de la barra de pestañas, de la de resumen o del seguimiento que ella lleva, con su línea de error a la vista |
| `tests/TabScreen.page-change.browser.test.ts` | el cambio de pestaña con `changePage`: un toque de pestaña que no cambió la página no deja su paso de lado a un enlace posterior; la página sale hacia el lado contrario y la nueva llega 24 desde el lado de la pestaña tocada, sin encimarse; la barra se queda quieta y su marca se desliza; la pastilla de acciones cambia de ancho con el resorte, con los íconos que se van, los que llegan y el que se desliza, o se desvanece o aparece con su tamaño si solo una página tiene acciones; con Atrás o un enlace la página solo se funde, y con movimiento reducido hace un fundido corto sin resorte; sin transiciones de vista cambia sin animación |
