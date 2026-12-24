# Dialog

Pregunta que bloquea la pantalla hasta que la persona confirma o cancela.

Con `formaction`, confirmar envía un formulario, también en una página sin JavaScript:

- Va escrito dentro de la hoja, porque su respuesta envía el formulario en el que está. En una hoja sin check no hay formulario: con JavaScript sale un envío vacío a esa dirección, y sin JavaScript no se envía nada.
- El botón que pregunta lleva `popovertarget` con el mismo `id`. Con JavaScript se abre el diálogo de siempre; sin él, la misma caja como popover del navegador.
- Con `onconfirm` y `formaction` juntos, una página con JavaScript llama a `onconfirm` y no envía el formulario; una página sin JavaScript sí lo envía.
- Mientras una hoja con check está guardando (`busy`), confirmar cierra la pregunta y no envía nada.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `title` | `string` | obligatorio | |
| `message` | `string \| Snippet` | obligatorio | |
| `confirmLabel` | `string` | obligatorio | |
| `cancelLabel` | `string` | | sin ella, una sola respuesta a todo el ancho |
| `destructive` | `boolean` | `false` | |
| `id` | `string` | | el nombre que el botón que pregunta lleva en `popovertarget`; solo con `formaction` |
| `formaction` | `string` | | a dónde envía, al confirmar, los campos del formulario en el que está escrito, sin revisarlos. |
| `formmethod` | `'get' \| 'post'` | `'post'` | |

## Events

| Evento | Firma |
|---|---|
| `onconfirm` | `() => void` |
| `oncancel` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa, el velo y el foco

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Dialog.svelte.test.ts` | el mensaje, el orden de las respuestas en el par, la variante destructiva y la de una sola respuesta (jsdom) |
| `tests/Dialog.asks.browser.test.ts` | el diálogo que pregunta: sus cajas a 320, 390 y 1280, en claro y en oscuro, cómo lo anuncia un lector de pantalla, dónde empieza el foco y que Escape, el velo y su botón lo cancelan una vez y regresan el foco a quien lo abrió |
| `tests/Dialog.browser.test.ts` | las respuestas del mismo ancho, apiladas con la que confirma arriba cuando no caben, una sola a todo el ancho y 24 bajo el mensaje |
| `tests/Dialog.server.test.ts` | con `formaction`, el popover que dibuja el servidor, su respuesta y dónde empieza el foco |
| `tests/Dialog.formaction.browser.test.ts` | con `formaction`, dentro de una hoja: se abre sobre ella, envía sus campos sin revisarlos y sin guardar, también en una sección, con `onsubmit` o sin check; cancelar, también con Escape, la deja como estaba, con su desplazamiento, su altura, lo escrito y el foco; Enter en un campo guarda y no pregunta, también en una sección; Tab no se sale de ella, y lo mismo en una página sin JavaScript |
