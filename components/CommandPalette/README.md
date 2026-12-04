# CommandPalette

Panel de búsqueda que encuentra elementos, acciones y destinos al escribir, y se abre también con ⌘K o Ctrl+K.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `label` | `string` | obligatorio | |
| `placeholder` | `string` | obligatorio | |
| `closeLabel` | `string` | obligatorio | |
| `items` | `PaletteEntry[]` | `[]` | |
| `bestLabel` | `string` | obligatorio | |
| `noResultsLabel` | `(text: string) => string` | obligatorio | |
| `noResultsHint` | `string` | | |
| `actions` | `PaletteEntry[]` | `[]` | |
| `shortcuts` | `PaletteEntry[]` | `[]` | |
| `recentLabel` | `string` | obligatorio | |
| `storageKey` | `string` | obligatorio | |
| `actionsLabel` | `string` | obligatorio | |
| `shortcutsLabel` | `string` | obligatorio | |
| `shortcut` | `boolean` | `true` | |
| `hints` | `string[]` | `[]` | |

## Events

| Evento | Firma |
|---|---|
| `onselect` | `(entry: PaletteEntry) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `command-palette`: la búsqueda: qué coincide y qué parte del título se marca
- `Layer`: la capa del panel

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CommandPalette.svelte.test.ts` | lo que muestra con y sin texto, el teclado, los recientes y su convivencia con la página (jsdom) |
| `tests/command-palette.test.ts` | qué coincide y qué parte del título se marca |
| `tests/CommandPalette.browser.test.ts` | su dibujo por tamaño de pantalla y lo que pasa después de elegir |
