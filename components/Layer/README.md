# Layer

Base de las capas sobre la página: las apila, atrapa el foco, cierra con Escape y regresa el foco a quien la abrió.

Mientras hay una capa abierta, la página de atrás queda quieta: el `body` se fija donde estaba (`position: fixed` con `top` y `left` en menos lo desplazado), así Safari del iPhone tampoco la mueve con el teclado abierto. Al cerrar la última capa, la página vuelve al mismo lugar, o al ancla a la que la llevó un enlace de la capa, como un atajo de la paleta. Mientras tanto `scrollY` y `scrollX` valen 0: lo que mida dónde está la página lee el `body`.

Donde la barra de desplazamiento ocupa ancho, como en una computadora, desaparece mientras hay una capa abierta y el velo cubre su lugar. La página conserva el ancho que tenía, así que nada se recorre a los lados. Lo que Telar fija a la pantalla (`t-tabbar-wrap`, `t-sumbar-wrap`, `t-actionbar`, `Toast`) tampoco se mueve. Lo que el producto fija por su cuenta con `right` suma `var(--t-page-bar, 0px)`, que vale ese ancho mientras hay una capa abierta.

Lo que está encima se cierra primero y solo: con un `Menu` o el panel de un `DatePicker`, un `TimePicker` o un `Autocomplete` abierto dentro de la capa, tocar el velo o Escape lo cierra, y el siguiente cierra la capa. Con un `Tooltip` a la vista, lo mismo con Escape. Mientras solo se cierra lo de encima, `beforeclose` no se llama.

Un arrastre de un dedo solo mueve lo que se desplaza dentro de una capa abierta (`aria-modal`, o un `role="dialog"` del producto) en esa dirección. En el velo, en una cabecera o en una lista que ya llegó a su fin, se cancela. El eje sale del primer paso, así que una fila que se desliza de lado sigue deslizándose arriba de su hoja, también en una página de derecha a izquierda. De lado sobre un campo el dedo mueve su cursor, su selección o el control de un rango. Un pellizco no se toca, y el dedo que queda al terminar se lee desde donde está.

## Import

```js
import Layer from "@deducoder/telar/components/Layer.svelte";
```

## Use

No trae texto. Con `label` o `labelledby` el producto nombra el diálogo.

Al abrirse enfoca su primer control (el que lleva `data-initial`, o el primero que se pueda enfocar; lo que solo se enfoca para desplazarse, con `data-scrolls`, va después de los controles); si se abrió con el dedo o el mouse, o ya estaba abierta al cargar la página, lo enfoca sin el anillo de foco, y el anillo aparece con la primera tecla que se use. Abierta con teclado, lo muestra desde que abre. Un campo de texto lo enfoca con el panel en su lugar final y sin desplazar la pantalla, aunque la hoja todavía venga subiendo: Safari del iPhone, al enfocar un campo que está debajo de la pantalla, la desplaza y la hoja queda fuera de la vista con el teclado abierto.

Una capa que el producto escribe por su cuenta se queda donde se escribió: sus campos siguen dentro del `<form>` que la rodea y sus eventos suben por sus ancestros. Solo una capa que se abre dentro de otra (la sección de un `MultiChoice` en una hoja, una hoja o un `ActionSheet` abiertos desde un diálogo o desde otra hoja) se dibuja al final del `.telar` más externo de la página (o del body si no hay), porque la capa de abajo se mueve con `transform` y una capa fija dentro de ella quedaría colocada y recortada por esa capa, fuera de la pantalla. Esa capa anidada queda siempre una posición por encima de la capa de la que salió, toma el tema (`data-theme`), `dir`, `lang` y las propiedades personalizadas (`--accent`…) que heredaba, y se va junto con ella cuando el producto la cierra. Al dejar de ser descendiente en el DOM, sus campos con `name` ya no son parte del `<form>` que rodea a la capa de abajo y sus eventos ya no suben por esos ancestros; `MultiChoice` no lo sufre porque su valor se enlaza con `bind:value`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | |
| `label` | `string` | | |
| `labelledby` | `string` | | |
| `describedby` | `string` | | |
| `id` | `string` | | el `id` del panel, para lo que toma su nombre de él |
| `class` | `string` | `''` | |
| `style` | `string` | | |
| `veilStyle` | `string` | | |
| `floor` | `boolean` | `false` | |
| `beforeclose` | `(by: 'veil' \| 'escape') => boolean` | | dice si el cierre viene de tocar el velo o de Escape; `false` deja la capa abierta |
| `from` | `'right'` | | |
| `motion` | `'sheet' \| 'panel'` | | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio; el contenido |

## Events

| Evento | Firma |
|---|---|
| `onclose` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: lee las duraciones y los tokens de movimiento
- `shared/focusable`: lo que se alcanza con el teclado dentro de la capa
- `shared/over-layer`: dice qué está abierto dentro de la capa, para que se cierre primero y solo

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Layer.svelte.test.ts` | abrir, cerrar, el foco y dónde empieza, el bloqueo del scroll, la página fija donde estaba hasta que cierra la última capa, el dedo que solo desplaza lo que puede moverse dentro de la capa y su rol (jsdom) |
| `tests/Layer.browser.test.ts` | las capas en una página desplazada, que queda en su lugar al abrir y al cerrar, y unas sobre otras |
| `tests/Layer.bar.browser.test.ts` | con una barra de desplazamiento que ocupa ancho, la página y lo que está fijo a la pantalla no se mueven a los lados al abrir ni al cerrar |
| `tests/Layer.focus.browser.test.ts` | el foco y su anillo según cómo se abrió; con el foco en su título, Tab y Mayús+Tab no se salen de la capa |
| `tests/Layer.motion.browser.test.ts` | el movimiento de cada tipo de capa y la preferencia de menos movimiento |
| `tests/Layer.mount.browser.test.ts` | las capas que ya están abiertas al montar la página; las escritas una dentro de otra, con la más honda arriba, con el foco y la primera que responde a Escape, y el foco pasa a la de abajo al cerrarla |
| `tests/Layer.nested.browser.test.ts` | una capa abierta dentro de otra |
| `tests/Layer.over.browser.test.ts` | con un menú, el panel de un campo o un tooltip abierto dentro de la capa, tocar el velo o Escape cierra solo eso, y el siguiente cierra la capa |
