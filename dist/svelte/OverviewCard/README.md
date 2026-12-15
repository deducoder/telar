# OverviewCard

Tarjeta de resumen de algo que la persona tiene funcionando: su nombre, su estado y su regla en la cabeza, sus ajustes al final de ella y tres cifras de cómo va.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `rule` | `string` | | |
| `figures` | `Figure[]` | | |
| `note` | `string` | | |
| `settingsLabel` | `string` | `'Ajustes'` | |

## Snippets

| Snippet | |
|---|---|
| `status` | opcional |

## Events

| Evento | Firma |
|---|---|
| `onsettings` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/OverviewCard.svelte.test.ts` | la cabeza con el nombre, el estado y la regla, las cifras con su etiqueta o la línea de cuándo empieza, y su único botón, los ajustes (jsdom) |
| `tests/OverviewCard.browser.test.ts` | el nombre largo en dos líneas antes de los ajustes, que quedan en el mismo lugar en cada estado, y los tres valores a la misma altura cuando una etiqueta ocupa dos líneas |
