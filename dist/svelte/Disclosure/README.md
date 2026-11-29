# Disclosure

Sección que se pliega y se abre desde su título, con un conteo o un resumen a la vista.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `count` | `number \| string` | | |
| `summary` | `string` | | |
| `id` | `string` | | |
| `open` | `boolean` | `false` | enlazable |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Internal pieces

- `shared/motion`: lee las duraciones y los tokens de movimiento

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Disclosure.svelte.test.ts` | abrir, cerrar, recordar el estado y el conteo (jsdom) |
| `tests/Disclosure.browser.test.ts` | el plegado con `transform` y recorte, y su geometría |
