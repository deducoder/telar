# Tabs

Pestañas que cambian el contenido dentro de la misma página, con el dibujo del control segmentado.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `tabs` | `Tab[]` | obligatorio | |
| `current` | `number` | `0` | enlazable; si no es de ninguna pestaña, se ve la primera |
| `label` | `string` | obligatorio | |

Cada pestaña de `tabs` lleva `label` y `content`, el snippet que se ve mientras es la actual. Todos los contenidos se quedan en la página, así que lo escrito en uno no se pierde al ver otro.

## Events

| Evento | Firma | |
|---|---|---|
| `onchange` | `(index: number) => void` | la persona pasó a otra pestaña; no suena al tocar la actual ni si el producto cambia `current` |

## Internal pieces

- `shared/content-change`: saca lo anterior hacia un lado y trae lo nuevo desde el otro
- `shared/focusable`: el selector de lo que se alcanza con el teclado
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/travel`: hacia dónde viaja la marca, para que su borde de adelante salga primero

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Tabs.svelte.test.ts` | qué contenido se ve, qué pasa al tocar una pestaña, a quién se le avisa, que lo escrito se conserva y que cada pestaña está conectada a su contenido (jsdom) |
| `tests/Tabs.server.test.ts` | la pestaña actual y su contenido, ya a la vista en lo que dibuja el servidor |
| `tests/Tabs.browser.test.ts` | la lista, la pestaña elegida y su contenido como los encuentra un lector de pantalla, y el teclado: las flechas, Inicio, Fin y Tab; y que las que no caben se quedan en una línea que se desplaza de lado |
| `tests/Tabs.motion.browser.test.ts` | hacia dónde sale el contenido anterior y desde dónde llega el nuevo, con los tokens de movimiento, que solo funde con menos movimiento o si cambia el producto, y que a medio cambio salta a la última pestaña pedida, y al nuevo contenido si se oprime Tab |
