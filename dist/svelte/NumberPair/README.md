# NumberPair

Dos campos numéricos que forman un solo dato, donde el primero limita al segundo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `first` | `number` | obligatorio | enlazable |
| `second` | `number` | obligatorio | enlazable |
| `firstLabel` | `string` | obligatorio | |
| `secondLabel` | `string` | obligatorio | |
| `decreaseLabel` | `string` | obligatorio | |
| `increaseLabel` | `string` | obligatorio | |
| `help` | `string` | obligatorio | |
| `min` | `number` | `1` | |
| `margin` | `number` | `1` | |
| `max` | `number` | `Infinity` | |

## Internal pieces

- `Stepper`: cada uno de los dos campos

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/NumberPair.svelte.test.ts` | los dos campos y cómo un número limita al otro (jsdom) |
| `tests/NumberPair.browser.test.ts` | su disposición y la ayuda que sigue a los valores |
