# Identity

Identidad centrada de un negocio: foto redonda, nombre y una línea que lo describe.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `image` | `string` | | |
| `alt` | `string` | `''` | |
| `name` | `string` | obligatorio | |
| `line` | `string` | | |

## Snippets

| Snippet | |
|---|---|
| `upload` | opcional |

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Identity.svelte.test.ts` | su estructura, el texto alternativo y la carga en el lugar de la foto (jsdom) |
| `tests/Identity.browser.test.ts` | las medidas, el corte de textos largos y la carga redonda |
