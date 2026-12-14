# BottomAction

La única primaria de una pantalla, fija al pie: una primaria de bloque centrada hasta 432, con su sombra, a 24 del fondo o del área segura, en la línea de la barra de pestañas.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `href` | `string` | | lleva a su destino con un enlace, también sin JavaScript |
| `icon` | `string` | | |
| `quiet` | `boolean` | `false` | se ve a la mitad y sin sombra, pero responde |
| `disabled` | `boolean` | `false` | |
| `busy` | `boolean` | `false` | |
| `busyLabel` | `string` | | |

## Events

| Evento | Firma |
|---|---|
| `onclick` | `(event: MouseEvent) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/BottomAction.svelte.test.ts` | la primaria de bloque y su acción, el enlace con `href`, quieto que responde, la espera de 300 ms que no acepta otro toque, deshabilitado aun con `href` y su ícono (jsdom) |
| `tests/BottomAction.server.test.ts` | el enlace que dibuja el servidor, que lleva a su destino sin JavaScript |
| `tests/BottomAction.browser.test.ts` | el mismo tamaño, el mismo apoyo y el mismo aire al final de la lista que las clases solas, y la espera sin girar con movimiento reducido |
