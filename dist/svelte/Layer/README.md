# Layer

Base de las capas sobre la página: las apila, atrapa el foco, cierra con Escape y regresa el foco a quien la abrió.

Mientras hay una capa abierta, la página de atrás queda quieta: el `body` se fija donde estaba (`position: fixed` con `top` y `left` en menos lo desplazado), así Safari del iPhone tampoco la mueve con el teclado abierto. Al cerrar la última capa, la página vuelve al mismo lugar, o al ancla a la que la llevó un enlace de la capa, como un atajo de la paleta. Mientras tanto `scrollY` y `scrollX` valen 0: lo que mida dónde está la página lee el `body`.

Un arrastre de un dedo solo mueve lo que se desplaza dentro de una capa abierta (`aria-modal`, o un `role="dialog"` del producto) en esa dirección. En el velo, en una cabecera o en una lista que ya llegó a su fin, se cancela. El eje sale del primer paso, así que una fila que se desliza de lado sigue deslizándose arriba de su hoja, también en una página de derecha a izquierda. De lado sobre un campo el dedo mueve su cursor, su selección o el control de un rango. Un pellizco no se toca, y el dedo que queda al terminar se lee desde donde está.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | |
| `label` | `string` | | |
| `labelledby` | `string` | | |
| `describedby` | `string` | | |
| `class` | `string` | `''` | |
| `style` | `string` | | |
| `veilStyle` | `string` | | |
| `floor` | `boolean` | `false` | |
| `beforeclose` | `(by: 'veil' \| 'escape') => boolean` | | dice si el cierre viene de tocar el velo o de Escape; `false` deja la capa abierta |
| `from` | `'right'` | | |
| `motion` | `'sheet' \| 'panel'` | | |
| `initial` | `() => HTMLElement \| undefined` | | lo que toma el foco al abrir cuando nada dentro lleva `data-initial`; sin ella, su primer control |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Events

| Evento | Firma |
|---|---|
| `onclose` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: lee las duraciones y los tokens de movimiento
- `shared/focusable`: lo que se alcanza con el teclado dentro de la capa

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Layer.svelte.test.ts` | abrir, cerrar, el foco y dónde empieza, el bloqueo del scroll, la página fija donde estaba hasta que cierra la última capa, el dedo que solo desplaza lo que puede moverse dentro de la capa y su rol (jsdom) |
| `tests/Layer.browser.test.ts` | las capas en una página desplazada, que queda en su lugar al abrir y al cerrar, y unas sobre otras |
| `tests/Layer.focus.browser.test.ts` | el foco y su anillo según cómo se abrió; con el foco en su título, Tab y Mayús+Tab no se salen de la capa |
| `tests/Layer.motion.browser.test.ts` | el movimiento de cada tipo de capa y la preferencia de menos movimiento |
| `tests/Layer.mount.browser.test.ts` | las capas que ya están abiertas al montar la página; las escritas una dentro de otra, con la más honda arriba, con el foco y la primera que responde a Escape, y el foco pasa a la de abajo al cerrarla |
| `tests/Layer.nested.browser.test.ts` | una capa abierta dentro de otra |
