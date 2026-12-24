# Switch

Una línea con su nombre y un interruptor que aplica al tocarlo. Va dentro de un grupo (`t-group`), solo o con otros.

Además acepta los atributos de `<input>`, menos `type`, `role`, `class`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `detail` | `string` | | una segunda línea: qué hace, o por qué no se puede tocar |
| `checked` | `boolean` | `false` | enlazable |
| `disabled` | `boolean` | `false` | |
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
