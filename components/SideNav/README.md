# SideNav

Navegación lateral de escritorio, que se pliega a una columna de iconos y recuerda la elección.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `name` | `string` | obligatorio | |
| `plan` | `string` | obligatorio | |
| `groups` | `Group[]` | obligatorio | |
| `account` | `Item` | obligatorio | |
| `collapseLabel` | `string` | obligatorio | |
| `expandLabel` | `string` | obligatorio | |
| `storageKey` | `string` | obligatorio | |
| `collapsed` | `boolean` | | enlazable |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/desktop-state`: el estado de escritorio que comparten `SideNav` y `SidePanel`
- `shared/motion`: lee las duraciones y los tokens de movimiento

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/SideNav.svelte.test.ts` | su estructura, la opción actual, las cuentas, el plegado y su memoria (jsdom) |
| `tests/SideNav.browser.test.ts` | las medidas abierta y plegada |
| `tests/SideNav.motion.browser.test.ts` | el movimiento al plegar y abrir |
