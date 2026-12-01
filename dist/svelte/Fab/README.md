# Fab

Botón flotante de la acción principal, que se pliega a un círculo al bajar y se extiende al subir.

Además acepta los atributos de `<button>`, menos `class`, `type`, `hidden`, `children`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `href` | `HTMLAnchorAttributes['href']` | | |
| `target` | `HTMLAnchorAttributes['target']` | | |
| `icon` | `string` | obligatorio | |
| `hidden` | `boolean` | `false` | |
| `withTabBar` | `boolean` | `false` | |
| `scroller` | `HTMLElement` | | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Fab.svelte.test.ts` | cuándo se pliega y se extiende, y su nombre accesible (jsdom) |
| `tests/Fab.browser.test.ts` | la geometría del plegado, lo que anima y su sombra |
