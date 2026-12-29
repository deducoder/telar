# Layer

Base de las capas sobre la página: las apila, atrapa el foco, cierra con Escape y regresa el foco a quien la abrió.

## Import

```js
import Layer from "@deducoder/telar/components/Layer.svelte";
```

## Use

```svelte
<Layer bind:open class="t-dialog" label="Elemento uno" motion="panel">
	<p>Contenido de la capa.</p>
	<Button onclick={() => (open = false)}>Cerrar</Button>
</Layer>
```

No trae texto ni forma propia: el producto nombra el diálogo con `label` o `labelledby`, y `class` dice cómo se ve el panel. Telar pone el velo, el foco y la página quieta.

### First focus

Al abrirse enfoca su primer control (el que lleva `data-initial`, o el primero que se pueda enfocar; lo que solo se enfoca para desplazarse, con `data-scrolls`, va después de los controles).

Si se abrió con el dedo o el mouse, o ya estaba abierta al cargar la página, lo enfoca sin el anillo de foco, y el anillo aparece con la primera tecla que se use. Abierta con teclado, lo muestra desde que abre.

Un campo de texto lo enfoca con el panel en su lugar final y sin desplazar la pantalla, aunque la hoja todavía venga subiendo: Safari del iPhone, al enfocar un campo que está debajo de la pantalla, la desplaza y la hoja queda fuera de la vista con el teclado abierto.

### What closes first

Lo que está encima se cierra primero y solo: con un `Menu` o el panel de un `DatePicker`, un `TimePicker` o un `Autocomplete` abierto dentro de la capa, tocar el velo o Escape lo cierra, y el siguiente cierra la capa. Con el texto de un `Tooltip` o de un `IconButton` a la vista, lo mismo con Escape. Mientras solo se cierra lo de encima, `beforeclose` no se llama.

### The page behind

Mientras hay una capa abierta, la página de atrás queda quieta: el `body` se fija donde estaba (`position: fixed` con `top` y `left` en menos lo desplazado), así Safari del iPhone tampoco la mueve con el teclado abierto. Mientras tanto `scrollY` y `scrollX` valen 0: lo que mida dónde está la página lee el `body`.

Al cerrar la última capa, la página vuelve al mismo lugar, o al ancla a la que la llevó un enlace de la capa, como un atajo de la paleta.

### Scrollbar

Donde la barra de desplazamiento ocupa ancho, como en una computadora, desaparece mientras hay una capa abierta y el velo cubre su lugar. La página conserva el ancho que tenía, así que nada se recorre a los lados.

Lo que Telar fija a la pantalla (`t-tabbar-wrap`, `t-sumbar-wrap`, `t-actionbar`, `Toast`) tampoco se mueve. Lo que el producto fija por su cuenta con `right` suma `var(--t-page-bar, 0px)`, que vale ese ancho mientras hay una capa abierta.

### Touch

Un arrastre de un dedo solo mueve lo que se desplaza dentro de una capa abierta (`aria-modal`, o un `role="dialog"` del producto) en esa dirección. En el velo, en una cabecera o en una lista que ya llegó a su fin, se cancela.

El eje sale del primer paso, así que una fila que se desliza de lado sigue deslizándose arriba de su hoja, también en una página de derecha a izquierda. De lado sobre un campo el dedo mueve su cursor, su selección o el control de un rango.

Un pellizco no se toca, y el dedo que queda al terminar se lee desde donde está.

### Layers inside layers

Una capa que el producto escribe por su cuenta se queda donde se escribió: sus campos siguen dentro del `<form>` que la rodea y sus eventos suben por sus ancestros.

Solo una capa que se abre dentro de otra (una hoja abierta desde un diálogo o desde otra hoja) se dibuja al final del `.telar` más externo de la página (o del body si no hay). La capa de abajo se mueve con `transform`, y una capa fija dentro de ella quedaría colocada y recortada por esa capa, fuera de la pantalla.

Esa capa anidada queda siempre una posición por encima de la capa de la que salió, toma el tema (`data-theme`), `dir`, `lang` y las propiedades personalizadas (`--accent`…) que heredaba, y se va junto con ella cuando el producto la cierra.

