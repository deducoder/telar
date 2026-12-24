# TabBar

Barra de pestañas de la navegación principal.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `tabs` | `Tab[]` | obligatorio | |
| `current` | `number` | obligatorio | |
| `label` | `string` | obligatorio | |
| `scroller` | `HTMLElement` | | |

## Events

| Evento | Firma |
|---|---|
| `onselect` | `(index: number) => void` |
| `onreselect` | `(index: number) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/travel`: hacia dónde viaja la marca, para que su borde de adelante salga primero
- `shared/page-change`: avisa que el cambio de página que empieza el toque va hacia el lado de la pestaña tocada

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TabBar.svelte.test.ts` | las pestañas como enlaces, la actual y qué pasa al tocarlas (jsdom) |
