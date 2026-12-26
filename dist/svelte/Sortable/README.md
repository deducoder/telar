# Sortable

Lista que se ordena arrastrando una fila por su asa o con el teclado.

## Import

```js
import Sortable from "@deducoder/telar/components/Sortable.svelte";
```

## Use

```svelte
<Sortable
	bind:items
	moveLabel="Mover"
	help="Arrastra para cambiar el orden."
	announce={(item, position, total) => `${item.label}, posición ${position} de ${total}`}
/>
```

Textos del producto: `moveLabel`, `help`, `announce` y el `label` de cada elemento de `items`.

Arrastre con el puntero en el asa (`Grip`), o con el teclado: Espacio levanta la fila, las flechas la mueven, Espacio o Enter la sueltan y Escape la devuelve a su lugar. Con un solo elemento no hay manija ni ayuda.

### Motion

Mientras se arrastra, los demás elementos se recorren para abrirle espacio donde caerá (`is-sorting` en `t-sort`, `--motion-base` con `--ease-out`), sin línea; al soltarlo llega a ese espacio con `--spring` en `--motion-slide`, también si se suelta en su mismo lugar.

Con el teclado, las filas que cambian de lugar se deslizan igual, sin resorte. Con movimiento reducido cambian de lugar sin deslizarse.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Item[]` | obligatorio | enlazable; los elementos en su orden: `id`, `label` y, si lo lleva, `detail`, una segunda línea |
| `moveLabel` | `string` | obligatorio | el nombre del asa de cada fila para un lector de pantalla, como "Mover" |
| `help` | `string` | obligatorio | la ayuda bajo la lista que dice cómo se ordena; sale con dos elementos o más |
| `announce` | `(item: Item, position: number, total: number) => string` | obligatorio | una función que arma la frase que se lee tras mover, como "Elemento uno, posición 3 de 8" |
| `scroller` | `HTMLElement` | | el elemento que desplaza la lista, y que avanza solo al arrastrar cerca de su borde; sin él, la ventana |

## Events

| Event | Signature | Description |
|---|---|---|
| `onreorder` | `(items: Item[]) => void` | al soltar una fila en otro lugar y, con el teclado, en cada paso y al devolverla con Escape; recibe la lista nueva |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Grip`: el asa para ordenar
- `shared/drag-bounds`: mantiene la fila arrastrada dentro de su lista
- `shared/motion`: lee los tiempos y las curvas de los tokens de movimiento con que las filas abren espacio y la que se suelta llega a su lugar

## Tests

| File | Description |
|---|---|
| `tests/Sortable.svelte.test.ts` | el asa, el orden, el teclado y los avisos (jsdom) |
| `tests/Sortable.browser.test.ts` | el arrastre con el dedo, los límites, el espacio que abren las demás, el resorte al soltar, el teclado, menos movimiento y la lista que desaparece |
