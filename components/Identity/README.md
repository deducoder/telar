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

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Identity.svelte.test.ts` | su estructura, el texto alternativo, la carga en el lugar de la foto y la identidad sin foto (jsdom) |
| `tests/Identity.browser.test.ts` | las medidas, el corte de textos largos, la carga redonda y el nombre arriba sin foto |
