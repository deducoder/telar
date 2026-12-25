# BottomAction

La única primaria de una pantalla, fija al pie: una primaria de bloque centrada hasta 432, con su sombra, a 24 del fondo o del área segura, en la línea de la barra de pestañas.

## Import

```js
import BottomAction from "@deducoder/telar/components/BottomAction.svelte";
```

## Use

Textos del producto: `label` y `busyLabel`.

La única primaria de una pantalla pública, fija al pie (`t-actionbar`): una primaria de bloque centrada hasta 432, con su sombra, a 24 del fondo, o del área segura si es mayor, en la misma línea que la barra de pestañas (en Safari del iPhone, unos 24 arriba de su barra). La pantalla (`t-screen`) deja el último elemento 24 arriba del botón, sin que el producto escriba ese espacio. Nunca va a 16 del fondo ni sobre una franja que llega al borde: tiñe la barra de Safari y tapa contenido. Lo que pasa por debajo se desvanece, como bajo la barra de pestañas.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | como "Ver selección" |
| `href` | `string` | | lleva a su destino con un enlace, también sin JavaScript |
| `icon` | `string` | | pone un ícono antes de la etiqueta |
| `quiet` | `boolean` | `false` | se ve a la mitad y sin sombra, pero responde: un lugar cerrado que aún deja ver lo elegido |
| `disabled` | `boolean` | `false` | la deja a la mitad, sin sombra y sin responder, también con `href` |
| `busy` | `boolean` | `false` | no acepta otro toque y, si la espera pasa de 300 ms, muestra el indicador (sin girar con movimiento reducido) y `busyLabel` |
| `busyLabel` | `string` | | como "Enviando" |

## Events

| Evento | Firma |
|---|---|
| `onclick` | `(event: MouseEvent) => void`: actúa ahí mismo |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/BottomAction.svelte.test.ts` | la primaria de bloque y su acción, el enlace con `href`, quieto que responde, la espera de 300 ms que no acepta otro toque, deshabilitado aun con `href` y su ícono (jsdom) |
| `tests/BottomAction.server.test.ts` | el enlace que dibuja el servidor, que lleva a su destino sin JavaScript |
| `tests/BottomAction.browser.test.ts` | el mismo tamaño, el mismo apoyo y el mismo aire al final de la lista que las clases solas, y la espera sin girar con movimiento reducido |
