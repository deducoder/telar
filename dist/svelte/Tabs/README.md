# Tabs

Pestañas que cambian el contenido dentro de la misma página, con el dibujo del control segmentado.

## Import

```js
import Tabs from "@deducoder/telar/components/Tabs.svelte";
```

## Use

```svelte
<script lang="ts">
	const tabs = [
		{ label: "Resumen", content: summary },
		{ label: "Notas", content: notes }
	];
</script>

{#snippet summary()}<p>El resumen del elemento.</p>{/snippet}
{#snippet notes()}<p>Las notas del elemento.</p>{/snippet}

<Tabs {tabs} label="Detalle del elemento" />
```

Las pestañas que no caben se quedan en una sola línea que se desplaza de lado, con la actual a la vista. Para cambiar de página va `LinkSelector`, y para elegir un valor, `OptionGroup`.

### Content

Todos los contenidos se quedan en la página, así que lo escrito en uno no se pierde al ver otro.

### Keyboard

Las flechas izquierda y derecha, Inicio y Fin pasan de una pestaña a otra, y Tab entra a su contenido.

### Motion

Al cambiar, lo anterior sale y lo nuevo llega desde el lado de su pestaña; si el cambio lo hace el producto, solo funde. Tocar otra pestaña a medio cambio salta directo a esa.

### Without JavaScript

Se ve la pestaña actual con su contenido, pero no se puede pasar a otra.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `tabs` | `Tab[]` | obligatorio | las pestañas, en su orden; cada una lleva `label`, su texto, y `content`, el snippet que se ve mientras es la actual |
| `current` | `number` | `0` | el índice de la que se ve; enlazable; si no es de ninguna pestaña, se ve la primera |
| `label` | `string` | obligatorio | nombra las pestañas para un lector de pantalla |

## Events

| Event | Signature | Description |
|---|---|---|
| `onchange` | `(index: number) => void` | la persona pasó a otra pestaña; no suena al tocar la actual ni si el producto cambia `current` |

## Internal pieces

- `shared/content-change`: saca lo anterior hacia un lado y trae lo nuevo desde el otro
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/travel`: hacia dónde viaja la marca, para que su borde de adelante salga primero

## Tests

| File | Description |
|---|---|
| `tests/Tabs.svelte.test.ts` | qué contenido se ve, qué pasa al tocar una pestaña, a quién se le avisa, que lo escrito se conserva y que cada pestaña está conectada a su contenido (jsdom) |
| `tests/Tabs.server.test.ts` | la pestaña actual y su contenido, ya a la vista en lo que dibuja el servidor |
| `tests/Tabs.browser.test.ts` | la lista, la pestaña elegida y su contenido como los encuentra un lector de pantalla, y el teclado: las flechas, Inicio, Fin y Tab; y que las que no caben se quedan en una línea que se desplaza de lado |
| `tests/Tabs.motion.browser.test.ts` | hacia dónde sale el contenido anterior y desde dónde llega el nuevo, con los tokens de movimiento, que solo funde con menos movimiento o si cambia el producto, y que a medio cambio salta a la última pestaña pedida, y al nuevo contenido si se oprime Tab, y que el teclado no entra al que sale |
