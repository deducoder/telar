# SheetDelete

**Deprecated.** Usa `Sheet`, con un `Button` al final de su contenido, y `Dialog`. Se quita en v0.16.0.

Eliminar desde el final de una hoja: la acción de texto de peligro a todo el ancho, su confirmación y, si no se puede, su razón.

## Import

```js
import SheetDelete from "@deducoder/telar/components/SheetDelete.svelte";
```

## Use

Los textos son del producto: `label`, `name`, `disabledReason` y, en `confirm`, `title`, `message`, `confirmLabel` y `cancelLabel`.

Va como lo último del cuerpo de la `Sheet` (`t-sheet-delete`): una acción de texto de peligro a todo el ancho, 24 debajo de lo de arriba. Al tocarla se abre sobre la hoja la confirmación, un `Dialog` destructivo: Cancelar la cierra y la hoja queda como estaba; la respuesta que elimina llama a `onconfirm`.

### In a form

Con `formaction` (y `formmethod`, `post` por omisión) y sin `onconfirm`, confirmar envía el formulario de la hoja a esa dirección sin revisar sus campos. La hoja deja salir ese envío aunque guarde con `onsubmit`. Con JavaScript también funciona en una hoja sin check.

Siempre va `onconfirm`, `formaction` o los dos.

### Without JavaScript

Con `formaction` elimina también en una página sin JavaScript, donde la confirmación es un popover con la misma caja. Ahí se envía el formulario de la hoja, así que la hoja necesita su check.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | el texto de la acción: "Eliminar", porque la hoja ya dice qué elimina |
| `name` | `string` | | lo que oye un lector de pantalla cuando `label` dice solo la acción porque la hoja ya dice qué elimina: "Eliminar sección" para "Eliminar" |
| `confirm` | `{ title, message, confirmLabel, cancelLabel? }` | obligatorio | los textos de la confirmación; `cancelLabel` es "Cancelar" por omisión |
| `disabled` | `boolean` | `false` | la acción queda a la mitad, no responde y debajo dice `disabledReason` |
| `disabledReason` | `string` | | por qué no se puede eliminar, debajo de la acción; solo se ve con `disabled` |
| `formaction` | `string` | | la dirección a la que se envían los campos de la hoja para eliminar, también sin JavaScript |
| `formmethod` | `'get' \| 'post'` | `'post'` | cómo se envían los campos a `formaction` |

## Events

| Event | Signature | Description |
|---|---|---|
| `onconfirm` | `() => void` | cuando la persona confirma, con JavaScript; con él, `formaction` solo se usa sin JavaScript |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Dialog`: la confirmación cuando hay JavaScript
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| File | Description |
|---|---|
| `tests/SheetDelete.svelte.test.ts` | la acción, la confirmación con sus respuestas en el par, Cancelar, confirmar, la acción deshabilitada con su razón y el aviso de que se quita (jsdom) |
| `tests/SheetDelete.server.test.ts` | el popover que dibuja el servidor y su respuesta que envía la hoja a `formaction` sin revisar sus campos |
| `tests/SheetDelete.browser.test.ts` | la confirmación sobre la hoja, Cancelar que deja la hoja como estaba, el envío a `formaction`, también en una hoja que guarda con `onsubmit` o sin check, y la página sin JavaScript |
