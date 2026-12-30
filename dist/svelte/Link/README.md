# Link

Un enlace de texto: lleva a otro lugar. Si cambia algo, es un botón.

## Import

```js
import Link from "@deducoder/telar/components/Link.svelte";
```

## Use

```svelte
<Link href="/pedidos">Ver los pedidos</Link>
```

El texto dice a dónde lleva. Suelto, en su propia línea, en una fila o en un pie, va en el color de acento y sin línea: sale al señalarlo y al presionarlo. Con el teclado lleva el anillo en lugar de la línea, alrededor de todos sus renglones. Al presionarlo, su texto y su línea además se oscurecen, o se aclaran en oscuro. Se toca en 44 de alto.

Es un `<a>` con la clase `t-link` y acepta los atributos de `<a>`, como `target`, `rel` o `aria-label`, menos `class`.

### Inside a paragraph

Con `inline` va dentro de un texto: toma su letra, va en su color, también en un texto gris, y su línea, siempre a la vista, dice que es un enlace. Al señalarlo toma el acento, y con el teclado un anillo rodea cada uno de sus renglones en lugar de la línea, sin tapar lo que tiene al lado. Un enlace a media frase siempre lo lleva: ahí el color solo no basta para distinguirlo.

```svelte
<p>Lee los <Link inline href="/terminos">términos de uso</Link> antes de seguir.</p>
```

### When it is held

Al mantenerlo con el dedo no abre el menú del navegador. `data-hold="menu"` lo conserva. Lo que sale de la app abre el de Telar, con `HoldMenu`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `href` | `string` | obligatorio | a dónde lleva |
| `inline` | `boolean` | `false` | va dentro de un párrafo, con la letra y el color del texto |

## Snippets

| Snippet | Description |
|---|---|
| `children` | lo que dice: el lugar al que lleva |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Link.browser.test.ts` | que suelto no lleva línea hasta señalarlo y se toca en 44; que se señala, se presiona y se enfoca como `t-link`; su foco en colores forzados; que dentro de un párrafo toma su letra y su color, con su línea, y no lo hace más alto; que lleva a donde dice, también con el teclado, y los atributos que pasa |
