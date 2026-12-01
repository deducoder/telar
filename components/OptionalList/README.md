# OptionalList

Lista opcional al final de una hoja, que se pliega y dice en palabras lo elegido.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `summary` | `string` | obligatorio | |
| `folded` | `boolean` | `false` | |
| `id` | `string` | | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Disclosure`: la cabecera y el plegado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/OptionalList.svelte.test.ts` | la cabecera, el resumen y si empieza plegada (jsdom) |
| `tests/OptionalList.browser.test.ts` | el área de la cabecera y el giro de su flecha |
