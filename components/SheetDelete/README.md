# SheetDelete

Eliminar desde el final de una hoja: la acción de texto de peligro a todo el ancho, su confirmación y, si no se puede, su razón. Deprecado: usa `actions` de `Sheet`, con un `Button` y un `Dialog`; se quita en v0.16.0.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `name` | `string` | | lo que oye un lector de pantalla cuando `label` dice solo la acción porque la hoja ya dice qué elimina: "Eliminar sección" para "Eliminar" |
| `confirm` | `{ title, message, confirmLabel, cancelLabel? }` | obligatorio | `cancelLabel` es "Cancelar" por omisión |
| `disabled` | `boolean` | `false` | |
| `disabledReason` | `string` | | |
| `formaction` | `string` | | elimina enviando los campos de la hoja, también sin JavaScript. La hoja deja salir ese envío aunque guarde con `onsubmit`. Con JavaScript también funciona en una hoja sin check; sin JavaScript envía el formulario de la hoja, así que ahí la hoja necesita su check. Siempre va `onconfirm`, `formaction` o los dos |
| `formmethod` | `'get' \| 'post'` | `'post'` | |

## Events

| Evento | Firma |
|---|---|
| `onconfirm` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Dialog`: la confirmación cuando hay JavaScript
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/SheetDelete.svelte.test.ts` | la acción, la confirmación con sus respuestas en el par, Cancelar, confirmar, la acción deshabilitada con su razón y el aviso de que se quita (jsdom) |
| `tests/SheetDelete.server.test.ts` | el popover que dibuja el servidor y su respuesta que envía la hoja a `formaction` sin revisar sus campos |
| `tests/SheetDelete.browser.test.ts` | la confirmación sobre la hoja, Cancelar que deja la hoja como estaba, el envío a `formaction`, también en una hoja que guarda con `onsubmit` o sin check, y la página sin JavaScript |
