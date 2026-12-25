# OptionGroup

Grupo para elegir una opción, como control segmentado, muestras de color, mosaicos o renglones con radio. `kind="rows"` está deprecado: usa `Choice`; se quita en v0.16.0. Mientras tanto funciona igual.

## Import

```js
import OptionGroup from "@deducoder/telar/components/OptionGroup.svelte";
```

## Use

Textos del producto: `label` y el `label` de cada opción en `options`.

Con `rows` cada opción es un renglón `t-choice` con un radio real (`t-radio`) y, a la derecha, su `trailing` (un precio, "14 días"); una opción con `disabled` lleva `is-off`, a la mitad, no responde y, si trae `reason`, dice por qué en lugar de su `trailing`. Con `tiles` cada opción es un mosaico `t-tile` con su `sample` arriba y su nombre abajo; si la opción trae `font` (una familia CSS, como `Georgia, serif`), su muestra se escribe en esa letra y el nombre sigue en la de Telar, para elegir una tipografía viéndola. Sin `font` la muestra va como siempre. En `swatches` y `tiles` cada opción es un `label` (`t-swatch`, `t-tile`) con su radio, así que también se elige otra sin JavaScript; sin `name` son botones. En el segmentado cada segmento es un `label` con su radio; sin JavaScript la marca cambia sin deslizarse, y con él se desliza. Es un grupo de radios: flechas, Inicio y Fin mueven la elección. El segmentado es un control: deja fuera la opción con `disabled` y, con menos de dos disponibles, no se dibuja; una opción que necesita decir por qué no se puede va en `Choice`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | |
| `value` | `string` | obligatorio | enlazable; la opción elegida |
| `label` | `string` | obligatorio | |
| `kind` | `'segmented' \| 'swatches' \| 'tiles' \| 'rows'` | `'segmented'` | |
| `name` | `string` | | con `name`, un formulario lleva el valor también sin script: los propios radios en los cuatro `kind` |

Cada opción de `options` lleva `value`, `label` y, si aplica, `disabled`; `color` en `swatches`; `sample` (la muestra sobre el nombre) y `font` (la familia CSS en que se escribe esa muestra, como `Georgia, serif`) en `tiles`; y `trailing` y `reason` (por qué una opción con `disabled` no se puede elegir) en `rows`. Al pasar a `Choice`, los dos van en `detail`, la segunda línea de la opción.

## Events

| Evento | Firma |
|---|---|
| `onchange` | `(value: string) => void`: recibe el `value` |

## Internal pieces

- `Layer`: si el foco llegó con el teclado, para dibujar el anillo en el segmento al que llevan las flechas también en Safari
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso de que `rows` se quita
- `shared/travel`: hacia dónde viaja la marca, para que su borde de adelante salga primero

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/OptionGroup.svelte.test.ts` | las formas, el teclado, el envío sin script, la letra de cada muestra en `tiles` y el aviso de que `rows` se quita (jsdom) |
| `tests/OptionGroup.server.test.ts` | la muestra de cada mosaico en la letra de su opción y sin estilo cuando no la trae, dibujada en el servidor |
| `tests/OptionGroupForm.server.test.ts` | el segmentado con `name` dibujado en el servidor, con un radio real por opción |
| `tests/OptionGroupForm.browser.test.ts` | las muestras y los mosaicos con `name` se eligen y se envían sin JavaScript, y con él se anuncian como radios; el segmentado en un formulario con y sin JavaScript, su marca, el teclado y el anillo de foco, también en WebKit y no con el dedo, y el renglón que no está disponible, a la mitad y con su razón |
| `tests/OptionGroup.browser.test.ts` | cada muestra en su propia letra y el nombre en la de Telar; sin `font`, la muestra como antes |
