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

En una computadora se escribe. Con `name`, el lugar solo, se lee «Pedidos» y se oye completo: `name` va dentro de `label`. Sin él se escribe `label`.

### State

```svelte
<AppBar title="Pedido 1042">
	{#snippet status()}<Badge label="En curso" status="running" />{/snippet}
</AppBar>
```

`status` dice cómo va lo que muestra la pantalla. En un teléfono va debajo del título, y en una computadora a su lado. Es un `Badge`, y nunca una acción: se dibuja dos veces, una para la línea que queda al desplazar en una computadora, y solo una se oye.

### Actions

```svelte
<AppBar
	title="Pedidos"
	actions={[
		{ label: 'Crear pedido', icon: add, onclick: create },
		{ label: 'Buscar', icon: search, onclick: find }
	]}
/>
```

La primera es la principal, la que más se usa. En un teléfono, hasta tres están a la vista; de cuatro en adelante quedan las dos primeras y las demás van en un menú. Una con `href` es un enlace. `icon` es el trazo de un ícono de 960, como en `t-ico`.

También puedes pasar tus propios botones, con un snippet: Telar los dibuja tal cual y nunca los junta en el menú. Dos o más botones de ícono van en `HeadPill`.

### On a phone

Los botones van en una línea de 44, o 40 en una pantalla de pestaña vista en una computadora, y el título debajo, a 12. Sin regresar, el título sube a esa línea; si una de sus palabras, su estado o una palabra de su línea no cabe junto a los botones, baja a su propio renglón: nada se parte ni se encima. Uno largo ocupa más renglones: nunca empuja a los botones ni queda detrás de ellos.

### On a computer

Desde 1024 todo es más chico: regresar va escrito arriba del título, que mide 24, y las dos primeras acciones con su texto, de 32 de alto, al final de ese renglón, la principal al último. Si hay más, van en ⋮ al final, y también las que no caben en una cabecera angosta, como la de una pantalla con panel lateral. Tus propios botones toman el mismo alto. En una pantalla ancha que se toca, los botones miden 44. Lo decide el CSS, así que el servidor ya la manda con su forma.

### Sticky

Con `sticky`, al desplazar la página los botones se quedan arriba, toman el fondo de la barra de pestañas y el título los acompaña al centro. El contenido se desvanece antes de llegar a ellos. En iPhone no pasa por debajo de la hora: respeta el área segura.

Si el contenido se desplaza dentro de una caja y no con la página, Telar la encuentra; también puedes pasarla en `scroller`. Para que se queden arriba toda la pantalla, `AppBar` va directo en lo que contiene a todo el contenido.

En una computadora, al irse el título queda una línea de lado a lado con el lugar, el símbolo de su estado, el título y las acciones, que no se mueven.

### Over a Table

En un teléfono, cuando el título de una `Table` llega arriba, `AppBar` le da su lugar: se van la flecha, el título y las acciones, también para el teclado y un lector de pantalla, y regresan cuando la tabla baja o termina. Lo mismo mientras se eligen filas. Una tabla que es solo una columna de la pantalla no lo quita. No hay que hacer nada: con `sticky` y los dos en lo mismo que se desplaza, se avisan entre ellos.

### Long title

Si el título no cabe entre los botones, dos o más acciones se juntan en el menú y, si aún no cabe, se corta con «…». Arriba de la página siempre se lee completo. Al juntarse, la píldora toma su nuevo ancho con el resorte con que cambia de pestaña: el ícono que se va se encoge, el que llega crece y ⋮, si ya estaba, se queda en su lugar. Con menos movimiento cambia de una vez.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | obligatorio | el título de la pantalla, su `h1` |
| `subtitle` | `string` | | una frase bajo el título |
| `back` | `{ href: string; label: string; name?: string }` | | la flecha para regresar, un enlace a `href` que se oye como `label`; `name` es el lugar solo, como se escribe en una computadora |
| `actions` | `{ label: string; icon: string; onclick?: () => void; href?: string }[] \| Snippet` | | lo que se puede hacer; la primera es la principal. O un snippet con tus propios botones |
| `sticky` | `boolean` | `false` | al desplazar, los botones se quedan arriba y el título los acompaña |
| `scroller` | `HTMLElement` | | con `sticky`, la caja que se desplaza; sin ella, la más cercana o la página |
| `moreLabel` | `string` | `'Más opciones'` | el nombre del botón que abre el menú |
| `actionsLabel` | `string` | `'Acciones de la página'` | lo que se oye al llegar a los botones juntos |

## Snippets

| Snippet | Description |
|---|---|
| `status` | opcional; el estado de lo que muestra la pantalla, un `Badge` debajo del título, o a su lado en una computadora |

## Internal pieces

- `Button`: las dos primeras acciones, en una computadora
- `HeadPill`: los botones juntos, dos o tres
- `IconButton`: la flecha para regresar y cada acción a la vista
- `Menu`: las acciones que no están a la vista
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: las duraciones y curvas con que la píldora cambia de ancho
- `shared/scroller`: la caja que se desplaza con ella dentro
- `shared/top-line`: a quién le da su lugar arriba

## Tests

| File | Description |
|---|---|
| `tests/AppBar.svelte.test.ts` | que sin acciones ni regreso no hay línea, y que regresar se lee completo si su lugar no tiene nombre (jsdom) |
| `tests/AppBar.actions.browser.test.ts` | con una a cinco acciones, cuáles se ven, cuánto miden y cuáles van en el menú; que cada una hace lo suyo una vez, también un enlace; los botones del producto tal cual, y el orden con el teclado |
| `tests/AppBar.browser.test.ts` | un solo `h1` y su frase; la línea de 44 con el título debajo, y el título en ella sin regresar; que uno largo baja de renglón y va bajo los botones si una palabra o el estado no cabe, sin moverse al desplazar; y que regresar es un enlace que dice a dónde lleva |
| `tests/AppBar.focus.browser.test.ts` | que el foco llega a los botones de la barra sin mover la página, con el teclado y al cerrar el menú con Escape, y que regresa a la acción que lo tenía cuando las acciones vuelven |
| `tests/AppBar.gather.browser.test.ts` | un título largo a 320 y 390: primero las acciones se juntan en el menú y luego se corta; el foco, el menú abierto y la computadora |
| `tests/AppBar.line.browser.test.ts` | la línea que queda al desplazar una computadora: el lugar, el símbolo del estado, el nombre y las acciones, en la página y en una caja; el fondo y su línea, un nombre largo, un solo menú, que no se mueve ni pierde el foco, y menos movimiento |
| `tests/AppBar.server.browser.test.ts` | que el servidor ya la dibuja como queda con JavaScript, en teléfono y en computadora |
| `tests/AppBar.sticky.browser.test.ts` | al desplazar, los botones quietos con el fondo de la barra de pestañas y el título centrado, y arriba todo como al inicio, en la página y en una caja; que nada se ve detrás, los toques, el foco, menos movimiento y el área segura |
| `tests/AppBar.turn.browser.test.ts` | el movimiento con que los botones se vuelven uno y al revés: el ancho, los íconos que se van, llegan o se quedan, que nada se sale de la píldora, el regreso a medio camino, el menú que se abre entonces, menos movimiento y colores forzados |
| `tests/AppBar.wide.browser.test.ts` | en computadora, regresar escrito arriba del título de 24; las dos primeras acciones con su texto al final y las demás en el menú, al final, sin oírse dos veces; los botones del producto y una pantalla ancha que se toca; un título largo, el cambio de forma en 1024 y el estado junto al título |
