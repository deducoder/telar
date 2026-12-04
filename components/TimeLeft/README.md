# TimeLeft

Insignia del tiempo que queda para atender algo, con aviso al acercarse el final y un estado vencido.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `minutes` | `number` | obligatorio | |
| `warnAt` | `number` | obligatorio | |
| `label` | `(minutes: number) => string` | obligatorio | |
| `announce` | `(minutes: number) => string` | | |
| `expiredLabel` | `string` | obligatorio | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TimeLeft.svelte.test.ts` | los tres estados y sus avisos (jsdom) |
| `tests/TimeLeft.browser.test.ts` | su lugar en la tarjeta y que los estados se distingan |
