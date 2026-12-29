# AppShell

El marco de una pantalla que va en teléfono y en escritorio: con menos de 1024 de ancho se dibuja como `TabScreen` y desde 1024 como `DesktopShell`, desde el primer dibujo y sin JavaScript. El contenido se escribe una sola vez.

## Import

```js
import AppShell from "@deducoder/telar/components/AppShell.svelte";
```

## Use

```svelte
<AppShell title="Lista" {tabs} current={1} label="Secciones">
	{#snippet nav()}<SideNav {...navigation} />{/snippet}
	<p>El contenido de la pantalla.</p>
</AppShell>
```

El producto escribe la pantalla una vez, con sus textos, y el CSS elige el marco por el ancho.

### Under 1024

Es la pantalla de pestaña de `TabScreen`: cabecera, contenido en una columna de hasta 480 y barra de pestañas abajo. La barra de pestañas solo se dibuja aquí.

### From 1024

Es el escritorio de `DesktopShell`: `nav`, el bloque principal con su encabezado y `panel`. `nav` (la `SideNav`) y `panel` solo se dibujan aquí.

### First paint and change of width

Como la elección es del CSS, el servidor ya manda el marco del ancho: no hay un primer dibujo de teléfono que luego cambie. Al cruzar 1024 la página cambia de marco sin recargar, con lo escrito en sus campos intacto.

### A single frame

Un producto que usa un solo marco sigue con `TabScreen` o `DesktopShell`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | obligatorio | el título de la pantalla, el `h1` de su cabecera |
| `subtitle` | `string` | | una frase debajo del título |
| `back` | `{ href: string; label: string; name?: string }` | | regresar, en una página abierta desde otra: la flecha sobre el título en teléfono, escrito en escritorio, con `name` si lo hay |
| `actions` | `{ label: string; icon: string; onclick?: () => void; href?: string }[] \| Snippet` | | los botones de la cabecera, como en `AppBar`: una lista, con la principal primero, o tus propios botones en un snippet |
| `moreLabel` | `string` | `'Más opciones'` | el nombre del botón que abre el menú, cuando `actions` es una lista |
| `actionsLabel` | `string` | `'Acciones de la página'` | lo que se oye al llegar a los dos botones juntos de esa lista |
| `sticky` | `boolean` | `false` | al desplazar, los botones de la cabecera se quedan arriba y el título los acompaña; desde 1024 el contenido se desplaza dentro del bloque principal |
| `tabs` | `Tab[]` | obligatorio | las pestañas de la barra de abajo, con la misma forma que en `TabBar` |
| `current` | `number` | obligatorio | el índice de la pestaña donde está la persona |
| `label` | `string` | obligatorio | el nombre de la barra de pestañas para un lector de pantalla |

## Snippets

| Snippet | Description |
|---|---|
| `nav` | obligatorio; la navegación lateral (`SideNav`), el primer bloque desde 1024; con menos ancho no se dibuja |
| `status` | opcional; el estado de lo que muestra la pantalla, un `Badge` debajo del título, o a su lado en escritorio |
| `panel` | opcional; el panel lateral (`SidePanel`), el tercer bloque desde 1024; con menos ancho no se dibuja |
| `summary` | opcional; la barra de resumen de una selección (`SummaryBar`) |
| `children` | obligatorio; el contenido de la pantalla, que se escribe una sola vez para los dos marcos |

## Events

| Event | Signature | Description |
|---|---|---|
| `onselect` | `(index: number) => void` | al tocar una pestaña que no es la actual, antes de que su enlace cambie de página; recibe su índice |
| `onreselect` | `(index: number) => void` | al tocar la pestaña actual en su propia página, que además sube al inicio; recibe su índice |

## Internal pieces

- `AppBar`: la cabecera, con la forma de cada marco
- `TabBar`: la barra de pestañas, dentro de su envoltura fija
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/AppShell.svelte.test.ts` | un solo marcado con la navegación, el cuerpo, el panel, la barra de resumen y la de pestañas, el contenido una vez y la flecha atrás (jsdom) |
| `tests/AppShell.browser.test.ts` | el marco de escritorio desde 1024 y el de teléfono abajo, en la página del servidor sin JavaScript; el cambio de marco sin recargar, con lo escrito intacto; las mismas medidas que `TabScreen` y `DesktopShell`; la frase debajo del título y la cabecera que se queda al desplazar |
