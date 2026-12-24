# TabScreen

El marco de una pantalla de pestaña: la cabecera arriba, el contenido en una columna de hasta 480 y la barra de pestañas fija abajo, con el espacio de abajo ya calculado. Un producto sin pestañas la usa igual: sin `tabs` es la misma pantalla sin la barra. Una pantalla que también va en escritorio usa `AppShell`, que desde 1024 la dibuja como `DesktopShell` sin esperar a JavaScript.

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
| `summary` | opcional |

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
