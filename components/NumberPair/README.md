# NumberPair

Dos campos numéricos que forman un solo dato, donde el primero limita al segundo.

## Import

```js
import NumberPair from "@deducoder/telar/components/NumberPair.svelte";
```

## Use

Textos del producto: `firstLabel`, `secondLabel`, `decreaseLabel`, `increaseLabel` y `help`.

Son dos `Stepper` de campo lado a lado, del mismo ancho y con 8 entre ellos, para dos números que forman un solo dato. `first` limita a `second` (se ligan con `bind:first` y `bind:second`): el segundo queda `margin` por debajo del primero (1 por defecto; con 0 pueden ser iguales), ahí se apaga su + sin error, y al bajar el primero el segundo baja con él. El primero no baja de `min + margin`. `min` y `max` acotan los números. El par y la ayuda van dentro de un `.t-field`, con la ayuda a 8 bajo los steppers.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `first` | `number` | obligatorio | enlazable |
| `second` | `number` | obligatorio | enlazable |
| `firstLabel` | `string` | obligatorio | |
| `secondLabel` | `string` | obligatorio | |
| `decreaseLabel` | `string` | obligatorio | |
| `increaseLabel` | `string` | obligatorio | |
| `help` | `string` | obligatorio | el dato en palabras, como "Paga 2 de cada 3.": cambia con cualquiera de los dos números y lo escribe el producto |
| `min` | `number` | `1` | |
| `margin` | `number` | `1` | |
| `max` | `number` | `Infinity` | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Stepper`: cada uno de los dos campos

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/NumberPair.svelte.test.ts` | los dos campos y cómo un número limita al otro (jsdom) |
| `tests/NumberPair.browser.test.ts` | su disposición y la ayuda que sigue a los valores |
