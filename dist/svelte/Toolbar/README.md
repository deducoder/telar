# Toolbar

Barra de herramientas de escritorio con búsqueda, filtros, cambio de vista y píldoras.

## Import

```js
import Toolbar from "@deducoder/telar/components/Toolbar.svelte";
```

## Use

```svelte
<script lang="ts">
	let search = $state("");
	let view = $state("lista");
	const views = [
		{ value: "lista", label: "Lista", icon: list },
		{ value: "cuadricula", label: "Cuadrícula", icon: grid }
	];
</script>

<Toolbar searchLabel="Buscar elementos" bind:search viewsLabel="Vista" {views} bind:view />
```

La barra de herramientas de escritorio (`t-toolbar`) lleva la búsqueda (`t-affix`) al inicio y, al final de la misma línea, las vistas como `t-seg t-seg--icons`, por ejemplo lista y cuadrícula. Filtrar y cambiar lo que se ve lo hace el producto.

### Filters

Con `filters`, cada filtro es un `Select` suelto y chico, después de la búsqueda (`t-toolbar-filters`), y las vistas siguen al final (los dos dentro de `t-toolbar-tools`). Sin elegir dice `all`; al elegir, dice cuál. Cada uno elige una sola opción, y la primera de su lista es `all`, que lo quita.

```svelte
<Toolbar
	searchLabel="Buscar producto"
	bind:search
	filters={[
		{ key: "section", label: "Categoría", all: "Todas las categorías", options: sections },
		{ key: "state", label: "Estado", all: "Todos los estados", options: states }
	]}
	bind:chosen
/>
```

Mientras hay alguno puesto, un botón los quita todos a la vez (`clearLabel`) sin tocar la búsqueda.

Si no caben junto a la búsqueda, bajan todos juntos a su propio renglón, con las vistas al final.

`all` nombra lo que filtra, como «Todas las categorías» y no «Todas», porque nada más lo dice a la vista. Para una sola cosa con pocas opciones también sirven las píldoras.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `searchLabel` | `string` | obligatorio | el marcador y el nombre de la búsqueda |
| `search` | `string` | `''` | enlazable; lo escrito en la búsqueda |
| `viewsLabel` | `string` | | el nombre del control de vistas para un lector de pantalla; va con `views` |
| `views` | `View[]` | | las vistas entre las que se cambia, cada una con su `value`, su `label` (el nombre del botón, que solo muestra el ícono) y su `icon` (la ruta del ícono); sin `views` no hay control |
| `view` | `string` | | enlazable; el `value` de la vista que se ve |
| `filters` | `Filter[]` | | por qué se filtra, cada uno con su `key`, su `label` (el nombre, que solo se oye), su `all` (lo que dice sin elegir) y sus `options`, como las de `Select`; sin `filters` no hay ninguno |
| `chosen` | `Record<string, string \| null>` | `{}` | enlazable; el `value` elegido en cada filtro, por su `key`; `null`, o sin ella, no filtra |
| `filtersLabel` | `string` | `'Filtros'` | el nombre del grupo de filtros para un lector de pantalla |
| `clearLabel` | `string` | `'Quitar filtros'` | el botón que quita todos los filtros; solo se ve mientras hay alguno puesto |

## Snippets

| Snippet | Description |
|---|---|
| `pills` | opcional; las píldoras, como los filtros, van en su propia fila (`t-toolbar-pills`), debajo |

## Events

| Event | Signature | Description |
|---|---|---|
| `onsearch` | `(value: string) => void` | cada vez que cambia lo escrito; recibe el texto de la búsqueda |
| `onview` | `(value: string) => void` | al elegir una vista que no es la actual; recibe su `value` |
| `onfilter` | `(chosen: Record<string, string \| null>) => void` | al cambiar un filtro; recibe lo elegido en todos |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Select`: cada filtro, en su forma suelta y chica
- `Button`: el que quita los filtros

## Tests

| File | Description |
|---|---|
| `tests/Toolbar.svelte.test.ts` | la búsqueda, los filtros, las vistas y las píldoras (jsdom) |
| `tests/Toolbar.browser.test.ts` | la disposición de la barra, también con filtros, y de las filas de `WideRows` |
