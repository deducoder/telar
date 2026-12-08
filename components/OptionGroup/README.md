# OptionGroup

Grupo para elegir una opción, como control segmentado, muestras de color, mosaicos o renglones con radio.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | |
| `value` | `string` | obligatorio | enlazable |
| `label` | `string` | obligatorio | |
| `kind` | `'segmented' \| 'swatches' \| 'tiles' \| 'rows'` | `'segmented'` | |
| `name` | `string` | | |

Cada opción de `options` lleva `value`, `label` y, si aplica, `disabled`; `color` en `swatches`; `sample` (la muestra sobre el nombre) y `font` (la familia CSS en que se escribe esa muestra, como `Georgia, serif`) en `tiles`; y `trailing` y `reason` (por qué una opción con `disabled` no se puede elegir) en `rows`.

## Events

| Evento | Firma |
|---|---|
| `onchange` | `(value: string) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/OptionGroup.svelte.test.ts` | las formas, el teclado, el envío sin script y la letra de cada muestra en `tiles` (jsdom) |
| `tests/OptionGroup.server.test.ts` | la muestra de cada mosaico en la letra de su opción y sin estilo cuando no la trae, dibujada en el servidor |
| `tests/OptionGroupForm.browser.test.ts` | el renglón que no está disponible, a la mitad y con su razón |
| `tests/OptionGroup.browser.test.ts` | cada muestra en su propia letra y el nombre en la de Telar; sin `font`, la muestra como antes |
