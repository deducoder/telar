# AppBar

La parte de arriba de una pantalla: regresar, su título y lo que se puede hacer en ella.

## Import

```js
import AppBar from "@deducoder/telar/components/AppBar.svelte";
```

## Use

```svelte
<AppBar title="Pedido 1042" back={{ href: '/pedidos', label: 'Regresar a Pedidos' }} />
```

Va uno por pantalla: `title` es su `h1`. `subtitle` es una frase debajo, en gris.

### Way back

`back` pone la flecha de una pantalla que se abrió desde otra. Es un enlace a esa pantalla, no al historial del navegador, y su `label` dice a dónde lleva. Un lugar principal de la barra de pestañas no lleva regresar.

### On a phone

Los botones van en una línea de 44 y el título debajo, a 12. Sin regresar, el título sube a esa línea. Uno largo baja de renglón: nunca empuja a los botones ni queda debajo de ellos.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | obligatorio | el título de la pantalla, su `h1` |
| `subtitle` | `string` | | una frase bajo el título |
| `back` | `{ href: string; label: string }` | | la flecha para regresar, un enlace a `href` que se oye como `label` |

## Snippets

| Snippet | Description |
|---|---|
| `actions` | tus propios botones, al final de la línea |

## Internal pieces

- `IconButton`: la flecha para regresar

## Tests

| File | Description |
|---|---|
| `tests/AppBar.browser.test.ts` | un solo `h1` y su frase; la línea de 44 con el título debajo, y el título en ella sin regresar; que uno largo baja de renglón, y que regresar es un enlace que dice a dónde lleva |
| `tests/AppBar.server.browser.test.ts` | que el servidor ya la dibuja como queda con JavaScript |
