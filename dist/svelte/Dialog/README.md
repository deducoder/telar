# Dialog

Se abre encima de la página para una sola cosa: preguntar algo que hay que contestar antes de seguir, o hacer una tarea corta, con campos o sin ellos.

- Sin `children` pregunta: lleva `message` y sus respuestas, y un lector de pantalla lo anuncia como alerta.
- Con `children` guarda una tarea: lleva cabecera, contenido y pie, y un lector de pantalla lo anuncia como diálogo, con su título.

En una tarea:

- El producto pone lo que quiera en cada zona. El pie es libre: cuántos botones lleva, en qué orden y con qué jerarquía. Van a la derecha y, si no caben, bajan de línea; un `t-decide` en el pie toma todo el ancho. Sin `footer` no queda su espacio.
- Si el contenido no cabe en la ventana, se desplaza solo él: la cabecera y el pie siguen a la vista.
- El foco empieza en su primer campo, en su título si no tiene campos, o donde el producto ponga `data-initial`. Al cerrar regresa a quien lo abrió.
- Escape, tocar fuera, la X y `close` lo cierran sin preguntar, aunque haya algo escrito en sus campos.
- `Dialog` no cambia de forma por el ancho de la ventana: para una tarea en el teléfono, el producto usa `Sheet`.

En una pregunta, con `formaction`, confirmar envía un formulario, también en una página sin JavaScript:

- Va escrito dentro de la hoja, porque su respuesta envía el formulario en el que está. En una hoja sin check no hay formulario: con JavaScript sale un envío vacío a esa dirección, y sin JavaScript no se envía nada.
- El botón que pregunta lleva `popovertarget` con el mismo `id`. Con JavaScript se abre el diálogo de siempre; sin él, la misma caja como popover del navegador.
- Con `onconfirm` y `formaction` juntos, una página con JavaScript llama a `onconfirm` y no envía el formulario; una página sin JavaScript sí lo envía.
- Mientras una hoja con check está guardando (`busy`), confirmar cierra la pregunta y no envía nada.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `title` | `string` | obligatorio | su nombre para un lector de pantalla, también cuando `header` toma su lugar |
| `closeLabel` | `string` | | en una tarea, el nombre de la X al final de su cabecera; sin ella no hay X |
| `message` | `string \| Snippet` | obligatorio en una pregunta | |
| `confirmLabel` | `string` | obligatorio en una pregunta | |
| `cancelLabel` | `string` | | sin ella, una sola respuesta a todo el ancho |
| `destructive` | `boolean` | `false` | |
| `id` | `string` | | el nombre que el botón que pregunta lleva en `popovertarget`; solo con `formaction` |
| `formaction` | `string` | | a dónde envía, al confirmar, los campos del formulario en el que está escrito, sin revisarlos. |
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
| `onconfirm` | `() => void` |
| `oncancel` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa, el velo y el foco
- `shared/deprecated`: avisa en desarrollo que no tiene qué mostrar
- `shared/focusable`: encuentra el primer campo de una tarea

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Dialog.svelte.test.ts` | el mensaje, el orden de las respuestas en el par, la variante destructiva y la de una sola respuesta; las tres zonas de una tarea, en orden, y cómo se cierra desde ellas (jsdom) |
| `tests/Dialog.asks.browser.test.ts` | el diálogo que pregunta: sus cajas a 320, 390 y 1280, en claro y en oscuro, cómo lo anuncia un lector de pantalla, dónde empieza el foco y que Escape, el velo y su botón lo cancelan una vez y regresan el foco a quien lo abrió |
| `tests/Dialog.browser.test.ts` | las respuestas del mismo ancho, apiladas con la que confirma arriba cuando no caben, una sola a todo el ancho y 24 bajo el mensaje |
| `tests/Dialog.task.browser.test.ts` | una tarea: sus tres zonas en orden, todos los botones del pie, sin pie, con un contenido más alto que la ventana, cómo la anuncia un lector de pantalla, dónde empieza y a dónde regresa el foco, que Tab no se sale, y el calendario y las horas que se abren encima |
| `tests/Dialog.server.test.ts` | con `formaction`, el popover que dibuja el servidor, su respuesta y dónde empieza el foco |
| `tests/Dialog.formaction.browser.test.ts` | con `formaction`, dentro de una hoja: se abre sobre ella, envía sus campos sin revisarlos y sin guardar, también en una sección, con `onsubmit` o sin check; cancelar, también con Escape, la deja como estaba, con su desplazamiento, su altura, lo escrito y el foco; Enter en un campo guarda y no pregunta, también en una sección; Tab no se sale de ella, y lo mismo en una página sin JavaScript |
