# Fab

Botón flotante de la acción principal, que se pliega a un círculo al bajar y se extiende al subir.

Obsoleto: crear va en la cabecera de la pestaña (`TabScreen` con `actions`, solo o en `t-headpill`). Sigue funcionando igual, avisa en la consola en desarrollo y se quita en v0.12.0.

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

- `Layer`: si hay una capa abierta, que fija la página y mientras tanto no se mide
- `shared/deprecated`: avisa una vez, solo en desarrollo, que el componente es obsoleto y con qué se reemplaza
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Fab.svelte.test.ts` | cuándo se pliega y se extiende, que se queda como estaba mientras hay una capa abierta, su nombre accesible y el aviso de obsoleto, solo en desarrollo (jsdom) |
| `tests/Fab.browser.test.ts` | la geometría del plegado, lo que anima y su sombra |
