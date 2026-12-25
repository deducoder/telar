# SheetDelete

Eliminar desde el final de una hoja: la acción de texto de peligro a todo el ancho, su confirmación y, si no se puede, su razón. Deprecado: usa `actions` de `Sheet`, con un `Button` y un `Dialog`; se quita en v0.16.0. Mientras tanto funciona igual.

## Import

```js
import SheetDelete from "@deducoder/telar/components/SheetDelete.svelte";
```

## Use

Textos del producto: `label`, `name`, `disabledReason` y, en `confirm`, `title`, `message`, `confirmLabel` y `cancelLabel`.

Eliminar desde una hoja (`t-sheet-delete`): va como lo último del cuerpo de la `Sheet`, una acción de texto de peligro a todo el ancho, 24 debajo de lo de arriba. Al tocarla se abre sobre la hoja la confirmación, un `Dialog` destructivo: Cancelar la cierra y la hoja queda como estaba; la respuesta que elimina llama a `onconfirm`. Con `formaction` (y `formmethod`, `post` por omisión) y sin `onconfirm`, confirmar envía el formulario de la hoja a esa dirección sin revisar sus campos, y así elimina también en una página sin JavaScript, donde la confirmación es un popover con la misma caja.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | "Eliminar", porque la hoja ya dice qué elimina |
| `name` | `string` | | lo que oye un lector de pantalla cuando `label` dice solo la acción porque la hoja ya dice qué elimina: "Eliminar sección" para "Eliminar" |
| `confirm` | `{ title, message, confirmLabel, cancelLabel? }` | obligatorio | `cancelLabel` es "Cancelar" por omisión |
| `disabled` | `boolean` | `false` | con `disabled` la acción queda a la mitad, no responde y debajo dice `disabledReason` |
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
