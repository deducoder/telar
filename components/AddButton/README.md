# AddButton

Agregar a lo que crece: «Agregar…» como terciaria chica con el «+», centrada debajo de una lista o de un grupo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `href` | `string` | | lleva a agregar en otra pantalla con un enlace, también sin JavaScript |
| `disabled` | `boolean` | `false` | es un botón deshabilitado, también con `href` |

## Events

| Evento | Firma |
|---|---|
| `onclick` | `(event: MouseEvent) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/AddButton.svelte.test.ts` | la terciaria chica con su «+», la acción al tocarla, el enlace con `href` y el botón deshabilitado, también con `href` (jsdom) |
| `tests/AddButton.server.test.ts` | el enlace que dibuja el servidor, que lleva a agregar sin JavaScript |
| `tests/AddButton.browser.test.ts` | el mismo tamaño y el mismo centro que las clases solas, también con una etiqueta larga en un teléfono de 320 |
