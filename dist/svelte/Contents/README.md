# Contents

La lista de contenido de un sitio de documentación junto a su página (`t-contents`): páginas sueltas y secciones con sus grupos, que se pliegan, con la página abierta marcada y su grupo abierto.

## Import

```js
import Contents from "@deducoder/telar/components/Contents.svelte";
```

## Use

```svelte
<script lang="ts">
	const items = [
		{ title: "Inicio", href: "/docs" },
		{
			title: "Sección uno",
			groups: [
				{
					label: "Primeros pasos",
					pages: [
						{ title: "Página uno", href: "/docs/uno" },
						{ title: "Página dos", href: "/docs/dos" }
					]
				}
			]
		}
	];
</script>

<Contents label="Documentación" {items} current="/docs/uno" />
```

Es la lista de contenido de un sitio de documentación, ayuda o legales largos (`t-contents`): va junto a la página y no es la navegación de una app. Cada página es un enlace de verdad, también sin JavaScript.

### Place

No pone caja ni desplazamiento: va sobre el fondo de la página, para no competir con lo que se lee. El producto la coloca junto a la página, en una columna que se desplaza, o en una hoja (`Sheet`) en el teléfono.

Cada fila mide 36 junto a la página, que se lee con puntero, y 44 dentro de una hoja (`t-sheet`), donde la muestra un teléfono y se toca con el dedo.

### Open page

Lleva `aria-current="page"` y va en un bloque del acento (`--accent-tint` y texto `--accent`) con las esquinas en `--radius-photo`; las demás, y las filas que se pliegan, toman el velo del texto al pasar el puntero y al presionarlas, como toda pieza que se toca.

La página abierta se trae a la vista en la caja en que se desplaza la lista, al dibujarse y cuando el producto abre otra: libre de lo que la caja deja fuera en sus orillas (su `scroll-padding`, como la parte de una hoja que la pantalla oculta). Solo se mueve esa caja, así que una lista que pasa con la página nunca mueve la página.

### Sections and groups

Una sección cuyos grupos tienen nombre (`label`) lo muestra todo de un vistazo: su nombre queda fijo, separado por una línea, y cada grupo es una fila con flecha que se abre y se cierra. Las páginas de un grupo sin nombre van sueltas bajo el de la sección.

Una sección cuyos grupos no tienen nombre es ella misma la fila que se abre y se cierra. Después de una sección con grupos, una línea la separa, para que no parezca un grupo más.

### Open group

El grupo de la página abierta está abierto y los demás cerrados; si la página no está en ninguno, como el inicio, todos están cerrados. Si el producto abre otra página sin dibujar la lista de nuevo, se abre el grupo de esa página. El grupo abierto se guarda por su nombre y el de su sección, así que lo que el producto agrega o mueve no toma su lugar.

Hay a lo más un grupo abierto: abrir uno cierra el otro y tocar el abierto lo cierra, al instante y girando solo su flecha, que apunta a la derecha cerrada y hacia abajo abierta. La fila que se tocó queda a la vista aunque el grupo que se cierra, más arriba, fuera largo: se desplaza la columna en la que va la lista o, si la lista pasa con la página, la página.

### Section with its own page

El nombre es un enlace que lleva a ella. Si la sección se pliega, a su lado va la flecha (`t-contents-fold`), un botón que solo pliega.

### Markup

Un `nav.t-contents` lleva sus páginas sueltas como enlaces. Una sección con grupos va en un `div` con `role="group"`, con su nombre (`t-contents-group`, 13/20 y 500) y sus grupos.

Lo que se pliega es un `button.t-contents-head` con su nombre en un `span` y la flecha (`t-contents-i`, dibujada hacia abajo) a la derecha, en 15/22: gris cerrado y en el color del texto abierto. Si es una sección con su propia página, es un `div.t-contents-head` con el enlace de su nombre y su flecha en un botón aparte (`t-contents-fold`).

Sus páginas van después, en su nivel (`t-contents-level`), a 12 de la orilla y colgadas de una línea guía de 1 en `--line`.

### Long names

Un nombre largo, de página o de grupo, pasa a dos líneas y no se corta.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre de la navegación ("Documentación") |
| `items` | `({ title: string; href: string } \| { title: string; href?: string; groups: { label?: string; pages: { title: string; href: string }[] }[] })[]` | obligatorio | las páginas sueltas, como el inicio, y las secciones, en su orden; un grupo con `label` se pliega bajo el nombre fijo de su sección; una sección con todos sus grupos sin `label` se pliega ella misma; una sección con `href` tiene su propia página |
| `current` | `string` | | el `href` de la página abierta: la marca y abre su grupo |
| `openLabel` | `(section: string) => string` | el nombre de la sección | el nombre de la flecha de una sección con su propia página: "Páginas de Instalar" |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Contents.svelte.test.ts` | las páginas sueltas, el nombre fijo de una sección sobre sus grupos, la sección sin grupos con nombre que se pliega ella misma, ninguna con su número de páginas, la página abierta marcada con su grupo abierto, ninguno abierto cuando la página no está en ninguno, un solo grupo abierto a la vez, y la sección con su propia página, que lleva a ella con su nombre (jsdom) |
| `tests/Contents.browser.test.ts` | en una caja que se desplaza y en una página, la fila que se tocó y sus páginas a la vista cuando el grupo que se cierra estaba arriba, y la página abierta que se trae a la vista en la caja, sin mover la página cuando la lista pasa con ella |
| `tests/Contents.server.test.ts` | los enlaces que llevan a su página sin JavaScript y el grupo de la página abierta, abierto |
