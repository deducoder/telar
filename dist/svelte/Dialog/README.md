# Dialog

Se abre encima de la página para una sola cosa: preguntar algo que hay que contestar antes de seguir, o hacer una tarea corta, con campos o sin ellos.

- Sin `children` pregunta: lleva `message` y sus respuestas, y un lector de pantalla lo anuncia como alerta.
- Con `children` guarda una tarea: lleva cabecera, contenido y pie, y un lector de pantalla lo anuncia como diálogo, con su título.

## Import

```js
import Dialog from "telar/components/Dialog.svelte";
```

## Use

Textos del producto: `title`; en una pregunta, `message`, `confirmLabel` y `cancelLabel`; en una tarea, `closeLabel`.

En una tarea:

- El producto pone lo que quiera en cada zona. El pie es libre: cuántos botones lleva, en qué orden y con qué jerarquía. Sin `footer` no queda su espacio.
- El pie lleva las decisiones de la tarea. Con la X (`closeLabel`) no lleva un botón que solo cierra, como «Cancelar»: la X ya cancela.
- Los botones del pie van en una línea a la derecha, cada uno con su ancho. Si no caben todos, todos se apilan a todo el ancho, con el último, el que guarda, arriba; nunca quedan unos en línea y otros abajo. `Dialog` lo mide al abrir y cada vez que cambian el ancho, los botones o su texto, y pone `t-dialog-foot--stack`. Sin JavaScript nadie mide: los que no caben bajan de línea, a la derecha.
- Un `t-decide` en el pie toma todo el ancho y se apila solo.
- Si el contenido no cabe en la ventana, se desplaza solo él: la cabecera y el pie siguen a la vista.
- El foco empieza en su primer campo, en su título si no tiene campos, o donde el producto ponga `data-initial`. Al cerrar regresa a quien lo abrió.
- Escape, tocar fuera, la X y `close` lo cierran sin preguntar, aunque haya algo escrito en sus campos. Mientras guarda (`busy`) nada de eso lo cierra.
- Con `onsubmit` o `formaction`, toda la tarea es un formulario: el producto no escribe otro dentro, y el botón que guarda lleva `type="submit"`. `onsubmit` recibe el envío y el producto cierra el diálogo; `formaction` lo envía a esa dirección, y también en una página sin JavaScript si el servidor lo dibuja abierto. Un botón con su propio `formaction` va a la suya.
- Si un campo no pasa su revisión, no se envía, el diálogo sigue abierto y el foco va al primer campo con error, que queda a la vista. Lo mismo si el producto marca el error en `onsubmit` o al terminar `busy`.
- Enter en un campo de una línea hace lo mismo que el primer botón `type="submit"` sin `formaction`, el que guarda, nunca lo que hace uno que elimina. Si ese botón no está o no se puede usar, no envía nada.
- `Dialog` no cambia de forma por el ancho de la ventana: para una tarea en el teléfono, el producto usa `Sheet`.

```svelte
<Dialog bind:open title="Editar sección" closeLabel="Cerrar" onsubmit={save}>
	<Field label="Nombre" name="name" bind:value={name} />
	{#snippet footer()}
		<Button type="submit">Guardar</Button>
	{/snippet}
</Dialog>
```

Sin `children`, es una pregunta que bloquea. Sus respuestas son el par de decisiones (`t-decide`): del mismo ancho, la otra a la izquierda y la que confirma a la derecha, apiladas a todo el ancho con la que confirma arriba si sus etiquetas no caben lado a lado. `onconfirm` y `oncancel` resuelven la pregunta. Así cambian también las confirmaciones de `Sheet` y `SidePanel`, que usan `Dialog`.

En una pregunta, con `formaction`, confirmar envía un formulario, también en una página sin JavaScript:

- Va escrito dentro de la hoja, porque su respuesta envía el formulario en el que está. En una hoja sin check no hay formulario: con JavaScript sale un envío vacío a esa dirección, y sin JavaScript no se envía nada.
- El botón que pregunta lleva `popovertarget` con el mismo `id`. Con JavaScript se abre el diálogo de siempre; sin él, la misma caja como popover del navegador.
- Con `onconfirm` y `formaction` juntos, una página con JavaScript llama a `onconfirm` y no envía el formulario; una página sin JavaScript sí lo envía.
- Mientras una hoja con check está guardando (`busy`), confirmar envía igual.

Para eliminar desde una hoja, el botón y su diálogo van en la zona baja de la `Sheet`:

