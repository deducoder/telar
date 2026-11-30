# TextArea

Área de texto que crece con lo escrito hasta un máximo.

Además acepta los atributos de `<textarea>`, menos `value`, `class`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | `''` | enlazable |

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TextArea.svelte.test.ts` | que crezca y se encoja con su texto (jsdom) |
