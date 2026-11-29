# OptionGroup

Grupo para elegir una opción, como control segmentado, muestras de color, mosaicos o renglones con radio.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | |
| `value` | `string` | obligatorio | enlazable |
| `label` | `string` | obligatorio | |
| `kind` | `'segmented' \| 'swatches' \| 'tiles' \| 'rows'` | `'segmented'` | |
| `name` | `string` | | |

## Events

| Evento | Firma |
|---|---|
| `onchange` | `(value: string) => void` |

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/OptionGroup.svelte.test.ts` | las formas, el teclado y el envío sin script (jsdom) |
