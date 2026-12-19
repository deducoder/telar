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

- `shared/floor`: mide el lugar que queda bajo el botón hasta la primera barra fija de la pantalla
- `shared/menu`: mueve el foco entre las opciones con las flechas, Inicio, Fin y la primera letra, y pega el menú al borde derecho de lo que lo abre o al margen izquierdo de la pantalla, igual en los dos menús
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Menu.svelte.test.ts` | la apertura, los iconos, las opciones que no aplican, los enlaces y el disparador enlace (jsdom) |
| `tests/Menu.browser.test.ts` | dónde se coloca, la opción que no aplica y Escape dentro de una hoja |
| `tests/Menu.up.browser.test.ts` | hacia dónde abre, cómo se pliega y su disparador mientras está abierto |
