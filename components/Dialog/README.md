# Dialog

Una superficie que se abre encima de la página, con tres zonas libres: cabecera, contenido y pie. Con ellas el producto arma una pregunta, una tarea corta o un detalle ancho.

## Import

```js
import Dialog from "@deducoder/telar/components/Dialog.svelte";
```

## Use

```svelte
<Dialog bind:open role="alertdialog" label="¿Eliminar este elemento?">
	{#snippet header()}<h2>¿Eliminar este elemento?</h2>{/snippet}
	<p>No se puede deshacer.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="text" data-initial onclick={() => (open = false)}>Cancelar</Button>
			<Button variant="destructive" onclick={remove}>Eliminar</Button>
		</div>
	{/snippet}
</Dialog>
```

El producto pone los botones, también el de cerrar, el formulario y cómo se acomoda cada zona. La zona que no se escribe no deja su espacio. Telar pone el velo, el movimiento, el foco y el cierre con Escape o tocando fuera.

`Dialog` no se vuelve hoja en un teléfono: ahí, para una tarea, usa `Sheet`.

### Task

El formulario va en el contenido y el botón que lo envía, en el pie:

```svelte
<Dialog bind:open label="Editar elemento">
	{#snippet header()}<h2>Editar elemento</h2>{/snippet}
	<form id="editar" onsubmit={save}>
		<Field label="Nombre" name="name" bind:value={name} />
	</form>
	{#snippet footer()}<Button type="submit" form="editar">Guardar</Button>{/snippet}
</Dialog>
```

### Wide detail

```svelte
<Dialog bind:open label="Elemento uno" width={1024}>
	{#snippet header()}
		<div class="fila">
			<h2>Elemento uno</h2>
			<Button variant="text" onclick={() => (open = false)}>Cerrar</Button>
		</div>
	{/snippet}
	<div class="columnas">…</div>
</Dialog>
```

### Unsaved changes

`beforeclose` lo deja abierto. Lo que cierra el producto con `open` no pasa por él. Si abre una pregunta, escríbela dentro de la tarea o después de ella: escrita antes, queda debajo.

```svelte
<Dialog bind:open label="Editar elemento" beforeclose={() => !changed}>…</Dialog>
```

### Title and focus

Un título (`h1` a `h4`) en la cabecera toma la letra de Telar, y cualquier estilo del producto le gana. El foco empieza en el primer botón o campo, o en el que lleve `data-initial`; no sale del diálogo y al cerrar regresa a quien lo abrió.

### Tall content and low windows

Si no cabe en la ventana, se desplaza solo el contenido; cuando no tiene nada que enfocar, se llega a él con Tab y se mueve con las flechas. En una ventana de 440 de alto o menos, como un teléfono acostado o un zoom grande, se desplaza el diálogo entero, con su cabecera y su pie.

Abre desde arriba, y solo un campo con el foco se desplaza hasta verse. Si la ventana cambia mientras está abierto, la persona sigue en lo que leía y en el campo donde estaba.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable; si está abierto |
| `label` | `string` | obligatorio | cómo lo llama un lector de pantalla; no se dibuja: el título que se ve va en `header` |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | `alertdialog` para lo que hay que contestar antes de seguir: un lector de pantalla lo anuncia como alerta, con su contenido |
| `width` | `number` | `432` | su ancho en px; nunca más que la ventana menos 24 de cada lado |

## Snippets

| Snippet | Description |
|---|---|
| `header` | la cabecera, a la vista mientras el contenido se desplaza, salvo en una ventana baja |
| `children` | obligatorio; el contenido, lo único que se desplaza, salvo en una ventana baja |
| `footer` | el pie, a la vista mientras el contenido se desplaza, salvo en una ventana baja |

## Events

| Event | Signature | Description |
|---|---|---|
| `beforeclose` | `(by: 'escape' \| 'veil') => boolean \| void` | antes de que Escape o tocar fuera lo cierre; dice cuál de los dos fue, y `false` lo deja abierto |

## Deprecated

La forma de pregunta, que se escribe sin `children`. Mientras tanto funciona igual y avisa una vez en desarrollo.

