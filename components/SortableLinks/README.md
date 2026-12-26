# SortableLinks

Lista de filas que abren su detalle y que también se ordenan.

## Import

```js
import SortableLinks from "@deducoder/telar/components/SortableLinks.svelte";
```

## Use

```svelte
<SortableLinks
	bind:items
	moveLabel="Mover"
	help="Se muestran en este orden."
	announce={(item, position, total) => `${item.label}, posición ${position} de ${total}`}
/>
```

Textos del producto: `moveLabel`, `announce`, `help` y el `label` y el `detail` de cada elemento de `items`; cada uno lleva además su `href`.

Es una lista de filas que abren su detalle y que también se ordenan: el asa (`Grip`) a la izquierda y después la fila con su chevron, de una o dos líneas según tenga `detail`. Tocar la fila fuera del asa navega; solo el asa arrastra, con el puntero o con el teclado. Con una sola fila no hay asa.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Item[]` | obligatorio | enlazable; las filas en su orden: `id`, `label`, `href` y, si lo llevan, `detail`, una segunda línea, y `hold`, que conserva (`menu`) o quita (`none`) el menú del navegador al mantener presionado su enlace |
| `moveLabel` | `string` | obligatorio | el nombre del asa de cada fila para un lector de pantalla, como "Mover" |
| `announce` | `(item: Item, position: number, total: number) => string` | obligatorio | una función que recibe el elemento, su posición y el total y arma la frase que se lee tras moverlo, como "Elemento uno, posición 3 de 8" |
| `help` | `string` | | dice bajo la lista en qué orden se muestra |

## Events

| Event | Signature | Description |
|---|---|---|
| `onreorder` | `(items: Item[]) => void` | al soltar una fila (con el puntero, solo si cambió de lugar) y al devolverla con Escape; recibe la lista en su orden |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/drag-bounds`: mantiene la fila arrastrada dentro de su lista
- `Grip`: el asa para ordenar

## Tests

| File | Description |
|---|---|
| `tests/SortableLinks.svelte.test.ts` | las filas, el asa, el orden y el teclado (jsdom) |
| `tests/SortableLinks.browser.test.ts` | el arrastre y qué pasa si la lista desaparece durante uno |
