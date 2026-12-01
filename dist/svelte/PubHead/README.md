# PubHead

Encabezado de la página pública, con el botón de idioma y, si lo hay, el de historial.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `langLabel` | `string` | obligatorio | |
| `historyLabel` | `string` | obligatorio | |
| `langHref` | `string` | | |
| `historyHref` | `string` | | |
| `langIcon` | `string` | el icono de idioma | |
| `historyIcon` | `string` | el icono de historial | |
| `langHold` | `'menu' \| 'none'` | | |
| `historyHold` | `'menu' \| 'none'` | | |

## Events

| Evento | Firma |
|---|---|
| `onlang` | `() => void` |
| `onhistory` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/PubHead.svelte.test.ts` | sus dos botones, como enlace o como botón (jsdom) |
| `tests/PubHead.browser.test.ts` | su posición y los iconos |
