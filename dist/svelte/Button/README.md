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

Si la espera de `busy` pasa de 300 ms, y solo entonces, lleva `is-busy` y `aria-busy`: su etiqueta sale y luego entra la espera, el `t-spin` con `busyLabel` (sin él, con la misma etiqueta: nunca el anillo solo). Una espera más corta nunca la muestra. Apagado gana: un botón con `disabled`, o en un grupo (`fieldset`) apagado, que además espera se ve y se oye solo apagado, y muestra la espera cuando deja de estarlo.

El `t-spin` es el anillo de los símbolos de estado: su camino completo tenue y un tramo que gira. Toma la caja del ícono del botón: 24, y 20 en uno chico.

El ancho no cambia, porque desde el reposo el botón mide lo que la más larga de sus dos palabras. Por eso `busyLabel` va siempre, no solo mientras espera.

### What it keeps while it waits

Conserva relleno, color y alto del reposo: no se atenúa. Conserva el foco, no repite la acción ni vuelve a enviar su formulario, y un lector de pantalla oye `busyLabel` y que está ocupado. Al volver `busy` a `false`, por éxito o por error, sale la espera y regresa su verbo.

### What turns

Lo que gira va solo dentro de un botón que trabaja. Para cargar más usa `Skeleton`; para abrir algo que aún no tiene forma, `Progress`; para revisar un dato, el `checking` de `Field`.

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
| `small` | `boolean` | `false` | mide 40 de alto en vez de 48, con la letra más chica; en una computadora con ratón, 32 en vez de 40 |
| `busy` | `boolean` | `false` | con `busy` la acción espera al servidor: desde ese instante ignora los toques, no envía su formulario y lleva `aria-disabled`, sin usar `disabled` para que siga enfocable |
| `busyLabel` | `string` | | el verbo en gerundio ("Guardando"); va siempre, para que el botón le guarde su lugar |
| `disabled` | `boolean` | `false` | el botón queda a la mitad y no responde; mientras espera al servidor va `busy`, que conserva el foco |
| `disabledReason` | `string` | | por qué no se puede usar, debajo del botón; solo con `block` y `disabled` |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; la etiqueta |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/wait`: cuándo se muestra la espera, después de 300 ms, y cuándo termina de salir

## Tests

| File | Description |
|---|---|
| `tests/Button.svelte.test.ts` | las clases de cada variante, sus atributos, el estado de ocupado, que no envía otra vez su formulario, y el deshabilitado con su razón (jsdom) |
| `tests/Button.browser.test.ts` | deshabilitado con su razón, lo que oye un lector de pantalla: su nombre, que no se puede usar y por qué, después de lo que el producto diga de él; al tocarlo no hace nada. Mientras espera, y también `BottomAction`: el mismo ancho y lo de al lado en su lugar en cada cuadro, dos botones que siguen lado a lado, la etiqueta que sale antes de que entre la espera, nada antes de 300 ms, el foco, que no repite la acción, lo que se oye y el anillo quieto con menos movimiento |
