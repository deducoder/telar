# AppShell

El marco de una pantalla que va en teléfono y en escritorio: con menos de 1024 de ancho se dibuja como `TabScreen` y desde 1024 como `DesktopShell`, desde el primer dibujo y sin JavaScript. El contenido se escribe una sola vez.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `back` | `{ href: string; label: string }` | | la flecha atrás de una página abierta desde otra: sobre el título en teléfono, a su izquierda en escritorio |
| `tabs` | `Tab[]` | obligatorio | |
| `current` | `number` | obligatorio | |
| `label` | `string` | obligatorio | |

## Snippets

| Snippet | |
|---|---|
| `nav` | obligatorio |
| `actions` | opcional |
| `panel` | opcional |
| `summary` | opcional |
| `children` | obligatorio |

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
