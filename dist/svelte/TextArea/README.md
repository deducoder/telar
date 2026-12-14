# TextArea

Área de texto que crece con lo escrito hasta un máximo.

Además acepta los atributos de `<textarea>`, menos `value`, `class`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | `''` | enlazable |
| `invalid` | `string` | | lo que está mal, dicho por el producto: el borde de error y el mensaje debajo como su descripción |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TextArea.svelte.test.ts` | que crezca y se encoja con su texto, y que con `invalid` lleve el borde de error, el mensaje debajo y lo diga a un lector de pantalla (jsdom) |
