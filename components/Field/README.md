# Field

El campo para todo lo que se escribe en una línea, con su nombre, su ayuda y su respuesta.

Además acepta los atributos de `<input>`, menos `value`, `type`, `class`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string \| null` | `null` | enlazable; vacío es `null` |
| `label` | `string` | obligatorio | |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `count` | `(written: number, max: number \| undefined) => string` | | cuántos caracteres van, a partir de los escritos y de `maxlength` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `FieldFrame`: el nombre, la ayuda, el contador y la respuesta

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Field.svelte.test.ts` | el nombre, la ayuda, lo opcional y el contador (jsdom) |
