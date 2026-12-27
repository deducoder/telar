# SidePanel

El detalle de un elemento junto a la página, en computadora, con tres zonas libres: cabecera, contenido y pie.

## Import

```js
import SidePanel from "@deducoder/telar/components/SidePanel.svelte";
```

## Use

```svelte
<SidePanel bind:open label="Detalle de Elemento uno">
	{#snippet header()}
		<div class="fila">
			<h2>Elemento uno</h2>
			<Button variant="text" onclick={() => (open = false)}>Cerrar</Button>
		</div>
	{/snippet}
	<p>Disponible desde el 22 de diciembre.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="secondary" onclick={reject}>Rechazar</Button>
			<Button onclick={accept}>Aceptar</Button>
		</div>
	{/snippet}
</SidePanel>
```

El producto pone los botones, también el de cerrar, y cómo se acomoda cada zona. La zona que no se escribe no deja su espacio. Un título (`h1` a `h4`) en la cabecera toma la letra de Telar, y cualquier estilo del producto le gana. Telar pone la superficie, su ancho y el desplazamiento.

El panel es de la computadora y no cambia de forma por el ancho de la ventana: en tableta el producto usa `Dialog` y en el teléfono, `Sheet`.

### Place and width

Va como `panel` de `DesktopShell`, que le da su alto. En otro lugar, dale un alto a lo que lo contiene: sin él, el panel crece con su contenido y nada se desplaza.

El ancho que pides con `width` sale del lugar de la página: con uno grande, la página puede quedar muy angosta o sin lugar. Telar no le guarda un mínimo; pruébalo en la ventana más chica en la que lo muestras.

Mientras el panel está abierto la `SideNav` se pliega, aunque la persona puede abrirla; al cerrarlo vuelve a como estaba y no se guarda nada.

### Focus and closing

No toma el foco ni se cierra con Escape o tocando fuera, porque la página sigue en uso. Al cerrarlo, el producto regresa el foco a lo que lo abrió.

### Tall content and low windows

Si el contenido no cabe, se desplaza solo él y la cabecera y el pie siguen a la vista; cuando no tiene nada que enfocar, se llega a él con Tab y se mueve con las flechas.

En una ventana de 440 de alto o menos, como con un zoom grande, se desplaza el panel entero, con su cabecera y su pie.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `true` | enlazable; abre y cierra el panel |
| `label` | `string` | obligatorio | cómo lo llama un lector de pantalla; no se dibuja: el título que se ve va en `header` |
| `width` | `number` | | su ancho en px, mientras quepa junto a la página, a la que le quita ese lugar; sin él mide 400, y 360 en una ventana de menos de 1280 |

## Snippets

| Snippet | Description |
|---|---|
| `header` | la cabecera, a la vista mientras el contenido se desplaza, salvo en una ventana baja |
| `children` | obligatorio; el contenido, lo que se desplaza si no cabe |
| `footer` | el pie, a la vista mientras el contenido se desplaza, salvo en una ventana baja |

## Deprecated

La forma fija, que se escribe con `title`, y con ella su hoja bajo 1024 y su diálogo centrado. Mientras tanto funciona igual y, en desarrollo, avisa una vez de cada forma que dibuja: en el panel de computadora, que armes el detalle con las tres zonas; en la hoja, que uses `Sheet` en el teléfono y `Dialog` en la tableta; en el diálogo centrado, que uses `Dialog`. En producción no avisa. Lo que sigue es solo de ella.

Pide `title`, `label`, `optionsLabel`, `viewLabel` y `closeLabel`. Los textos son del producto, también `time` y lo que va en `status`, `children` y `actions`. En computadora el panel se ve mientras el producto lo escribe; `open` abre y cierra la hoja y el diálogo.

El detalle en escritorio (`t-sidepanel`): 400 de ancho (360 de 1024 a 1279), dentro del flujo de la página, en `surface-alt` y del alto de la navegación. Lleva un encabezado con el título (h2, una sola línea) y la hora, y los botones de opciones, modo de vista y cerrar (`onoptions`, `onview`, `onclose`), un `status` opcional, el cuerpo (`children`) y, abajo, `actions`, también opcional, como el par de decisiones (`t-decide`): en dos columnas iguales, o apiladas si una etiqueta no cabe. El título mide 24/32 y pasa a 20/28 cuando el contenido del panel mide menos de 340 (el de 360); nunca se parte en dos líneas.

