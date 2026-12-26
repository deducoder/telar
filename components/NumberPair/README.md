# NumberPair

Dos campos numéricos que forman un solo dato, donde el primero limita al segundo.

## Import

```js
import NumberPair from "@deducoder/telar/components/NumberPair.svelte";
```

## Use

```svelte
<NumberPair
	bind:first
	bind:second
	firstLabel="Lleva"
	secondLabel="Paga"
	decreaseLabel="Menos"
	increaseLabel="Más"
	help={`Paga ${second} de cada ${first}.`}
/>
```

Textos del producto: `firstLabel`, `secondLabel`, `decreaseLabel`, `increaseLabel` y `help`.

Son dos `Stepper` de campo lado a lado, del mismo ancho y con 8 entre ellos. El par y la ayuda van dentro de un `.t-field`, con la ayuda a 8 bajo los steppers.

### Limits

`first` limita a `second` (se ligan con `bind:first` y `bind:second`): el segundo queda `margin` por debajo del primero, ahí se apaga su + sin error, y al bajar el primero el segundo baja con él. El primero no baja de `min + margin`. `min` y `max` acotan los números.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `first` | `number` | obligatorio | enlazable; el número que limita al otro |
| `second` | `number` | obligatorio | enlazable; el número limitado, que baja con el primero |
| `firstLabel` | `string` | obligatorio | el nombre del primer campo, que se ve encima |
| `secondLabel` | `string` | obligatorio | el nombre del segundo campo, que se ve encima |
| `decreaseLabel` | `string` | obligatorio | el nombre del botón de menos en los dos campos, que oye un lector de pantalla |
| `increaseLabel` | `string` | obligatorio | el nombre del botón de más en los dos campos, que oye un lector de pantalla |
| `help` | `string` | obligatorio | el dato en palabras, como "Paga 2 de cada 3.": cambia con cualquiera de los dos números y lo escribe el producto |
| `min` | `number` | `1` | lo menos que puede ser el segundo; el primero no baja de `min + margin` |
| `margin` | `number` | `1` | cuánto queda el segundo por debajo del primero, como mínimo; con 0 pueden ser iguales |
| `max` | `number` | `Infinity` | lo más que puede ser el primero |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Stepper`: cada uno de los dos campos

## Tests

| File | Description |
|---|---|
| `tests/NumberPair.svelte.test.ts` | los dos campos y cómo un número limita al otro (jsdom) |
| `tests/NumberPair.browser.test.ts` | su disposición y la ayuda que sigue a los valores |
