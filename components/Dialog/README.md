# Dialog

Pregunta que bloquea la pantalla hasta que la persona confirma o cancela.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `title` | `string` | obligatorio | |
| `message` | `string \| Snippet` | obligatorio | |
| `confirmLabel` | `string` | obligatorio | |
| `cancelLabel` | `string` | obligatorio | |
| `destructive` | `boolean` | `false` | |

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
| `tests/Dialog.svelte.test.ts` | el mensaje, los dos botones y la variante destructiva (jsdom) |
