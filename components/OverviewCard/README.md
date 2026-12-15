# OverviewCard

Tarjeta de resumen de algo que la persona tiene funcionando: su nombre, su estado y su regla en la cabeza, sus ajustes al final de ella y tres cifras de cómo va.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `rule` | `string` | | va después del estado, separada por «·»; una larga ocupa las líneas que necesita junto al estado. Un «·» dentro de tu texto es tuyo: pégalo a la palabra anterior con un espacio que no se parte si no debe abrir una línea |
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
| `tests/OverviewCard.browser.test.ts` | el nombre largo en dos líneas antes de los ajustes, que quedan en el mismo lugar en cada estado, los tres valores a la misma altura cuando una etiqueta ocupa dos líneas, y una regla larga que sigue en la línea del estado y ocupa ahí las líneas que necesita, sin que su separador abra una |
