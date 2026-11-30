# CodeDisplay

Muestra un código con su QR, dibujado en el navegador, para leerlo o copiarlo. Con título es una tarjeta de recompensa.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | obligatorio | |
| `label` | `string` | obligatorio | |
| `qrLabel` | `string` | obligatorio | |
| `copyLabel` | `string` | obligatorio | |
| `compact` | `boolean` | `false` | |
| `qrOnly` | `boolean` | `false` | |
| `title` | `string` | | |
| `progress` | `string` | | |
| `paused` | `boolean` | `false` | |
| `stamps` | `{ total: number; earned: number; label: string }` | | |

## Events

| Evento | Firma |
|---|---|
| `oncopy` | `(value: string) => void` |
| `oncopyerror` | `(value: string) => void` |
| `onopen` | `() => void` |

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CodeDisplay.svelte.test.ts` | el código, el QR, copiar y la tarjeta de recompensa (jsdom) |
| `tests/CodeDisplay.browser.test.ts` | la variante de solo QR |
| `tests/RewardCard.browser.test.ts` | el dibujo de la tarjeta de recompensa y sus sellos |
