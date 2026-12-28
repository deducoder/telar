# ChipGroup

Varios `Chip` juntos: filtros, o lo que ya está puesto y se quita.

## Import

```js
import ChipGroup from "@deducoder/telar/components/ChipGroup.svelte";
```

## Use

```svelte
<ChipGroup label="Etiquetas">
	{#each tags as tag (tag)}
		<Chip label={tag} removeLabel="Quitar {tag}" onremove={() => (tags = tags.filter((one) => one !== tag))} />
	{/each}
</ChipGroup>
```

El producto pone sus `Chip` y guarda la lista. Telar los acomoda, cierra el hueco del que se quita y lleva el foco.

### Lines

Los que no caben bajan a otra línea. Con `scroll` van en una sola que se desplaza de lado, para muchos filtros en un teléfono. Esa línea llega a los dos bordes de la pantalla, así que va dentro del margen de 16 de la página.

### When one is removed

El que sale de la lista se desvanece en su lugar y los demás cierran el hueco. Con menos movimiento, se quita de una vez. Usa una clave en tu `{#each}`, para que se vaya el que se tocó.

Si el foco estaba en él, pasa a la siguiente X; si era la última, a la anterior, y sin ninguna, al grupo. También después de un `Dialog` que pregunta, y si lo desactivas mientras guardas: si al final no se quita, el foco regresa a su X. Si la persona ya se fue a otro lugar, ahí se queda. Deja el `ChipGroup` aunque se quede vacío: si lo quitas con el último, el foco se pierde.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | cómo llama un lector de pantalla al grupo, como «Filtrar» |
| `scroll` | `boolean` | `false` | en una sola línea que se desplaza de lado |

## Snippets

| Snippet | Description |
|---|---|
| `children` | los `Chip` |

## Internal pieces

- `shared/chips`: lo que el grupo y sus `Chip` se dicen, para que uno se vaya y los demás cierren el hueco
- `shared/focusable`: dice quién toma el lugar de un control que se fue, para que un diálogo que lo abrió le regrese el foco
- `shared/motion`: lee los tiempos y las curvas de los tokens
- `shared/top-layer`: cuánto más grande o más chica se dibuja la página, para mover cada uno en su propia medida
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/ChipGroup.browser.test.ts` | cómo acomoda los `Chip`, en varias líneas o en una que se desplaza, y los 44 de cada uno; que al quitar uno se desvanece y los demás cierran el hueco; varios seguidos, el mismo dos veces, la lista completa, uno que vuelve y uno que el producto no quita; menos movimiento; a dónde va el foco, también tras un diálogo que pregunta o mientras el producto guarda, y dentro de un diálogo y una hoja; el paso de etiquetas a filtros, uno que cambia de grupo, una página con otra escala y cada `Chip` dentro de otro elemento |
| `tests/ChipGroup.server.test.ts` | que el servidor lo dibuja completo, y que al arrancar la página conserva los mismos `Chip` y responden |
| `tests/ChipGroup.svelte.test.ts` | que en las pruebas de un producto, sin animaciones, uno se quita de una vez y el foco pasa al siguiente (jsdom) |
