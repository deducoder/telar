# LazyImage

Imagen de carga diferida que guarda su lugar, con un esqueleto mientras carga y un estado vacío si falla o no existe.

Además acepta los atributos de `<img>`, menos `class`, `loading`, `decoding`, `alt`, `src`, `name`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `src` | `string` | | |
| `alt` | `string` | obligatorio | |
| `ratio` | `'1x1' \| '4x3' \| '16x9' \| '3x4'` | `'4x3'` | |
| `eager` | `boolean` | `false` | |
| `name` | `string` | | en una tarjeta con foto, el nombre de lo que muestra: va en el lugar de la foto que falta, en vez del ícono |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/LazyImage.svelte.test.ts` | la carga diferida, el esqueleto, el estado vacío con su ícono o con el nombre de lo que muestra y los atributos que pasa (jsdom) |
