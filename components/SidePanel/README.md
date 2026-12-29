# SidePanel

El detalle de un elemento junto a la página, en computadora, con tres zonas libres: cabecera, contenido y pie.

## Import

```js
import SidePanel from "@deducoder/telar/components/SidePanel.svelte";
```

## Use

```svelte
<SidePanel bind:open label="Detalle de Elemento uno">
	{#snippet header()}
		<div class="fila">
			<h2>Elemento uno</h2>
			<Button variant="text" onclick={() => (open = false)}>Cerrar</Button>
		</div>
	{/snippet}
	<p>Disponible desde el 22 de diciembre.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="secondary" onclick={reject}>Rechazar</Button>
			<Button onclick={accept}>Aceptar</Button>
		</div>
	{/snippet}
</SidePanel>
```

El producto pone los botones, también el de cerrar, y cómo se acomoda cada zona. La zona que no se escribe no deja su espacio. Un título (`h1` a `h4`) en la cabecera toma la letra de Telar, y cualquier estilo del producto le gana. Telar pone la superficie, su ancho y el desplazamiento.

El panel es de la computadora y no cambia de forma por el ancho de la ventana: en tableta el producto usa `Dialog` y en el teléfono, `Sheet`. El escenario `DetailSheet` muestra la composición completa de una lista, con el detalle en la pieza de cada tamaño y una pregunta (`Dialog` con `role="alertdialog"`) encima.

### Place and width

Va como `panel` de `DesktopShell`, que le da su alto. En otro lugar, dale un alto a lo que lo contiene: sin él, el panel crece con su contenido y nada se desplaza.

El ancho que pides con `width` sale del lugar de la página: con uno grande, la página puede quedar muy angosta o sin lugar. Telar no le guarda un mínimo; pruébalo en la ventana más chica en la que lo muestras.

Mientras el panel está abierto la `SideNav` se pliega, aunque la persona puede abrirla; al cerrarlo vuelve a como estaba y no se guarda nada.

### Focus and closing

No toma el foco ni se cierra con Escape o tocando fuera, porque la página sigue en uso. Al cerrarlo, el producto regresa el foco a lo que lo abrió. Tampoco lo cierres mientras una acción suya corre.

### Tall content and low windows

Si el contenido no cabe, se desplaza solo él y la cabecera y el pie siguen a la vista; cuando no tiene nada que enfocar, se llega a él con Tab y se mueve con las flechas.

En una ventana de 440 de alto o menos, como con un zoom grande, se desplaza el panel entero, con su cabecera y su pie.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `true` | enlazable; abre y cierra el panel |
| `label` | `string` | obligatorio | cómo lo llama un lector de pantalla; no se dibuja: el título que se ve va en `header` |
| `width` | `number` | | su ancho en px, mientras quepa junto a la página, a la que le quita ese lugar; sin él mide 400, y 360 en una ventana de menos de 1280 |

## Snippets

| Snippet | Description |
|---|---|
| `header` | la cabecera, a la vista mientras el contenido se desplaza, salvo en una ventana baja |
| `children` | obligatorio; el contenido, lo que se desplaza si no cabe |
| `footer` | el pie, a la vista mientras el contenido se desplaza, salvo en una ventana baja |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/reach`: si el contenido que se desplaza no tiene nada que se alcance con el teclado, se alcanza él
- `shared/keep-place`: conserva lo que la persona leía, y el campo donde está, cuando la ventana baja o recupera su alto
- `shared/desktop-state`: el estado de escritorio que comparten `SideNav` y `SidePanel`
- `shared/in-list`: que lo que va dentro no se tome por una fila de la lista donde se escribió

## Tests

| File | Description |
|---|---|
| `tests/SidePanel.zones.svelte.test.ts` | solo lo que puso el producto y ningún botón propio, el mismo panel a cualquier ancho, que `open` lo abre y lo cierra, y que la navegación sigue plegada al cambiar de un panel a otro (jsdom) |
| `tests/SidePanel.zones.browser.test.ts` | cada zona en su lugar, el panel del alto de la navegación, que se pliega a su lado, sin cabecera o sin pie, con un contenido más alto que él, cómo lo anuncia un lector de pantalla, bajo 1024, el ancho que elige el producto, y el contenido que se alcanza con Tab cuando no tiene nada que enfocar |
| `tests/SidePanel.low.browser.test.ts` | en una ventana baja se desplaza entero, todo se ve dentro de él y se recorre con el teclado; con lugar, la cabecera y el pie quietos; y lo que la persona leía, que sigue ahí cuando la ventana baja o recupera su alto |
