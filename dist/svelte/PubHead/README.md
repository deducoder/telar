# PubHead

Encabezado de la página pública, con el botón de idioma y, si lo hay, el de historial. Deprecado: se quita en v0.16.0 y nada lo reemplaza.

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
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/PubHead.svelte.test.ts` | sus dos botones, como enlace o como botón, y el aviso de que se quita (jsdom) |
| `tests/PubHead.browser.test.ts` | su posición y los iconos |
