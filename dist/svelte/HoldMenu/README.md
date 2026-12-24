# HoldMenu

El menú de Telar que se abre al mantener con el dedo un enlace que sale de la app (otro sitio, un teléfono o un correo): marca la pieza con su presionado y abre junto a ella, abajo o arriba según quepa, Abrir, Copiar enlace y Compartir. El producto lo pone una sola vez en la raíz de su app y atiende todos los enlaces de la página; los de la app, los que el producto deja con `data-hold="menu"` y el clic derecho de una computadora no lo abren.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `openLabel` | `string` | obligatorio | La opción que lleva a donde va el enlace. |
| `copyLabel` | `string` | obligatorio | La opción que copia la dirección del enlace. |
| `shareLabel` | `string` | obligatorio | La opción que abre la hoja de compartir del teléfono; no se muestra en uno que no la tiene. |
| `label` | `string` | obligatorio | El nombre del menú para el lector de pantalla. |
| `copiedLabel` | `string` | obligatorio | Lo que dice el aviso cuando la dirección quedó copiada. |
| `copyFailedLabel` | `string` | obligatorio | Lo que dice el aviso cuando el teléfono no dejó copiarla. |

## Internal pieces

- `Toast`: avisa que la dirección quedó copiada, o que no se pudo
- `hold-menu`: decide qué enlace sale de la app, qué se copia de él y cuánto se mantiene el dedo antes de abrir el menú
- `shared/clipboard`: copia un texto con el portapapeles y, si el navegador no lo deja, con el comando viejo
- `shared/floor`: mide el lugar que queda bajo la pieza hasta la primera barra fija de la pantalla
- `shared/anchored`: a qué distancia va el menú, a qué borde de lo que lo abre se pega y cómo se coloca antes de aparecer, igual en los dos menús
- `shared/menu`: mueve el foco entre las opciones con las flechas, Inicio, Fin y la primera letra, igual en los dos menús
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/hold-menu.test.ts` | qué enlace sale de la app y qué se copia de un enlace, un teléfono y un correo (jsdom) |
| `tests/HoldMenu.browser.test.ts` | que se abre junto a una fila, una tarjeta, un botón y un enlace de texto que salen de la app, con la pieza presionada y sin que el teléfono empiece a seleccionar texto mientras el dedo sigue ahí o el menú está abierto, y que un toque corto, un dedo que se mueve, un enlace de la app, uno que el producto dejó con el menú del navegador y el clic derecho no lo abren; que cada opción lleva su ícono, que Abrir sigue el enlace, también si el teléfono no manda clic al soltar el dedo, que Copiar enlace copia y avisa, también si el teléfono no da el portapapeles, o avisa que no pudo, que Compartir abre la hoja de compartir y no aparece sin ella, que un toque fuera solo lo cierra, sin tocar lo de abajo, y Escape y el desplazamiento de la página también, que un dedo que arrastra sobre el menú no mueve la página, que se abre sobre un diálogo o una hoja abiertos, que Escape solo lo cierra a él y que tras una pulsación sin clic al soltar el siguiente toque sí lleva al enlace |
