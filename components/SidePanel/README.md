# SidePanel

Detalle de un elemento: panel lateral en escritorio, que puede pasar a diálogo centrado, y hoja por debajo de 1024.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `true` | enlazable |
| `title` | `string` | obligatorio | |
| `time` | `string` | | |
| `label` | `string` | obligatorio | |
| `optionsLabel` | `string` | obligatorio | |
| `viewLabel` | `string` | obligatorio | |
| `panelLabel` | `string` | `viewLabel` | |
| `closeLabel` | `string` | obligatorio | |
| `busy` | `boolean` | `false` | |
| `view` | `Mode` | | enlazable |
| `viewKey` | `string` | | |
| `confirmation` | `Confirmation` | | |

## Snippets

| Snippet | |
|---|---|
| `status` | opcional: un `Badge` con `plain`, bajo el título; en la hoja del teléfono y la tablet va en la cabeza, primero en la línea de detalle y antes de la hora |
| `actions` | opcional |
| `children` | obligatorio |

## Events

| Evento | Firma |
|---|---|
| `onoptions` | `() => void` |
| `onview` | `(mode: Mode) => void` |
| `onclose` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa del diálogo de vista
- `Dialog`: la confirmación
- `Sheet`: el detalle por debajo de 1024
- `shared/desktop-state`: el estado de escritorio que comparten `SideNav` y `SidePanel`

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/SidePanel.confirm.svelte.test.ts` | que haya un solo diálogo a la vez (jsdom) |
| `tests/SidePanel.svelte.test.ts` | el panel, la hoja y las opciones (jsdom) |
| `tests/SidePanel.view.svelte.test.ts` | el cambio de modo de vista (jsdom) |
| `tests/SidePanel.browser.test.ts` | las medidas del panel y la hoja por debajo de 1024, y el estado sin relleno bajo el título |
| `tests/SidePanel.confirm.browser.test.ts` | la confirmación sobre el panel, la hoja y el diálogo |
| `tests/SidePanel.head.browser.test.ts` | la cabecera de la hoja y del escritorio |
| `tests/SidePanel.sheet.browser.test.ts` | las decisiones en la hoja, también mientras una corre, y la línea de su cabeza: el estado solo en la primera y la hora abajo, sin punto, cuando no caben en una, y solo la hora, sin el punto, cuando su estado no dibuja nada |
| `tests/SidePanel.view.browser.test.ts` | el diálogo de vista |
