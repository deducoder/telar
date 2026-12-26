# Toolbar

Barra de herramientas de escritorio con búsqueda, cambio de vista y píldoras.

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

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `searchLabel` | `string` | obligatorio | el marcador y el nombre de la búsqueda |
| `search` | `string` | `''` | enlazable; lo escrito en la búsqueda |
| `viewsLabel` | `string` | | el nombre del control de vistas para un lector de pantalla; va con `views` |
| `views` | `View[]` | | las vistas entre las que se cambia, cada una con su `value`, su `label` (el nombre del botón, que solo muestra el ícono) y su `icon` (la ruta del ícono); sin `views` no hay control |
| `view` | `string` | | enlazable; el `value` de la vista que se ve |

## Snippets

| Snippet | Description |
|---|---|
| `pills` | opcional; las píldoras, como los filtros, van en su propia fila (`t-toolbar-pills`), debajo |

## Events

| Event | Signature | Description |
|---|---|---|
| `onsearch` | `(value: string) => void` | cada vez que cambia lo escrito; recibe el texto de la búsqueda |
| `onview` | `(value: string) => void` | al elegir una vista que no es la actual; recibe su `value` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Toolbar.svelte.test.ts` | la búsqueda, las vistas y las píldoras (jsdom) |
| `tests/Toolbar.browser.test.ts` | la disposición de la barra y de las filas de `WideRows` |