`status` es un `Badge` con `plain`, bajo el título; en la hoja del teléfono y la tablet va en la cabeza, primero en la línea de detalle y antes de la hora. Esa hoja es de detalle, con 24 arriba y abajo de su contenido.

Con `open_in_full` (`viewLabel`) el panel o la hoja se vuelve el diálogo de vista (`t-dialog--view`, 560, con velo, contenido a la izquierda y `actions` abajo a la derecha) y `close_fullscreen` (`panelLabel`, que sin él dice lo de `viewLabel`) lo regresa. `onview` recibe el modo elegido, `panel` o `dialog`. La elección se recuerda en `viewKey` para el siguiente detalle, y `view` se puede enlazar.

El diálogo existe en escritorio y en tableta; en un teléfono (menos de 600) solo existe la hoja, sin el botón, aunque haya una elección guardada. Mientras el detalle es un diálogo no ocupa el lugar del panel y la navegación no se pliega.

Una confirmación nunca se apila sobre otro diálogo: el producto pasa `confirmation` (`title`, `message`, `confirmLabel`, `cancelLabel` («Volver»), `destructive`, `onconfirm`, `oncancel`) y la quita en `oncancel` y en `onconfirm`. Sobre un panel o una hoja aparece encima, como un `Dialog`. Si el detalle está en el diálogo de vista, lo reemplaza en la misma capa y bajo el mismo velo (un diálogo y un velo), el detalle sigue montado fuera de vista y Volver lo regresa como estaba.

Por debajo de 1024 el mismo contenido se abre en una `Sheet`: `open` (enlazable) la abre y la cierra, `time` es su subtítulo y `actions` cierra el contenido de la hoja, en la misma caja que se desplaza y nunca fijo abajo. Ahí las acciones son el par de decisiones (`t-decide`): dos van en dos columnas iguales, la secundaria a la izquierda y la principal a la derecha, y si alguna etiqueta no cabe en media fila se apilan a todo el ancho con la principal arriba; una sola va a todo el ancho; sin `actions` el contenido termina sin botones. Con un contenido largo la hoja se expande como cualquier hoja y las acciones aparecen al final.

La cabecera de la hoja lleva cerrar a la izquierda, el título y la hora al centro y, a la derecha, a lo más un botón: en tableta (600 o más) el modo de vista (`open_in_full`, que la cambia por el diálogo de 560) y en el teléfono nada; no lleva check ni menú.

Las opciones (`onoptions`) no están en la hoja: el producto las abre desde el menú de la tarjeta o la fila del elemento (en el teléfono, en una `Sheet` con las acciones), y solo el panel de escritorio conserva su botón de opciones, y el diálogo de vista, también en tableta.

**Cambio incompatible:** `onoptions` ya no se llama por debajo de 1024 en la hoja. Migración: las opciones de un elemento se abren desde el menú de su tarjeta o fila (un `Menu`, o una `Sheet` con las acciones); en la hoja de teléfono y tableta no hay botón de opciones. En desarrollo, `SidePanel` avisa una vez en la consola si recibe `onoptions` bajo 1024.

Con `busy` (una decisión está corriendo) el detalle no se cierra: la X lleva `aria-disabled` y ni ella, ni Escape, ni el velo, ni deslizar hacia abajo cierran hasta que termina; el producto marca su propio botón con `busy` (ver `Button`) y deja sin responder la otra decisión.

El escenario `DetailSheet` muestra la composición completa de una lista (tarjeta que abre su detalle, sus opciones en una `Sheet` o en un `Menu`, diálogo de confirmación sobre la hoja, `busy`, salida de la columna y `Toast`); sacar al elemento de su columna y avisarlo con el toast es del producto, no de `SidePanel`.