```svelte
<Sheet bind:open title="Editar sección" closeLabel="Cerrar" doneLabel="Guardar" formaction="/secciones/1" formmethod="post">
	<Field label="Nombre" name="nombre" />
	{#snippet actions()}
		<Button block variant="text" danger popovertarget="eliminar">Eliminar</Button>
		<Dialog id="eliminar" title="¿Eliminar Sección uno?" message="Se elimina para siempre." confirmLabel="Eliminar" cancelLabel="Cancelar" destructive formaction="/secciones/1/eliminar" />
	{/snippet}
</Sheet>
```

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `title` | `string` | obligatorio | su nombre para un lector de pantalla, también cuando `header` toma su lugar |
| `closeLabel` | `string` | | en una tarea, el nombre de la X al final de su cabecera; sin ella no hay X |
| `message` | `string \| Snippet` | obligatorio en una pregunta | un texto, o un snippet cuando el mensaje necesita más que texto: se dibuja en el lugar del mensaje y sigue siendo la descripción del diálogo |
| `confirmLabel` | `string` | obligatorio en una pregunta | |
| `cancelLabel` | `string` | | sin ella, una sola respuesta a todo el ancho; Escape y el velo siguen cancelando |
| `destructive` | `boolean` | `false` | pone la que confirma en el color de peligro, con la otra como secundaria |
| `busy` | `boolean` | `false` | una tarea que está guardando: no se cierra ni se envía otra vez |
| `id` | `string` | | el nombre que el botón que pregunta lleva en `popovertarget`; solo con `formaction` |
| `formaction` | `string` | | en una pregunta, a dónde envía, al confirmar, los campos del formulario en el que está escrito, sin revisarlos; en una tarea, a dónde van sus propios campos, ya revisados |
| `formmethod` | `'get' \| 'post'` | `'post'` | |

## Snippets

| Snippet | |
|---|---|
| `children` | el contenido de una tarea |
| `header` | su cabecera, en lugar del título; recibe `{ close }`, que cierra como la X |
| `footer` | su pie, siempre a la vista; recibe `{ close }`, que cierra como la X |

## Events

| Evento | Firma |
|---|---|
| `onclose` | `() => void`, cuando la persona cierra una tarea |
| `onsubmit` | `(event: SubmitEvent) => void`, cuando se envía una tarea y sus campos pasan la revisión |
| `onconfirm` | `() => void` |
| `oncancel` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa, el velo y el foco
- `shared/deprecated`: avisa en desarrollo que no tiene qué mostrar
- `shared/focusable`: encuentra el primer campo de una tarea
- `shared/form`: encuentra el primer campo con un error, del producto o del navegador, y sabe si la persona quiso enviar

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Dialog.svelte.test.ts` | el mensaje, el orden de las respuestas en el par, la variante destructiva y la de una sola respuesta; las tres zonas de una tarea, en orden, y cómo se cierra desde ellas (jsdom) |
| `tests/Dialog.asks.browser.test.ts` | el diálogo que pregunta: sus cajas a 320, 390 y 1280, en claro y en oscuro, cómo lo anuncia un lector de pantalla, dónde empieza el foco y que Escape, el velo y su botón lo cancelan una vez y regresan el foco a quien lo abrió |
| `tests/Dialog.browser.test.ts` | las respuestas del mismo ancho, apiladas con la que confirma arriba cuando no caben, una sola a todo el ancho y 24 bajo el mensaje |
| `tests/Dialog.task.browser.test.ts` | una tarea: sus tres zonas en orden, todos los botones del pie, en una línea a la derecha o todos apilados cuando no caben, desde el primer dibujo y al cambiar el ancho, los botones o su texto, sin pie, con un contenido más alto que la ventana, cómo la anuncia un lector de pantalla, dónde empieza y a dónde regresa el foco, que Tab no se sale, y el calendario y las horas que se abren encima |
| `tests/Dialog.form.browser.test.ts` | los campos de una tarea: con uno mal sigue abierto y el foco va a él, también si lo dice el producto o el servidor; bien, llegan como los de un formulario, también sin JavaScript; Enter guarda y nunca elimina, y en un área de texto es otra línea; mientras guarda no se cierra ni envía dos veces |
| `tests/Dialog.server.test.ts` | con `formaction`, el popover que dibuja el servidor, su respuesta y dónde empieza el foco |
| `tests/Dialog.formaction.browser.test.ts` | con `formaction`, dentro de una hoja: se abre sobre ella, envía sus campos sin revisarlos y sin guardar, también en una sección, con `onsubmit` o sin check, y también mientras la hoja guarda, con la petición del guardado aún sin respuesta y con una respuesta no destructiva, sin que su check envíe, también en una sección abierta desde la hoja; cancelar, también con Escape, la deja como estaba, con su desplazamiento, su altura, lo escrito y el foco; Enter en un campo guarda y no pregunta, también en una sección; Tab no se sale de ella, y lo mismo en una página sin JavaScript |
