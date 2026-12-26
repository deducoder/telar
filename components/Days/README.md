# Days

Campo para elegir días de la semana, con una ayuda que dice en palabras lo elegido.

## Import

```js
import Days from "@deducoder/telar/components/Days.svelte";
```

## Use

```svelte
<script>
	const days = [
		{ short: 'Lu', name: 'Lunes' },
		{ short: 'Ma', name: 'Martes' },
		{ short: 'Mi', name: 'Miércoles' },
		{ short: 'Ju', name: 'Jueves' },
		{ short: 'Vi', name: 'Viernes' },
		{ short: 'Sá', name: 'Sábado' },
		{ short: 'Do', name: 'Domingo' }
	];
	const words = {
		none: 'Ningún día',
		all: 'Todos los días',
		range: (from, to) => `de ${from} a ${to}`,
		join: (parts) => new Intl.ListFormat('es').format(parts)
	};
	let value = $state([0, 1, 2, 3, 4]);
</script>

<Days label="Cuándo" {days} {words} bind:value />
```

Textos del producto: `label`, `days` y `words`.

Cada día cambia entre elegido y no elegido sin tocar los demás, y se puede dejar sin ninguno. Si el producto exige uno, muestra su propio error al guardar: `Days` no tiene uno. Cada día mide 40 y se toca en 44.

### Help

La ayuda dice en palabras lo elegido: tres o más días seguidos son un rango ("De lunes a viernes"), dos seguidos y los sueltos van por su nombre ("Sábado y domingo"), y la semana va de lunes a domingo sin dar la vuelta ("Lunes, martes y domingo").

Telar pone la mayúscula del inicio y el punto final.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | el título del campo |
| `days` | `Day[]` | obligatorio | los siete días de lunes a domingo, cada uno `{ short, name }`: dos letras como "Lu" y el nombre completo, que se lee como nombre accesible |
| `value` | `number[]` | `[]` | enlazable; los índices de los días elegidos, donde 0 es el lunes |
| `words` | `{ none: string; all: string; range: (from: string, to: string) => string; join: (parts: string[]) => string; }` | obligatorio | lo que dice la ayuda: `none` como "Ningún día", `all` como "Todos los días", `range(from, to)` como "de lunes a viernes" y `join(parts)`, que une las partes con comas e "y"; los nombres llegan en minúsculas |

## Events

| Event | Signature | Description |
|---|---|---|
| `onchange` | `(value: number[]) => void` | al tocar un día; recibe la lista nueva |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Days.svelte.test.ts` | los siete días, la selección y la frase de ayuda (jsdom) |
| `tests/Days.browser.test.ts` | el área de toque, el color de lo elegido, que quepan en una fila y que vayan centrados en un contenedor más ancho, con el título y la ayuda a la izquierda |
