# Sheet

Hoja que sube desde abajo en el teléfono y es un panel centrado de 560 desde 1024 de ancho. Tiene un título, un cuerpo y, si el producto lo pide, un check en la cabecera que lo envía como formulario.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `size` | `'half' \| 'full'` | `'half'` | enlazable |
| `title` | `string` | obligatorio | |
| `subtitle` | `string` | | |
| `closeLabel` | `string` | obligatorio | |
| `backLabel` | `string` | `'Regresar'` | |
| `section` | `boolean` | `false` | |
| `dirty` | `boolean` | `false` | |
| `busy` | `boolean` | `false` | |
| `discardTitle` | `string` | `'¿Descartar los cambios?'` | |
| `discardMessage` | `string` | `'Los cambios que no guardaste se perderán.'` | |
| `discardLabel` | `string` | `'Descartar'` | |
| `keepLabel` | `string` | `'Seguir editando'` | |
| `doneLabel` | `string` | | |
| `doneDisabled` | `boolean` | `false` | |
| `formaction` | `string` | | |
| `formmethod` | `string` | | |
| `headAction` | `{ icon: string; label: string; onclick: () => void }` | | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Events

| Evento | Firma |
|---|---|
| `onclose` | `() => void` |
| `onsubmit` | `(event: SubmitEvent) => void` |

## Internal props

No son API pública.

| Prop | Para |
|---|---|
| `internalHeadEnd` | `SidePanel` |

## Internal pieces

- `Layer`: la capa y su velo
- `Dialog`: la pregunta al cerrar con cambios sin guardar
- `shared/sheet-drag`: decide qué pasa al soltar un arrastre
- `shared/motion`: lee las duraciones y los tokens de movimiento

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Sheet.server.test.ts` | el check desactivado dibujado en el servidor |
| `tests/Sheet.svelte.test.ts` | cabecera, check, cierre, secciones, teclado y `busy` (jsdom) |
| `tests/Sheet.browser.test.ts` | superficie, gestos táctiles, alto en escritorio, check y acción de cabecera |
| `tests/Sheet.grow.browser.test.ts` | el cambio de tamaño con recorte |
| `tests/Sheet.motion.browser.test.ts` | entrada, salida, rebote y menos movimiento |
| `tests/Sheet.section.browser.test.ts` | altura, lugar y check de una sección |
| `tests/Sheet.stage.browser.test.ts` | alturas media y extendida en teléfono, y arrastre |
| `tests/SwitchesSheet.browser.test.ts` | una hoja hecha solo de switches |
