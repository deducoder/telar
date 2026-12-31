# Switch

Una línea con su nombre y un interruptor que aplica al tocarlo. Va dentro de una lista (`List`) o de un grupo (`t-group`), solo o con otros.

## Import

```js
import Switch from "@deducoder/telar/components/Switch.svelte";
```

## Use

```svelte
<div class="t-group">
	<Switch label="Avisos por correo" detail="Uno al día, por la mañana." bind:checked />
</div>
```

En un `List` mide lo mismo que las demás filas: 48, o 68 con `detail`.

Textos del producto: `label` y, si hace falta, `detail` y `error`.

Enciende o apaga algo y aplica al tocarlo; si algo espera a que se envíe un formulario, es `Checkbox`. Es una línea (`t-line`) con su nombre a la izquierda y el interruptor a la derecha.

Si no se pudo aplicar, lo dice `error` (`t-line-error`); nada va debajo del grupo. Su ayuda es `detail`: no hay un texto aparte debajo. Un lector de pantalla oye `label` como su nombre, y `detail` y `error` como su descripción.

Además acepta los atributos de `<input>`, menos `type`, `role`, `class`, como `name` y `onchange`: con `name`, su formulario lo envía mientras está encendido, también sin JavaScript.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | su nombre |
| `detail` | `string` | | una segunda línea: qué hace, o por qué no se puede tocar |
| `checked` | `boolean` | `false` | enlazable; si está encendido |
| `disabled` | `boolean` | `false` | se ve apagado y no responde |
| `error` | `string` | | sale de inmediato en su línea, debajo de `detail`; quitarlo lo retira. Mientras alguien presiona, espera a que suelte |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/in-list`: si es una fila de `List`, para ir en su propio elemento de la lista
- `shared/line-error`: abre y cierra el renglón del error, y espera a que se suelte lo que se presiona, para que no mueva un interruptor antes de su clic
- `shared/status`: el símbolo del error

## Tests

| File | Description |
|---|---|
| `tests/Switch.svelte.test.ts` | su nombre, su segunda línea, cuándo no se puede tocar y que cambia con un toque en toda su línea, lo que su formulario envía y a qué regresa al reiniciarlo, y su error: dónde sale, cuándo se quita y cómo se lee (jsdom) |
| `tests/Switch.browser.test.ts` | lo que su formulario envía sin JavaScript y cómo regresa a encendido al reiniciarlo cuando así llegó, también si lo dibujó el servidor; varios en un grupo, su segunda línea y el apagado; su error, que abre y cierra su lugar, también con menos movimiento y sin JavaScript, y que no le quita el clic a un interruptor |
