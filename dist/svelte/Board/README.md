# Board

Tablero de escritorio en columnas de tarjetas. Cuando no caben, muestra una columna y un control segmentado para elegirla.

## Import

```js
import Board from "@deducoder/telar/components/Board.svelte";
```

## Use

```svelte
<script lang="ts">
	const columns = [
		{ key: "nuevos", title: "Nuevos", count: 3 },
		{ key: "en-curso", title: "En curso", count: 2 },
		{ key: "listos", title: "Listos", count: 5 }
	];
</script>

<Board {columns} label="Estado">
	{#snippet column(key)}
		{#each items.filter((item) => item.column === key) as item (item.id)}
			<Card title={item.title} detail={item.detail} />
		{/each}
	{/snippet}
</Board>
```

Son tres columnas (`t-board-col`) de al menos 280 que se reparten el ancho (365 a 1440, 283 con el panel lateral abierto), cada una con su título, la cuenta de tarjetas (`count`) y las tarjetas que el snippet `column` dibuja para su `key`.

### One column

Cuando tres de 280 con 16 entre ellas no caben en su contenedor (1024 con el panel abierto, una tableta) el tablero se vuelve `t-board--one`: el control segmentado del teléfono (`OptionGroup`, "Título · cuenta") y una sola columna, la de `value`. Nunca hay desplazamiento horizontal ni una columna cortada.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` | `Column[]` | obligatorio | las columnas, en su orden, cada una con su `title`, su `key` y su `count`, cuántas tarjetas tiene |
| `label` | `string` | obligatorio | el nombre del control segmentado para un lector de pantalla, cuando se ve una sola columna |
| `value` | `string` | | enlazable; el `key` de la columna que se ve cuando solo cabe una; sin él, la primera |

## Snippets

| Snippet | Description |
|---|---|
| `column` | obligatorio; dibuja las tarjetas de una columna; recibe su `key`, un `string` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `OptionGroup`: el control segmentado

## Tests

| File | Description |
|---|---|
| `tests/Board.svelte.test.ts` | las columnas, sus títulos y cuentas, y cuándo hay control segmentado (jsdom) |
| `tests/Board.browser.test.ts` | el ancho de las columnas y el cambio a una sola |
