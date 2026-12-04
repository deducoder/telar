# TabScreen

El marco de una pantalla de pestaña: la cabecera arriba, el contenido en una columna de hasta 480 y la barra de pestañas fija abajo, con el espacio de abajo ya calculado.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `tabs` | `Tab[]` | obligatorio | |
| `current` | `number` | obligatorio | |
| `label` | `string` | obligatorio | |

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

- `TabBar`: la barra de pestañas, dentro de su envoltura fija
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TabScreen.svelte.test.ts` | el cuerpo con la cabecera, la barra de resumen y la barra de pestañas, en ese orden, y crear en la cabecera (jsdom) |
| `tests/TabScreen.browser.test.ts` | el mismo marco y el mismo espacio de abajo que las clases solas, con lista larga, barra de resumen y una sola cosa |
