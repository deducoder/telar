# Figures

Unas cuantas cifras, cada una con su nombre, acomodadas por el ancho de su lugar.

## Import

```js
import Figures from "@deducoder/telar/components/Figures.svelte";
```

## Use

```svelte
<Figures
	items={[
		{ label: 'Hoy', value: '1,204', change: '12 más que ayer' },
		{ label: 'Esta semana', value: '6,310' }
	]}
/>
```

Textos del producto: el `label`, el `value` y, si cambió, el `change` de cada una de las `items`; y, si el lugar no tiene un título que lo diga, `label`.

El valor es un texto corto que el producto ya escribió, como «$96,320.50» o «1,204»: Telar no le da formato. `change` no es solo una flecha o un signo, sino «12 más que ayer»; va en gris bajo el valor.

### Layout

Se acomodan por el ancho de su lugar, sin una propiedad de columnas: hasta tres van en una línea y cuatro, de dos en dos hasta que caben en una. Una cifra que no cabe junto a las otras baja completa a la línea de abajo; nunca se corta ni se hace más chica.

Los nombres, los valores y los cambios de un renglón empiezan a la misma altura, aunque uno ocupe dos líneas: eso lo acomoda `Figures`. Con más de cuatro ninguna destaca: usa una lista.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Figure[]` | obligatorio | cada una con su nombre (`label`) y su valor (`value`), que se muestra como lo escribe el producto, y, si cambió, cómo (`change`), con palabras; con cambio, usa este componente y no la clase `t-figs` a mano, que no empareja los renglones |
| `label` | `string` | | de qué son las cifras, para un lector de pantalla |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Figures.svelte.test.ts` | cada cifra con su nombre, su valor y, si cambió, su cambio con palabras, el valor como lo escribe el producto, y el nombre del grupo (jsdom) |
| `tests/Figures.browser.test.ts` | cuatro cifras de dos en dos hasta que caben en una línea, sean cuales sean sus valores, nombres y cambios; la que no cabe, completa a la línea de abajo; los nombres, los valores y los cambios de un renglón a la misma altura, aunque uno ocupe dos; y que se vuelven a medir cuando cambian, cuando se muestran y cuando cambia su letra |
