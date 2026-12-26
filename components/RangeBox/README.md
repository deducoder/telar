# RangeBox

Base de `RangeField`: una de sus dos cajas. Le dice a la pieza que lleva dentro que no dibuje su nombre ni su error, porque los dice el rango una sola vez, y avisa cuándo la persona sale de ella. El producto usa `RangeField` y no esta.

## Import

```js
import RangeBox from "@deducoder/telar/components/RangeBox.svelte";
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `describedby` | `string` | | los `id` de lo que el rango dice debajo de sus cajas |
| `wrong` | `boolean` | `false` | el periodo está mal, así que las dos cajas también |
| `last` | `boolean` | `false` | es la segunda caja: lo que abre termina donde ella termina |
| `least` | `number` | | en una cantidad, el otro extremo: ahí se apaga el menos |
| `most` | `number` | | en una cantidad, el otro extremo: ahí se apaga el más |
| `form` | `string` | | el `id` del formulario del rango, para un `Stepper` |
| `disabled` | `boolean` | `false` | el rango está apagado, para un `Stepper` |
| `invalidText` | `(why: 'format' \| 'min' \| 'max') => string` | | lo que dice el producto de una cantidad que la caja no toma |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; la pieza del dato |

## Events

| Event | Signature | Description |
|---|---|---|
| `ontell` | `(error: string \| boolean \| undefined) => void` | lo que está mal solo en esta caja; con `true` solo se dibuja su borde |
| `onenter` | `() => void` | el foco llegó a la caja |
| `onleft` | `() => void` | la persona salió de la caja o tocó Enter en ella |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/leave`: espera a que nadie esté presionando, para que el error no mueva un botón antes de su clic
- `shared/range-box`: lo que una caja y su pieza se dicen

## Tests

| File | Description |
|---|---|
| `tests/RangeBox.svelte.test.ts` | que solo la pieza de la caja sepa que está en un rango, y no un campo de lo que esa pieza abre (jsdom) |
| `tests/Nested.test.svelte` | la caja de esa prueba, con una pieza que abre un campo propio |
