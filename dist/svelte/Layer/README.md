# Layer

Base de las capas sobre la página: las apila, atrapa el foco, cierra con Escape y regresa el foco a quien la abrió.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | |
| `label` | `string` | | |
| `labelledby` | `string` | | |
| `describedby` | `string` | | |
| `class` | `string` | `''` | |
| `style` | `string` | | |
| `veilStyle` | `string` | | |
| `floor` | `boolean` | `false` | |
| `beforeclose` | `() => boolean` | | |
| `from` | `'right'` | | |
| `motion` | `'sheet' \| 'panel'` | | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Events

| Evento | Firma |
|---|---|
| `onclose` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: lee las duraciones y los tokens de movimiento
- `shared/focusable`: el selector de lo que se alcanza con el teclado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Layer.svelte.test.ts` | abrir, cerrar, el foco, el bloqueo del scroll y su rol (jsdom) |
| `tests/Layer.browser.test.ts` | las capas en una página desplazada y unas sobre otras |
| `tests/Layer.focus.browser.test.ts` | el foco y su anillo según cómo se abrió |
| `tests/Layer.motion.browser.test.ts` | el movimiento de cada tipo de capa y la preferencia de menos movimiento |
| `tests/Layer.mount.browser.test.ts` | las capas que ya están abiertas al montar la página |
| `tests/Layer.nested.browser.test.ts` | una capa abierta dentro de otra |
