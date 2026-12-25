# Switch

Una línea con su nombre y un interruptor que aplica al tocarlo. Va dentro de un grupo (`t-group`), solo o con otros.

Además acepta los atributos de `<input>`, menos `type`, `role`, `class`.

## Import

```js
import Switch from "telar/components/Switch.svelte";
```

## Use

Textos del producto: `label` y, si hace falta, `detail` y `error`.

Enciende o apaga algo y aplica al tocarlo; si algo espera a que se envíe un formulario, es `Checkbox`. Es una línea (`t-line`) con su nombre a la izquierda y el interruptor a la derecha, y va dentro de un `t-group`, solo o con otros. Si no se pudo aplicar, `error` lo dice de inmediato en su misma línea, debajo de `detail` (`t-line-error`), y se va cuando el producto lo quita; nada va debajo del grupo. Acepta los atributos de `<input>`, como `name` y `onchange`: con `name`, su formulario lo envía mientras está encendido, también sin JavaScript.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | su nombre |
| `detail` | `string` | | una segunda línea: qué hace, o por qué no se puede tocar |
| `checked` | `boolean` | `false` | enlazable |
| `disabled` | `boolean` | `false` | con `disabled` se ve apagado y no responde |
| `error` | `string` | | sale de inmediato en su línea, debajo de `detail`; quitarlo lo retira. Mientras alguien presiona, espera a que suelte |

Su ayuda es `detail`: no hay un texto aparte debajo. Un lector de pantalla oye `label` como su nombre, y `detail` y `error` como su descripción.

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/leave`: espera a que se suelte lo que se presiona, para que el error no mueva un interruptor antes de su clic
- `shared/status`: el símbolo del error

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Switch.svelte.test.ts` | su nombre, su segunda línea, cuándo no se puede tocar y que cambia con un toque en toda su línea, y su error: dónde sale, cuándo se quita y cómo se lee (jsdom) |
| `tests/Switch.browser.test.ts` | lo que su formulario envía, también sin JavaScript, y cómo regresa al reiniciarlo, apagado o encendido como llegó, también si lo dibujó el servidor; varios en un grupo, su segunda línea y el apagado; su error, que abre y cierra su lugar, también con menos movimiento y sin JavaScript, y que no le quita el clic a un interruptor |
