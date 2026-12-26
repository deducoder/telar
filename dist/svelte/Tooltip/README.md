# Tooltip

Botón de icono con un texto emergente que dice su nombre.

## Import

```js
import Tooltip from "@deducoder/telar/components/Tooltip.svelte";
```

## Use

```svelte
<Tooltip label="Copiar enlace" onclick={copy}>
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg>
</Tooltip>
```

El producto pone el texto de `label`, el icono y lo que hace el botón. Telar muestra la ayuda con el puntero, el teclado o el dedo, y la oculta.

### Position

Sale arriba y centrada; se alinea sola si se sale de la pantalla. Dentro de algo que se desplaza o que la cortaría, se dibuja encima de esa caja, en el mismo lugar, y se ve entera; al desplazar sigue a su botón y se va cuando el botón deja de verse. En un navegador sin capa superior (`popover`) se queda dentro de su caja.

### Keyboard

Escape la oculta; dentro de un diálogo o de una hoja, el siguiente Escape es el que los cierra.

### Attributes and handlers

Además acepta los atributos de `<button>`, menos `class`, `children`, `aria-label`.

Si le pasas un manejador de puntero o de foco (`onpointerenter`, `onpointerleave`, `onpointerdown`, `onpointerup`, `onpointercancel`, `onfocus` u `onblur`), corren los dos: primero el de la pieza y luego el tuyo. Así la ayuda se muestra y se oculta aunque el tuyo falle.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | es el `aria-label` del botón y el texto del tooltip |
| `buttonClass` | `string` | `'t-iconbtn'` | las clases del botón, que reemplazan a `t-iconbtn`: `t-iconbtn t-iconbtn--plain` dentro de `HeadPill`, o las de un botón con texto |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; el icono |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/over-layer`: le dice a la capa que la contiene que está a la vista, para que Escape cierre solo la ayuda
- `shared/top-layer`: dice qué cajas la cortan y la dibuja encima de ellas

## Tests

| File | Description |
|---|---|
| `tests/Tooltip.svelte.test.ts` | cuándo aparece y se va, con puntero, teclado y dedo, y que llame también los manejadores del producto (jsdom) |
| `tests/Tooltip.browser.test.ts` | los tiempos de espera en el navegador |
| `tests/Tooltip.boxes.browser.test.ts` | que se vea entera dentro de lo que se desplaza, y que siga a su botón |