| Name | Use instead | Removed in |
|---|---|---|
| `title` | `header`, `children` y `footer`, con el detalle armado en las tres zonas | v0.16.0 |
| `time` | `header` | v0.16.0 |
| `optionsLabel` | `header`, con tu botón de opciones | v0.16.0 |
| `viewLabel` | un `Dialog` con `width` para un detalle ancho | v0.16.0 |
| `panelLabel` | un `Dialog` con `width` para un detalle ancho | v0.16.0 |
| `closeLabel` | `header`, con tu botón de cerrar | v0.16.0 |
| `status` | `header`, o escríbelo en `children` | v0.16.0 |
| `actions` | `footer`, con tus botones en un `t-decide` | v0.16.0 |
| `busy` | nada lo reemplaza: solo el producto cierra el panel, así que no lo cierres mientras tu acción corre | v0.16.0 |
| `view` | un `Dialog` con `width` para un detalle ancho | v0.16.0 |
| `viewKey` | tu propio código, si ofreces recordar la elección | v0.16.0 |
| `confirmation` | un `Dialog` con `role="alertdialog"` | v0.16.0 |
| `onoptions` | el `onclick` de tu botón | v0.16.0 |
| `onview` | el `onclick` de tu botón | v0.16.0 |
| `onclose` | el `onclick` de tu botón | v0.16.0 |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa del diálogo de vista
- `Dialog`: la confirmación
- `Sheet`: el detalle por debajo de 1024
- `shared/deprecated`: avisa en desarrollo que la forma fija, su hoja y su diálogo se quitan
- `shared/reach`: si el contenido que se desplaza no tiene nada que se alcance con el teclado, se alcanza él
- `shared/keep-place`: conserva lo que la persona leía, y el campo donde está, cuando la ventana baja o recupera su alto
- `shared/desktop-state`: el estado de escritorio que comparten `SideNav` y `SidePanel`

## Tests

| File | Description |
|---|---|
| `tests/SidePanel.confirm.svelte.test.ts` | que haya un solo diálogo a la vez (jsdom) |
| `tests/SidePanel.svelte.test.ts` | el panel, la hoja y las opciones, y qué avisa de la forma fija el panel, la hoja y el diálogo, una vez y nunca en producción (jsdom) |
| `tests/SidePanel.view.svelte.test.ts` | el cambio de modo de vista (jsdom) |
| `tests/SidePanel.zones.svelte.test.ts` | el panel con zonas: solo lo que puso el producto y ningún botón propio, el mismo panel a cualquier ancho, que `open` lo abre y lo cierra, y que la navegación sigue plegada al cambiar de un panel a otro (jsdom) |
| `tests/SidePanel.zones.browser.test.ts` | el panel con zonas: cada una en su lugar, sin cabecera o sin pie, con un contenido más alto que él, cómo lo anuncia un lector de pantalla, bajo 1024, el ancho que elige el producto, y el contenido que se alcanza con Tab cuando no tiene nada que enfocar |
| `tests/SidePanel.low.browser.test.ts` | el panel con zonas en una ventana baja: se desplaza entero, todo se ve dentro de él y se recorre con el teclado; con lugar, la cabecera y el pie quietos; y lo que la persona leía, que sigue ahí cuando la ventana baja o recupera su alto |
| `tests/SidePanel.browser.test.ts` | las medidas del panel y la hoja por debajo de 1024, el estado sin relleno bajo el título, y qué se avisa a 1023, a 1024 y al cambiar el ancho con el detalle abierto |
| `tests/SidePanel.confirm.browser.test.ts` | la confirmación sobre el panel, la hoja y el diálogo |
| `tests/SidePanel.head.browser.test.ts` | la cabecera de la hoja y del escritorio |
| `tests/SidePanel.sheet.browser.test.ts` | las decisiones en la hoja, también mientras una corre, y la línea de su cabeza: el estado solo en la primera y la hora abajo, sin punto, cuando no caben en una, y solo la hora, sin el punto, cuando su estado no dibuja nada |
| `tests/SidePanel.view.browser.test.ts` | el diálogo de vista |
