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

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Switch.svelte.test.ts` | su nombre, su segunda línea, cuándo no se puede tocar y que cambia con un toque en toda su línea (jsdom) |
| `tests/Switch.browser.test.ts` | lo que su formulario envía, también sin JavaScript, y cómo regresa al reiniciarlo; varios en un grupo, su segunda línea y el apagado |
