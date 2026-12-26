# OptionGroup

Grupo para elegir una opción, como control segmentado, muestras de color o mosaicos. Para elegir en una lista de renglones, usa `Choice`.

## Import

```js
import OptionGroup from "@deducoder/telar/components/OptionGroup.svelte";
```

## Use

```svelte
<OptionGroup
	label="Vista"
	options={[
		{ value: 'lista', label: 'Lista' },
		{ value: 'cuadricula', label: 'Cuadrícula' }
	]}
	bind:value
/>
```

Textos del producto: `label` y el `label` de cada opción en `options`.

### Segmented

Es un control: deja fuera la opción con `disabled` y, con menos de dos disponibles, no se dibuja; una opción que necesita decir por qué no se puede va en `Choice`.

### Swatches and tiles

Con `tiles` cada opción es un mosaico `t-tile` con su `sample` arriba y su nombre abajo. Si la opción trae `font` (una familia CSS, como `Georgia, serif`), su muestra se escribe en esa letra y el nombre sigue en la de Telar, para elegir una tipografía viéndola. Sin `font` la muestra va como siempre.

```svelte
<OptionGroup
	label="Tipografía"
	kind="tiles"
	options={[
		{ value: 'serif', label: 'Serif', sample: 'Aa', font: 'Georgia, serif' },
		{ value: 'sans', label: 'Sans', sample: 'Aa' }
	]}
	bind:value
/>
```

Con `swatches` cada opción es un `t-swatch` de su `color`, y su nombre solo lo oye un lector de pantalla.

### Without JavaScript

Con `name`, cada opción es un `label` con su radio, así que también se elige otra sin JavaScript; sin `name` son botones. En el segmentado, sin JavaScript la marca cambia sin deslizarse, y con él se desliza.

### Keyboard

Es un grupo de radios: las flechas mueven la elección. Sin `name`, también Inicio y Fin.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | lo que se puede elegir, en el orden en que se ve |
| `value` | `string` | obligatorio | enlazable; la opción elegida |
| `label` | `string` | obligatorio | el nombre del grupo, que oye un lector de pantalla; no se dibuja |
| `kind` | `'segmented' \| 'swatches' \| 'tiles'` | `'segmented'` | cómo se ven las opciones: en un control segmentado, en muestras de color o en mosaicos |
| `name` | `string` | | el nombre con que su formulario envía lo elegido, también sin JavaScript: lo llevan los propios radios |

Cada opción de `options` lleva `value`, `label` y, si aplica, `disabled`; `color` en `swatches`; y `sample` (la muestra sobre el nombre) y `font` (la familia CSS en que se escribe esa muestra, como `Georgia, serif`) en `tiles`.

## Events

| Event | Signature | Description |
|---|---|---|
| `onchange` | `(value: string) => void` | al elegir otra opción; recibe su `value` |

## Deprecated

Con `rows` cada opción es un renglón `t-choice` con un radio real (`t-radio`) y, a la derecha, su `trailing` (un precio, "14 días"). Una opción con `disabled` lleva `is-off`, a la mitad, no responde y, si trae `reason` (por qué no se puede elegir), lo dice en lugar de su `trailing`. Al pasar a `Choice`, los dos van en `detail`, la segunda línea de la opción.

Con `name`, su formulario lleva el valor también sin JavaScript. Mientras tanto funciona igual y avisa una vez en desarrollo.

| Name | Use instead | Removed in |
|---|---|---|
| `kind="rows"` | `Choice` | v0.16.0 |
| El `trailing` y el `reason` de una opción | el `detail` de la opción en `Choice` | v0.16.0 |

## Internal pieces

- `Layer`: si el foco llegó con el teclado, para dibujar el anillo en el segmento al que llevan las flechas también en Safari
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso de que `rows` se quita
- `shared/travel`: hacia dónde viaja la marca, para que su borde de adelante salga primero

## Tests

| File | Description |
|---|---|
| `tests/OptionGroup.svelte.test.ts` | las formas, el teclado, el envío sin script, la letra de cada muestra en `tiles` y el aviso de que `rows` se quita (jsdom) |
| `tests/OptionGroup.server.test.ts` | la muestra de cada mosaico en la letra de su opción y sin estilo cuando no la trae, dibujada en el servidor |
| `tests/OptionGroupForm.server.test.ts` | el segmentado con `name` dibujado en el servidor, con un radio real por opción |
| `tests/OptionGroupForm.browser.test.ts` | las muestras y los mosaicos con `name` se eligen y se envían sin JavaScript, y con él se anuncian como radios; el segmentado en un formulario con y sin JavaScript, su marca, el teclado y el anillo de foco, también en WebKit y no con el dedo, y el renglón que no está disponible, a la mitad y con su razón |
| `tests/OptionGroup.browser.test.ts` | cada muestra en su propia letra y el nombre en la de Telar; sin `font`, la muestra como antes |
