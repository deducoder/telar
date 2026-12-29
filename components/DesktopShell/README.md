# DesktopShell

Marco de una pantalla de escritorio, desde 1024 de ancho: navegación, bloque principal y panel lateral opcional. Una pantalla que también va en teléfono usa `AppShell`: se escribe una vez y el CSS elige el marco por el ancho, de modo que el servidor ya manda el escritorio desde 1024 y el teléfono abajo, sin esperar a JavaScript y sin parpadear; elegir entre `DesktopShell` y `TabScreen` con `matchMedia` hace que el primer dibujo sea siempre el de teléfono.

## Import

```js
import DesktopShell from "@deducoder/telar/components/DesktopShell.svelte";
```

## Use

```svelte
<DesktopShell title="Elementos">
	{#snippet nav()}<SideNav {...navigation} />{/snippet}
	{#snippet actions()}<Button onclick={create}>Crear elemento</Button>{/snippet}
	<p>El contenido de la pantalla.</p>
</DesktopShell>
```

El marco de una pantalla de escritorio, de 1024 en adelante (`t-desk`): tres bloques en una fila, con 16 de margen de la página y 24 entre ellos, y nada flota sobre el tablero. Por debajo de 1024 este marco no se usa.

- Primero, la navegación: `nav`.
- Después, el bloque principal (`t-desk-main`): `children` con su encabezado (`AppBar`), que lleva el `title` como h1 de 24/32 y, al final, los botones de `actions`.
- Al último, si hay uno, el panel lateral: `panel`, dentro del flujo de la página.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | obligatorio | el título de la pantalla, en el encabezado del bloque principal |
| `subtitle` | `string` | | una frase debajo del título |
| `back` | `{ href: string; label: string; name?: string }` | | regresar, en una página abierta desde otra: va escrito arriba del título, con `name` si lo hay |
| `actions` | `{ label: string; icon: string; onclick?: () => void; href?: string }[] \| Snippet` | | los botones del encabezado, como en `AppBar`: una lista, con la principal primero, o tus propios botones en un snippet |
| `moreLabel` | `string` | `'Más opciones'` | el nombre del botón que abre el menú, cuando `actions` es una lista |
| `actionsLabel` | `string` | `'Acciones de la página'` | lo que se oye al llegar a los dos botones juntos de esa lista |
| `sticky` | `boolean` | `false` | el contenido se desplaza dentro del bloque principal y el encabezado deja arriba una línea con el título y sus botones |

## Snippets

| Snippet | Description |
|---|---|
| `nav` | obligatorio; la navegación lateral (`SideNav`), el primer bloque |
| `status` | opcional; el estado de lo que muestra la pantalla, un `Badge` junto al título |
| `panel` | opcional; el panel lateral (`SidePanel`), el tercer bloque; sin él, el bloque principal es el último |
| `children` | obligatorio; el contenido de la pantalla, debajo del encabezado |

## Internal pieces

- `AppBar`: el encabezado del bloque principal
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/DesktopShell.svelte.test.ts` | los bloques y el encabezado, con y sin regresar (jsdom) |
| `tests/DesktopShell.browser.test.ts` | los márgenes, la separación entre bloques, el título, regresar arriba de él y el desplazamiento con `sticky` |
