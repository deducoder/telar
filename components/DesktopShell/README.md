# DesktopShell

Marco de una pantalla de escritorio, desde 1024 de ancho: navegación, bloque principal y panel lateral opcional. Una pantalla que también va en teléfono usa `AppShell`: se escribe una vez y el CSS elige el marco por el ancho, de modo que el servidor ya manda el escritorio desde 1024 y el teléfono abajo, sin esperar a JavaScript y sin parpadear; elegir entre `DesktopShell` y `TabScreen` con `matchMedia` hace que el primer dibujo sea siempre el de teléfono.

## Import

```js
import DesktopShell from "telar/components/DesktopShell.svelte";
```

## Use

Texto del producto: `title`.

El marco de una pantalla de escritorio, de 1024 en adelante (`t-desk`): tres bloques en una fila, con 16 de margen de la página y 24 entre ellos, y nada flota sobre el tablero. `nav` es la navegación, `children` es el bloque principal (`t-desk-main`) con su encabezado (`t-desk-head`: el `title` como h1 de 32/40 y, al final, los botones del snippet `actions`) y `panel`, si hay uno, es el panel lateral, el tercer bloque, dentro del flujo de la página. Por debajo de 1024 el marco no se usa: la pantalla conserva la barra de pestañas de 06 Navigation, y el producto decide cuál dibuja.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `back` | `{ href: string; label: string }` | | la flecha atrás de una página abierta desde otra, a la izquierda del título |

## Snippets

| Snippet | |
|---|---|
| `nav` | obligatorio |
| `actions` | opcional |
| `panel` | opcional |
| `children` | obligatorio |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/DesktopShell.svelte.test.ts` | los bloques y el encabezado, con y sin flecha atrás (jsdom) |
| `tests/DesktopShell.browser.test.ts` | los márgenes, la separación entre bloques, el título y la flecha atrás a su izquierda |