### Fields of a nested layer

Al dejar de ser descendiente en el DOM, los campos con `name` de una capa anidada ya no son parte del `<form>` que rodea a la capa de abajo y sus eventos ya no suben por esos ancestros. `Choice` no lo sufre porque su valor se enlaza con `bind:value`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable; si está abierta |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | `alertdialog` para lo que hay que contestar antes de seguir: un lector de pantalla lo anuncia como alerta |
| `label` | `string` | | cómo la llama un lector de pantalla, cuando no hay un título a la vista que la nombre |
| `labelledby` | `string` | | el `id` del título a la vista que la nombra, en lugar de `label` |
| `describedby` | `string` | | el `id` del texto que un lector de pantalla lee después de su nombre |
| `id` | `string` | | el `id` del panel, para lo que toma su nombre de él |
| `class` | `string` | `''` | las clases del panel, que le dan su forma y su lugar, como `t-dialog` o `t-sheet` |
| `style` | `string` | | los estilos del panel, escritos en su `style` |
| `veilStyle` | `string` | | los estilos del velo, para que siga a la pantalla visible como el panel |
| `floor` | `boolean` | `false` | una franja quieta del color del panel en el borde de abajo, entre el velo y él: Safari del iPhone pinta su barra de abajo con ella, y no con el velo, mientras el panel sube |
| `from` | `'right'` | | el panel entra desde la derecha y se va por ahí, y su velo aparece sin movimiento |
| `motion` | `'sheet' \| 'panel'` | | `sheet` sube desde abajo; `panel` aparece mientras sube 8, como un diálogo. Sin él ni `from`, solo aparece |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; el contenido |

## Events

| Event | Signature | Description |
|---|---|---|
| `beforeclose` | `(by: 'veil' \| 'escape') => boolean` | dice si el cierre viene de tocar el velo o de Escape; `false` deja la capa abierta |
| `onclose` | `() => void` | cuando se cerró con Escape o tocando el velo; no se llama si el producto la cierra con `open` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: lee las duraciones y los tokens de movimiento
- `shared/focusable`: lo que se alcanza con el teclado dentro de la capa, y a quién se le regresa el foco cuando el control que la abrió ya se fue
- `shared/own-list`: deja que un dedo recorra la lista abierta de un `select`
- `shared/in-list`: que lo que va dentro no se tome por una fila de la lista donde se escribió
- `shared/over-layer`: dice qué está abierto dentro de la capa, para que se cierre primero y solo

## Tests

| File | Description |
|---|---|
| `tests/Layer.svelte.test.ts` | abrir, cerrar, el foco y dónde empieza, el bloqueo del scroll, la página fija donde estaba hasta que cierra la última capa, el dedo que solo desplaza lo que puede moverse dentro de la capa y su rol (jsdom) |
| `tests/Layer.browser.test.ts` | las capas en una página desplazada, que queda en su lugar al abrir y al cerrar, y unas sobre otras |
| `tests/Layer.bar.browser.test.ts` | con una barra de desplazamiento que ocupa ancho, la página y lo que está fijo a la pantalla no se mueven a los lados al abrir ni al cerrar |
| `tests/Layer.focus.browser.test.ts` | el foco y su anillo según cómo se abrió; con el foco en su título, Tab y Mayús+Tab no se salen de la capa |
| `tests/Layer.motion.browser.test.ts` | el movimiento de cada tipo de capa y la preferencia de menos movimiento |
| `tests/Layer.mount.browser.test.ts` | las capas que ya están abiertas al montar la página; las escritas una dentro de otra, con la más honda arriba, con el foco y la primera que responde a Escape, y el foco pasa a la de abajo al cerrarla |
| `tests/Layer.nested.browser.test.ts` | una capa abierta dentro de otra |
| `tests/Layer.over.browser.test.ts` | con un menú, el panel de un campo o un tooltip abierto dentro de la capa, tocar el velo o Escape cierra solo eso, y el siguiente cierra la capa |
