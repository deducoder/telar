# Button

Botón del sistema en sus variantes, con un estado de ocupado mientras la acción espera al servidor.

Además acepta los atributos de `<button>`, menos `class`, `disabled`, `children`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `variant` | `'primary' \| 'tonal' \| 'secondary' \| 'destructive' \| 'text'` | `'primary'` | |
| `block` | `boolean` | `false` | |
| `small` | `boolean` | `false` | |
| `busy` | `boolean` | `false` | |
| `busyLabel` | `string` | | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Button.svelte.test.ts` | las clases de cada variante, sus atributos y el estado de ocupado (jsdom) |
