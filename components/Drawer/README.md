# Drawer

Lo que está detrás de la página en un teléfono, como el contenido de un sitio: la página entera, con su barra de arriba, se hace a un lado y lo deja a la vista.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `label` | `string` | obligatorio | |
| `closeLabel` | `string` | obligatorio | |

## Snippets

| Snippet | |
|---|---|
| `behind` | obligatorio: lo que la página deja a la vista, como la lista de contenido |
| `children` | obligatorio: la página, con su barra de arriba |

## Internal pieces

- `Layer`: fija la página donde estaba, atrapa el foco, cierra con Escape y regresa el foco a quien la abrió
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Drawer.svelte.test.ts` | cerrado, la página es la página sin nada más; abierto, lo de detrás con su nombre (jsdom) |
| `tests/Drawer.browser.test.ts` | la página a un lado con su barra y donde se leía, 64 a la vista con esquinas de bloque y sombra, sin velo, quieta y fuera del alcance, el foco detrás, su movimiento con y sin menos movimiento; se cierra desde la orilla, su botón o Escape con el foco de vuelta y la página donde se leía, al elegir una página sin regresar el foco, no se abre deslizando desde la orilla, cerrado, antes y después de abrirse, la página no tiene posición, transformación ni capa propia, y usado de prisa: cerrado antes de moverse, abierto otra vez mientras regresa, o con un enlace a un lugar de la misma página |
