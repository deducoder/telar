# Tooltip

Botón de icono con un texto emergente que dice su nombre.

Además acepta los atributos de `<button>`, menos `class`, `children`, `aria-label`.

Si le pasas un manejador de puntero o de foco (`onpointerenter`, `onpointerleave`, `onpointerdown`, `onpointerup`, `onpointercancel`, `onfocus` u `onblur`), corren los dos: primero el de la pieza y luego el tuyo. Así la ayuda se muestra y se oculta aunque el tuyo falle.

## Import

```js
import Tooltip from "telar/components/Tooltip.svelte";
```

## Use

Texto del producto: `label`.

Sale arriba y centrado; se alinea sola si se sale de la pantalla.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | es el `aria-label` del botón y el texto del tooltip |
| `buttonClass` | `string` | `'t-iconbtn'` | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio; el icono |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Tooltip.svelte.test.ts` | cuándo aparece y se va, con puntero, teclado y dedo, y que llame también los manejadores del producto (jsdom) |
| `tests/Tooltip.browser.test.ts` | los tiempos de espera en el navegador |
