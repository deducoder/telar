# SideNav

Navegación lateral de escritorio, que se pliega a una columna de iconos y recuerda la elección.

## Import

```js
import SideNav from "@deducoder/telar/components/SideNav.svelte";
```

## Use

Textos del producto: `label`, `name`, `plan`, el `name` de cada grupo, el `label` y el `countLabel` de cada opción, `collapseLabel` y `expandLabel` del botón superior.

La navegación lateral de escritorio (`t-sidenav`), dentro de `DesktopShell`. Abierta mide 248 y plegada (`is-collapsed`) 72, con las mismas filas en las mismas posiciones: la identidad (`t-sidenav-id`, nombre y plan, nunca un avatar), los grupos (`t-sidenav-group`, que plegados se vuelven una línea), sus opciones y, abajo, la cuenta (`account`, `t-sidenav-end`), que no se mueve. Solo el texto aparece o se oculta; cada opción lleva su `title` para nombrarse plegada. El botón superior usa `left_panel_close` con `collapseLabel` abierta y `left_panel_open` con `expandLabel` plegada. El conteo de una opción es una insignia hasta 99+; plegada pasa a una marca pequeña de acento sobre su icono.

Sin `collapsed`, la navegación nace abierta desde 1280 y plegada de 1024 a 1279, salvo que haya una elección guardada en `storageKey` en este dispositivo; solo el botón guarda la elección. Un producto que fija `collapsed` (por ejemplo para dar lugar a un panel lateral y devolverla como estaba al cerrarlo) no guarda nada, y `collapsed` se puede enlazar con `bind:`. Plegar o abrir no anima el ancho (12 Motion): el ancho nuevo rige desde el primer cuadro, lo que está a su lado ya está donde terminará, y un recorte (`clip-path`, 200 ms con `--ease-out`) va del ancho que tenía al que tiene; al plegar, la caja anterior se mantiene hasta que el recorte la lleva a 72. El ancho que tenía se mide justo antes de cambiar y no al montar, porque Safari puede montar la pantalla antes de aplicar sus estilos. Con movimiento reducido el ancho cambia sin animación.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `name` | `string` | obligatorio | |
| `plan` | `string` | obligatorio | |
| `groups` | `Group[]` | obligatorio | lleva `items` con `href`, `label`, `icon` (la ruta del icono), `count`, `countLabel` y `current` |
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
