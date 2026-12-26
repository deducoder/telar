# HoldMenu

El menú de Telar que se abre al mantener con el dedo un enlace que sale de la app (otro sitio, un teléfono o un correo): marca la pieza con su presionado y abre junto a ella, abajo o arriba según quepa, Abrir, Copiar enlace y Compartir. El producto lo pone una sola vez en la raíz de su app y atiende todos los enlaces de la página; los de la app, los que el producto deja con `data-hold="menu"` y el clic derecho de una computadora no lo abren.

## Import

```js
import HoldMenu from "@deducoder/telar/components/HoldMenu.svelte";
```

## Use

```svelte
<HoldMenu
	label="Enlace"
	openLabel="Abrir"
	copyLabel="Copiar enlace"
	shareLabel="Compartir"
	copiedLabel="Enlace copiado"
	copyFailedLabel="No se pudo copiar el enlace"
/>
```

Va una sola vez en la raíz de la app, no en cada enlace. Sin `HoldMenu`, ningún enlace abre menú al mantenerlo.

### Which links

Atiende cualquier enlace de la página que sale de la app (otro sitio, `tel:` o `mailto:`) cuando se mantiene con el dedo medio segundo sin moverlo. Un toque corto lleva al enlace y un dedo que se mueve desplaza la página.

Un enlace de la app, uno con `data-hold="menu"` y el clic derecho de una computadora no lo abren.

### Options

Son Abrir, Copiar enlace y Compartir, cada una con su ícono:

- Abrir sigue el propio enlace, con su `target` y lo que el producto escuche en él.
- Copiar enlace copia su dirección (de un `tel:` o un `mailto:`, el número o el correo, sin el esquema) y lo dice con un `Toast`.
- Compartir abre la hoja de compartir del teléfono.

### Place and motion

Marca la pieza con su presionado (`is-active`) y abre junto a ella el mismo menú de `Menu`, que se mueve y se coloca igual: abajo o arriba según quepa sobre las barras fijas, pegado al borde derecho de la pieza o al margen izquierdo de la pantalla si así no cabe. Llega entero desplazándose 8 px y se va por el mismo camino, más rápido.

### Closing

Un toque fuera del menú solo lo cierra, sin llegar a lo que hay debajo; Escape y el desplazamiento de la página también lo cierran. Un dedo que arrastra sobre el menú no mueve la página de atrás.

### Keyboard

Con un teclado se recorre con las flechas, Inicio, Fin y la primera letra.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `openLabel` | `string` | obligatorio | el texto de la opción que lleva a donde va el enlace |
| `copyLabel` | `string` | obligatorio | el texto de la opción que copia la dirección del enlace |
| `shareLabel` | `string` | obligatorio | el texto de la opción que abre la hoja de compartir del teléfono con la dirección; no se muestra en uno que no la tiene |
| `label` | `string` | obligatorio | el nombre del menú para un lector de pantalla |
| `copiedLabel` | `string` | obligatorio | lo que dice el aviso cuando la dirección quedó copiada |
| `copyFailedLabel` | `string` | obligatorio | lo que dice el aviso cuando el teléfono no dejó copiarla |

## Internal pieces

- `Toast`: avisa que la dirección quedó copiada, o que no se pudo
- `hold-menu`: decide qué enlace sale de la app, qué se copia de él y cuánto se mantiene el dedo antes de abrir el menú
- `shared/clipboard`: copia un texto con el portapapeles y, si el navegador no lo deja, con el comando viejo
- `shared/floor`: mide el lugar que queda bajo la pieza hasta la primera barra fija de la pantalla
- `shared/anchored`: a qué distancia va el menú, a qué borde de lo que lo abre se pega y cómo se coloca antes de aparecer, igual en los dos menús
- `shared/top-layer`: lo dibuja encima de un menú que ya está sobre su caja, cuando el enlace es una de sus opciones
- `shared/menu`: mueve el foco entre las opciones con las flechas, Inicio, Fin y la primera letra, igual en los dos menús
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/hold-menu.test.ts` | qué enlace sale de la app y qué se copia de un enlace, un teléfono y un correo (jsdom) |
| `tests/HoldMenu.browser.test.ts` | que se abre junto a una fila, una tarjeta, un botón y un enlace de texto que salen de la app, con la pieza presionada y sin que el teléfono empiece a seleccionar texto mientras el dedo sigue ahí o el menú está abierto, y que un toque corto, un dedo que se mueve, un enlace de la app, uno que el producto dejó con el menú del navegador y el clic derecho no lo abren; que cada opción lleva su ícono, que Abrir sigue el enlace, también si el teléfono no manda clic al soltar el dedo, que Copiar enlace copia y avisa, también si el teléfono no da el portapapeles, o avisa que no pudo, que Compartir abre la hoja de compartir y no aparece sin ella, que un toque fuera solo lo cierra, sin tocar lo de abajo, y Escape y el desplazamiento de la página también, que un dedo que arrastra sobre el menú no mueve la página, que se abre sobre un diálogo o una hoja abiertos, que Escape solo lo cierra a él y que tras una pulsación sin clic al soltar el siguiente toque sí lleva al enlace |