| Name | Use instead | Removed in |
|---|---|---|
| `title` | `header` para el título que se ve y `label` para su nombre | v0.16.0 |
| `message` | `header`, `children` y `footer`, con la pregunta armada en las tres zonas | v0.16.0 |
| `confirmLabel` | `footer`, con tus botones en un `t-decide` | v0.16.0 |
| `cancelLabel` | `footer` | v0.16.0 |
| `destructive` | un `Button` con `variant="destructive"` en `footer`, y `role="alertdialog"` | v0.16.0 |
| `onconfirm` | el `onclick` de tu botón | v0.16.0 |
| `oncancel` | el `onclick` de tu botón, y `beforeclose` para Escape y tocar fuera | v0.16.0 |
| `id` | un popover con la clase `t-dialog`, solo para una página sin JavaScript | v0.16.0 |
| `formaction` | un botón con `formaction` y el `form` de tu formulario; sin JavaScript, un popover con la clase `t-dialog` | v0.16.0 |
| `formmethod` | el `formmethod` de tu botón | v0.16.0 |

## Internal props

No son API pública.

| Prop | Description |
|---|---|
| `internalQuestion` | `Sheet`, `SidePanel` y `SheetDelete`: sus preguntas son de Telar y no le avisan al producto que la forma de pregunta se quita |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa, el velo y el foco
- `shared/reach`: si el contenido que se desplaza no tiene nada que se alcance con el teclado, se alcanza él
- `shared/keep-place`: conserva lo que la persona leía, y el campo donde está, cuando la ventana baja o recupera su alto
- `shared/deprecated`: avisa en desarrollo que la forma de pregunta se quita

## Tests

| File | Description |
|---|---|
| `tests/Dialog.svelte.test.ts` | el mensaje, el orden de las respuestas en el par, la variante destructiva y la de una sola respuesta; sus tres zonas, en orden y solo con lo que puso el producto; el aviso de que la forma de pregunta se quita, que ni `Sheet` ni `SidePanel` ni `SheetDelete` provocan (jsdom) |
| `tests/Dialog.asks.browser.test.ts` | el diálogo que pregunta: sus cajas a 320, 390 y 1280, en claro y en oscuro, cómo lo anuncia un lector de pantalla, dónde empieza el foco y que Escape, el velo y su botón lo cancelan una vez y regresan el foco a quien lo abrió |
| `tests/Dialog.browser.test.ts` | las respuestas del mismo ancho, apiladas con la que confirma arriba cuando no caben, una sola a todo el ancho y 24 bajo el mensaje |
| `tests/Dialog.zones.browser.test.ts` | un diálogo con sus zonas: cada una con lo que puso el producto y donde lo puso, sin cabecera o sin pie, el ancho que elige el producto y hasta dónde llega, con un contenido más alto que la ventana, cómo lo anuncia un lector de pantalla, dónde empieza y a dónde regresa el foco, que Tab no se sale, lo que el producto oye antes de que se cierre y cómo lo detiene, y el calendario y las horas que se abren encima |
| `tests/Dialog.low.browser.test.ts` | en una ventana baja, que nada sale de la caja y que todo se lee y se usa, también con el teclado y en la forma de pregunta; que abre desde arriba, o en el campo donde empieza el foco; con lugar, la cabecera y el pie quietos; y al girar el teléfono o abrir su teclado, lo que se leía y el campo donde estaba la persona siguen a la vista |
| `tests/Dialog.reach.browser.test.ts` | dónde empieza el foco y que Tab da la vuelta cuando lo primero o lo último es algo que nadie puede enfocar; con un diálogo que pregunta antes de cerrar otro, el foco regresa a quien abrió la tarea o a la tarea, escrito antes, dentro o después de ella; al tocar fuera de uno que sigue abierto, el foco vuelve al campo donde estaba la persona; y el contenido que se desplaza sin nada que enfocar, que se alcanza con Tab y se mueve con las flechas |
| `tests/Dialog.form.browser.test.ts` | un formulario del producto en el contenido, enviado con un botón del pie: con un campo mal sigue abierto y el foco va a él; bien, llega con sus campos, también con Enter y sin JavaScript |
| `tests/Dialog.server.test.ts` | con `formaction`, el popover que dibuja el servidor, su respuesta y dónde empieza el foco |
| `tests/Dialog.formaction.browser.test.ts` | con `formaction`, dentro de una hoja: se abre sobre ella, envía sus campos sin revisarlos y sin guardar, también en una sección, con `onsubmit` o sin check, y también mientras la hoja guarda, con la petición del guardado aún sin respuesta y con una respuesta no destructiva, sin que su check envíe, también en una sección abierta desde la hoja; cancelar, también con Escape, la deja como estaba, con su desplazamiento, su altura, lo escrito y el foco; Enter en un campo guarda y no pregunta, también en una sección; Tab no se sale de ella, y lo mismo en una página sin JavaScript |
