# Contents

La lista de contenido de un sitio de documentación junto a su página (`t-contents`): páginas sueltas y secciones que se pliegan, con la página abierta marcada y su sección abierta.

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

Lleva `aria-current="page"` y va en una píldora del acento (`--accent-tint` y texto `--accent`); las demás toman el velo del texto al pasar el puntero y al presionarlas, como toda pieza que se toca.

La página abierta se trae a la vista en la caja en que se desplaza la lista, al dibujarse y cuando el producto abre otra: libre de los encabezados y de lo que la caja deja fuera en sus orillas (su `scroll-padding`, como la parte de una hoja que la pantalla oculta). Solo se mueve esa caja, así que una lista que pasa con la página nunca mueve la página.

### Open section

La sección de la página abierta está abierta; si la página no está en ninguna, se abre la primera. Si el producto abre otra página sin dibujar la lista de nuevo, se abre la sección de esa página. La sección abierta se guarda por su nombre, así que una sección que el producto agrega o mueve no toma su lugar.

Hay a lo más una sección abierta: abrir una cierra la otra y tocar la abierta la cierra, al instante y girando solo su flecha. Al abrir una sección con la otra leída hasta abajo, la lista vuelve a su primera familia: desplaza la columna en la que va o, si la lista pasa con la página, la página.

### Section with its own page

El nombre es un enlace que lleva a ella y, a su lado, la flecha (`t-contents-fold`) es un botón que solo pliega.

### Headers in sight

Los encabezados siguen a la vista mientras la lista se desplaza: cada uno se pega arriba bajo los anteriores y, mientras no se llega a su lugar, abajo sobre los siguientes. Un enlace que toma el foco no queda detrás de ellos.

### Markup

Un `nav.t-contents` lleva sus páginas sueltas como enlaces y, por sección, un encabezado (`t-contents-head`) en el sans del texto, 15 y 500, con su número de páginas en un `i` gris y la flecha (`t-contents-i`) a la derecha. Si la sección tiene su propia página, el encabezado es un `div.t-contents-head` con el enlace de su nombre y su flecha en un botón aparte (`t-contents-fold`).

Los encabezados son `sticky` con el fondo de la página (`--surface`): se apilan arriba y abajo por su lugar (`--i`) entre todas las secciones (`--n`).

### Levels and families

Las páginas de la sección van en su nivel (`t-contents-level`), a 12 de la orilla y colgadas de una línea guía de 1 en `--line`, como el riel de En esta página, y cada familia lleva su etiqueta (`t-contents-group`, 12/16, 500 y gris, con 16 arriba) dentro del nivel, y sus páginas entran 12 más que ella, con la píldora de la abierta; un nivel sin etiqueta deja sus páginas donde estaban.

### Long names

Un nombre largo de página pasa a dos líneas y no se corta. El de una sección se queda en una línea, cortado con «…», porque los encabezados se apilan por su lugar y cada uno mide una fila.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre de la navegación ("Documentación") |
| `items` | `({ title: string; href: string } \| { title: string; href?: string; groups: { label?: string; pages: { title: string; href: string }[] }[] })[]` | obligatorio | las páginas sueltas, como el inicio, y las secciones, en su orden; el `label` de un grupo es su familia; una sección con `href` tiene su propia página; un grupo sin `label` va sin etiqueta |
| `current` | `string` | | el `href` de la página abierta: la marca y abre su sección |
| `openLabel` | `(section: string) => string` | el nombre de la sección | el nombre de la flecha de una sección con su propia página: "Páginas de Instalar" |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Contents.svelte.test.ts` | las páginas sueltas, cada sección con su número y sus páginas bajo su familia, la página abierta marcada con su sección abierta, la primera abierta cuando la página no está en ninguna, una sola sección abierta a la vez, y la sección con su propia página, que lleva a ella con su nombre y se pliega solo con su flecha (jsdom) |
| `tests/Contents.browser.test.ts` | en una caja que se desplaza, los encabezados enteros y a la vista en cada punto, la sección abierta tras leer la otra hasta el final que empieza en su primera familia, el enlace con foco que no queda detrás de un encabezado, y la página abierta que se trae a la vista en la caja libre de los encabezados, sin mover la página cuando la lista pasa con ella |
| `tests/Contents.server.test.ts` | los enlaces que llevan a su página sin JavaScript y la sección de la página abierta, abierta |
