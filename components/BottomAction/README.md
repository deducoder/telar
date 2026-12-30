# BottomAction

La única primaria de una pantalla, fija al pie: una primaria de bloque centrada hasta 432, con su sombra, a 24 del fondo, o del área segura si es mayor, en la línea de la barra de pestañas.

## Import

```js
import BottomAction from "@deducoder/telar/components/BottomAction.svelte";
```

## Use

```svelte
<BottomAction label="Ver selección" href="/seleccion" />
```

La única primaria de una pantalla pública, fija al pie (`t-actionbar`), en la misma línea que la barra de pestañas; en Safari del iPhone, unos 24 arriba de su barra.

La pantalla (`t-screen`) deja el último elemento 24 arriba del botón, sin que el producto escriba ese espacio. Lo que pasa por debajo se desvanece, como bajo la barra de pestañas.

Nunca va a 16 del fondo ni sobre una franja que llega al borde: tiñe la barra de Safari y tapa contenido.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | lo que hace la acción, como "Ver selección" |
| `href` | `string` | | lleva a su destino con un enlace, también sin JavaScript |
| `icon` | `string` | | la ruta de un ícono, que va antes de la etiqueta |
| `quiet` | `boolean` | `false` | se ve a la mitad y sin sombra, pero responde: un lugar cerrado que aún deja ver lo elegido |
| `disabled` | `boolean` | `false` | la deja a la mitad, sin sombra y sin responder, también con `href` |
| `busy` | `boolean` | `false` | no acepta otro toque y, si la espera pasa de 300 ms, muestra el anillo (sin girar con movimiento reducido) y `busyLabel`, sin cambiar de ancho, como `Button`. Apagado gana: con `disabled`, o en un grupo (`fieldset`) apagado, se ve y se oye solo apagada, y muestra la espera cuando deja de estarlo |
| `busyLabel` | `string` | | lo que dice el botón durante la espera, como "Enviando"; sin él sigue la etiqueta. Va siempre, no solo mientras espera |

## Events

| Event | Signature | Description |
|---|---|---|
| `onclick` | `(event: MouseEvent) => void` | al tocarla, también con `href`, antes de que el enlace lleve a su destino; no se llama con `busy` ni con `disabled`; recibe el evento del toque |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/wait`: cuándo se muestra la espera, después de 300 ms, y cuándo termina de salir
- `Button`: la etiqueta y la espera en el mismo lugar

## Tests

| File | Description |
|---|---|
| `tests/BottomAction.svelte.test.ts` | la primaria de bloque y su acción, el enlace con `href`, quieto que responde, la espera de 300 ms que no acepta otro toque, deshabilitado aun con `href`, también mientras espera, y su ícono (jsdom) |
| `tests/BottomAction.server.test.ts` | el enlace que dibuja el servidor, que lleva a su destino sin JavaScript |
| `tests/BottomAction.browser.test.ts` | el mismo tamaño, el mismo apoyo y el mismo aire al final de la lista que las clases solas, y la espera sin girar con movimiento reducido |
