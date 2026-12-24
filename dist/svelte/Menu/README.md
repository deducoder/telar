# Menu

Menú anclado al botón que lo abre, con acciones y enlaces.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `items` | `Item[]` | obligatorio | |
| `label` | `string` | obligatorio | |
| `triggerClass` | `string` | `''` | |
| `triggerHref` | `string` | | |
| `center` | `boolean` | `false` | |
| `open` | `boolean` | `false` | enlazable |
| `triggerHold` | `'menu' \| 'none'` | | |

## Snippets

| Snippet | |
|---|---|
| `trigger` | obligatorio |

## Events

| Evento | Firma |
|---|---|
| `onselect` | `(value: string) => void` |

## Internal pieces

- `shared/anchored`: coloca el menú a 8 de su botón, pegado a su borde derecho o al margen izquierdo de la pantalla y hacia donde hay lugar, y lo cierra con un toque afuera o con Escape
- `shared/menu`: mueve el foco entre las opciones con las flechas, Inicio, Fin y la primera letra, igual en los dos menús
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Menu.svelte.test.ts` | la apertura, los iconos, las opciones que no aplican, los enlaces y el disparador enlace (jsdom) |
| `tests/Menu.browser.test.ts` | dónde se coloca, la opción que no aplica y Escape dentro de una hoja |
| `tests/Menu.outside.browser.test.ts` | tocar fuera cierra el menú y llega a lo que se toca, sin mover la página |
| `tests/Menu.up.browser.test.ts` | hacia dónde abre, cómo se pliega y su disparador mientras está abierto |
