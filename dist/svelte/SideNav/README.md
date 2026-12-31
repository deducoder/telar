# SideNav

Navegación lateral de escritorio, que se pliega a una columna de iconos y recuerda la elección.

## Import

```js
import SideNav from "@deducoder/telar/components/SideNav.svelte";
```

## Use

```svelte
<script lang="ts">
	const groups = [
		{
			name: "General",
			items: [
				{ href: "/", label: "Inicio", icon: home, current: true },
				{ href: "/lista", label: "Lista", icon: list, count: 3, countLabel: "3 pendientes" }
			]
		}
	];
	const account = { href: "/cuenta", label: "Cuenta", icon: person };
</script>

<SideNav
	label="Principal"
	name="Espacio uno"
	plan="Plan básico"
	{groups}
	{account}
	collapseLabel="Plegar la navegación"
	expandLabel="Abrir la navegación"
	storageKey="navegacion"
/>
```

La navegación lateral de escritorio (`t-sidenav`) va dentro de `DesktopShell` o de `AppShell`. Todos sus textos son del producto.

### Structure

De arriba abajo lleva:

- La identidad (`t-sidenav-id`): nombre y plan, nunca un avatar.
- Los grupos (`t-sidenav-group`), con sus opciones.
- La cuenta (`account`, `t-sidenav-end`), que no se mueve.

El conteo de una opción es una insignia hasta 99+; plegada pasa a una marca pequeña de acento sobre su icono.

### Open and collapsed

Abierta mide 248 y plegada (`is-collapsed`) 72, con las mismas filas en las mismas posiciones: solo el texto aparece o se oculta, y los grupos se vuelven una línea. Cada opción lleva su `title` para nombrarse plegada.

El botón superior usa `left_panel_close` con `collapseLabel` abierta y `left_panel_open` con `expandLabel` plegada.

### Remembered choice

Sin `collapsed`, la navegación nace abierta desde 1280 y plegada de 1024 a 1279, salvo que haya una elección guardada en `storageKey` en este dispositivo; solo el botón guarda la elección.

Un producto que fija `collapsed` (por ejemplo para dar lugar a un panel lateral y devolverla como estaba al cerrarlo) no guarda nada, y `collapsed` se puede enlazar con `bind:`.

Con un `SidePanel` abierto se pliega sola: el botón la abre sin guardar la elección y, al cerrar el panel, vuelve a como estaba.

### Motion

Plegar o abrir no anima el ancho: el ancho nuevo rige desde el primer cuadro, lo que está a su lado ya está donde terminará, y un recorte (`clip-path`, 200 ms con `--ease-out`) va del ancho que tenía al que tiene. Al plegar, la caja anterior se mantiene hasta que el recorte la lleva a 72.

El ancho que tenía se mide justo antes de cambiar y no al montar, porque Safari puede montar la pantalla antes de aplicar sus estilos. Con movimiento reducido el ancho cambia sin animación.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre de la navegación para un lector de pantalla |
| `name` | `string` | obligatorio | el nombre de la identidad, arriba |
| `plan` | `string` | obligatorio | la línea bajo `name`, como el plan contratado |
| `groups` | `Group[]` | obligatorio | los grupos de opciones, en su orden; cada uno lleva su `name` e `items`, con `href`, `label`, `icon` (la ruta del icono), y opcionales `count`, `countLabel` (la frase completa del conteo para un lector de pantalla), `current` (la página donde está la persona) y `hold` (`menu` deja el menú del navegador al mantener su enlace y `none` lo quita) |
| `account` | `Item` | obligatorio | la opción de la cuenta, al fondo, con la misma forma que las de `groups` |
| `collapseLabel` | `string` | obligatorio | el nombre del botón superior mientras está abierta, para un lector de pantalla |
| `expandLabel` | `string` | obligatorio | el nombre del botón superior mientras está plegada, para un lector de pantalla |
| `storageKey` | `string` | obligatorio | la clave de `localStorage` donde se guarda si la persona la dejó abierta o plegada |
| `collapsed` | `boolean` | | enlazable; si está plegada; sin él lo deciden la elección guardada o el ancho de la ventana |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/desktop-state`: el estado de escritorio que comparten `SideNav` y `SidePanel`
- `shared/motion`: lee las duraciones y los tokens de movimiento

## Tests

| File | Description |
|---|---|
| `tests/SideNav.svelte.test.ts` | su estructura, la opción actual, las cuentas, el plegado y su memoria (jsdom) |
| `tests/SideNav.browser.test.ts` | que al plegarla los íconos y la cuenta de la persona no cambian de lugar, los textos se ocultan y el número queda como una marca sobre su ícono |
| `tests/SideNav.motion.browser.test.ts` | el movimiento al plegar y abrir |
