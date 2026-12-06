# Dialog

Pregunta que bloquea la pantalla hasta que la persona confirma o cancela.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `title` | `string` | obligatorio | |
| `message` | `string \| Snippet` | obligatorio | |
| `confirmLabel` | `string` | obligatorio | |
| `cancelLabel` | `string` | | sin ella, una sola respuesta a todo el ancho |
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
| `tests/Dialog.svelte.test.ts` | el mensaje, el orden de las respuestas en el par, la variante destructiva y la de una sola respuesta (jsdom) |
| `tests/Dialog.browser.test.ts` | las respuestas del mismo ancho, apiladas con la que confirma arriba cuando no caben, una sola a todo el ancho y 24 bajo el mensaje |
