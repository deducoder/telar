# Button

Botón del sistema en sus variantes, con un estado de ocupado mientras la acción espera al servidor.

Además acepta los atributos de `<button>`, menos `class`, `children`.

## Import

```js
import Button from "@deducoder/telar/components/Button.svelte";
```

## Use

```svelte
<Button busy={saving} busyLabel="Guardando" onclick={save}>Guardar</Button>
```

Textos del producto: el `children`, `busyLabel` y `disabledReason`.

Pinta el mismo marcado que el uso solo con clases: `t-btn` más `t-btn--primary`, `tonal`, `secondary`, `destructive` o `text`, según `variant`, y `block`, `small`.

### Waiting

Si la espera de `busy` pasa de 300 ms, y solo entonces, lleva `is-busy` con el `t-spin` antes de la etiqueta y `aria-busy`; la etiqueta pasa a `busyLabel` (sin ella se queda la normal, nunca el spinner solo). Una espera más corta nunca lo muestra.

Conserva relleno, color y alto del reposo: no se atenúa. Al volver `busy` a `false`, por éxito o por error, regresa de inmediato a su verbo.

El `t-spin` da una vuelta en `--motion-spin` (800 ms) y el esqueleto `t-skel` late en `--motion-pulse` (1600 ms); con menos movimiento los dos quedan quietos, porque nada se repite.

### Disabled reason

A todo el ancho (`block`), `disabledReason` dice por qué no se puede usar: va centrada debajo del botón, a 8 y de su ancho (`t-btn-reason`), y un lector de pantalla la lee junto con él.

Un botón que no va a todo el ancho no lleva razón, tampoco los de un par de decisiones: se ignora y en desarrollo la consola lo avisa.

### Links

Un enlace con forma de botón o de botón de ícono (`a.t-btn`, `a.t-iconbtn`) solo muestra su presionado y, al mantenerlo, no abre el menú del navegador: ver [Held links](https://github.com/deducoder/telar/blob/develop/styles/README.md#held-links).

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'primary' \| 'tonal' \| 'secondary' \| 'destructive' \| 'text'` | `'primary'` | su jerarquía: `primary` con relleno de acento, `tonal` con un fondo tenue, `secondary` con contorno, `text` sin relleno ni contorno, y `destructive` con relleno de peligro, para lo que elimina |
| `danger` | `boolean` | `false` | el texto en el color de peligro (`t-btn--danger`), como Eliminar al final de una hoja; solo con `variant="text"`: el relleno es `destructive` |
| `block` | `boolean` | `false` | a todo el ancho, hasta 432 y centrado; lo necesita `disabledReason` |
| `small` | `boolean` | `false` | mide 40 de alto en vez de 48, con la letra más chica |
| `busy` | `boolean` | `false` | con `busy` la acción espera al servidor: desde ese instante ignora los toques y lleva `aria-disabled`, sin usar `disabled` para que siga enfocable |
| `busyLabel` | `string` | | el verbo en gerundio ("Guardando") |
| `disabled` | `boolean` | `false` | el botón queda a la mitad y no responde; mientras espera al servidor va `busy`, que conserva el foco |
| `disabledReason` | `string` | | por qué no se puede usar, debajo del botón; solo con `block` y `disabled` |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; la etiqueta |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Button.svelte.test.ts` | las clases de cada variante, sus atributos, el estado de ocupado y el deshabilitado con su razón (jsdom) |
| `tests/Button.browser.test.ts` | deshabilitado con su razón, lo que oye un lector de pantalla: su nombre, que no se puede usar y por qué, después de lo que el producto diga de él; al tocarlo no hace nada |
