# ActionSheet

Lista de acciones que en una pantalla chica sube como hoja desde abajo y desde 1024 de ancho es un menú anclado a su botón.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `actions` | `Action[]` | obligatorio | |
| `title` | `string` | obligatorio | |
| `closeLabel` | `string` | obligatorio | |
| `label` | `string` | obligatorio | |
| `triggerClass` | `string` | `''` | |
| `open` | `boolean` | `false` | enlazable |

## Snippets

| Snippet | |
|---|---|
| `trigger` | obligatorio |

## Events

| Evento | Firma |
|---|---|
| `onselect` | `(value: string) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa y su velo en el teléfono
- `Menu`: el menú desde 1024
- `shared/sheet-drag`: decide qué pasa al soltar un arrastre

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/ActionSheet.svelte.test.ts` | la hoja en el teléfono, el menú desde 1024 y las opciones que no aplican (jsdom) |
| `tests/ActionSheet.browser.test.ts` | el gesto con el dedo y la marca de la opción elegida |
