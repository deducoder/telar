# Toolbar

Barra de herramientas de escritorio con búsqueda, cambio de vista y píldoras.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `searchLabel` | `string` | obligatorio | |
| `search` | `string` | `''` | enlazable |
| `viewsLabel` | `string` | | |
| `views` | `View[]` | | |
| `view` | `string` | | enlazable |

## Snippets

| Snippet | |
|---|---|
| `pills` | opcional |

## Events

| Evento | Firma |
|---|---|
| `onsearch` | `(value: string) => void` |
| `onview` | `(value: string) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Toolbar.svelte.test.ts` | la búsqueda, las vistas y las píldoras (jsdom) |
| `tests/Toolbar.browser.test.ts` | la disposición de la barra y de las filas de `WideRows` |
