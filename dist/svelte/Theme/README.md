# Theme

Raíz `.telar` de un producto, que aplica y recuerda la elección de modo claro u oscuro.

Además acepta los atributos de `<div>`, menos `class`, `children`.

También exporta `changeTheme(apply)`, que el producto llama alrededor de su cambio de modo: la página de antes se desvanece sobre la nueva en 90 ms con `--ease-in`, como al cambiar de pestaña. Sin transiciones de vista solo llama a `apply` y el modo cambia al instante.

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
- `theme-change`: cambia el modo dentro de una transición de vista (`changeTheme`)

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Theme.change.browser.test.ts` | el cambio de modo con `changeTheme`: el fundido de la página y el cambio al instante sin transiciones de vista |
| `tests/Theme.server.test.ts` | lo que dibuja el servidor |
| `tests/Theme.svelte.test.ts` | la raíz, la elección, su memoria y la herencia del modo (jsdom) |
