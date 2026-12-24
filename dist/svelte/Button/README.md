# Button

Botón del sistema en sus variantes, con un estado de ocupado mientras la acción espera al servidor.

Además acepta los atributos de `<button>`, menos `class`, `children`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `variant` | `'primary' \| 'tonal' \| 'secondary' \| 'destructive' \| 'text'` | `'primary'` | |
| `danger` | `boolean` | `false` | el texto en el color de peligro; solo con `variant="text"`: el relleno es `destructive` |
| `block` | `boolean` | `false` | |
| `small` | `boolean` | `false` | |
| `busy` | `boolean` | `false` | |
| `busyLabel` | `string` | | |
| `disabled` | `boolean` | `false` | no responde; mientras espera al servidor va `busy`, que conserva el foco |
| `disabledReason` | `string` | | por qué no se puede usar, debajo del botón; solo con `block` y `disabled` |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Button.svelte.test.ts` | las clases de cada variante, sus atributos, el estado de ocupado y el deshabilitado con su razón (jsdom) |
| `tests/Button.browser.test.ts` | deshabilitado con su razón, lo que oye un lector de pantalla: su nombre, que no se puede usar y por qué, después de lo que el producto diga de él; al tocarlo no hace nada |
