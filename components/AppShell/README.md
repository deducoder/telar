# AppShell

El marco de una pantalla que va en teléfono y en escritorio: con menos de 1024 de ancho se dibuja como `TabScreen` y desde 1024 como `DesktopShell`, desde el primer dibujo y sin JavaScript. El contenido se escribe una sola vez.

## Import

```js
import AppShell from "@deducoder/telar/components/AppShell.svelte";
```

## Use

Textos del producto: `title`, `label` y los de `tabs`.

El producto escribe la pantalla una vez y el CSS elige el marco por el ancho: con menos de 1024 es la pantalla de pestaña de `TabScreen` (cabecera, contenido en una columna de hasta 480 y barra de pestañas abajo) y desde 1024 es el escritorio de `DesktopShell` (`nav`, el bloque principal con su encabezado y `panel`). Como la elección es del CSS, el servidor ya manda el marco del ancho: no hay un primer dibujo de teléfono que luego cambie, y al cruzar 1024 la página cambia de marco sin recargar, con lo escrito en sus campos intacto. `nav` (la `SideNav`) y `panel` solo se dibujan desde 1024; la barra de pestañas, solo abajo. Un producto que usa un solo marco sigue con `TabScreen` o `DesktopShell`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `back` | `{ href: string; label: string }` | | la flecha atrás de una página abierta desde otra: sobre el título en teléfono, a su izquierda en escritorio |
| `tabs` | `Tab[]` | obligatorio | |
| `current` | `number` | obligatorio | el índice de la pestaña donde está la persona |
| `label` | `string` | obligatorio | |

## Snippets

| Snippet | |
|---|---|
| `nav` | obligatorio |
| `actions` | opcional |
| `panel` | opcional |
| `summary` | opcional |
| `children` | obligatorio; el contenido de la pantalla, que se escribe una sola vez para los dos marcos |

## Events

| Evento | Firma |
|---|---|
| `onselect` | `(index: number) => void` |
| `onreselect` | `(index: number) => void` |

## Internal pieces

- `TabBar`: la barra de pestañas, dentro de su envoltura fija
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/AppShell.svelte.test.ts` | un solo marcado con la navegación, el cuerpo, el panel, la barra de resumen y la de pestañas, el contenido una vez y la flecha atrás (jsdom) |
| `tests/AppShell.browser.test.ts` | el marco de escritorio desde 1024 y el de teléfono abajo, en la página del servidor sin JavaScript; el cambio de marco sin recargar, con lo escrito intacto; las mismas medidas que `TabScreen` y `DesktopShell` |
