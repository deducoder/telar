# Theme

Raíz `.telar` de un producto, que aplica y recuerda la elección de modo claro u oscuro.

Además acepta los atributos de `<div>`, menos `class`, `children`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `choice` | `'light' \| 'dark'` | | enlazable |
| `storageKey` | `string` | obligatorio | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Theme.server.test.ts` | lo que dibuja el servidor |
| `tests/Theme.svelte.test.ts` | la raíz, la elección, su memoria y la herencia del modo (jsdom) |
