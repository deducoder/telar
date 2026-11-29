# Button

Botón del sistema en sus variantes, con un estado de ocupado mientras la acción espera al servidor.

Además acepta los atributos de `<button>`, menos `class`, `disabled`, `children`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'destructive' \| 'text'` | `'primary'` | |
| `block` | `boolean` | `false` | |
| `small` | `boolean` | `false` | |
| `busy` | `boolean` | `false` | |
| `busyLabel` | `string` | | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Button.svelte.test.ts` | las clases de cada variante, sus atributos y el estado de ocupado (jsdom) |
