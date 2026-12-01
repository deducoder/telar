# TextArea

Área de texto que crece con lo escrito hasta un máximo.

Además acepta los atributos de `<textarea>`, menos `value`, `class`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | `''` | enlazable |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TextArea.svelte.test.ts` | que crezca y se encoja con su texto (jsdom) |
