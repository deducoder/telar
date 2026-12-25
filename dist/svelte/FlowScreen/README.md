# FlowScreen

Pantalla de un flujo (acceso, pasos) en tres zonas fijas, para que el título y la acción principal no se muevan entre variantes.

## Import

```js
import FlowScreen from "@deducoder/telar/components/FlowScreen.svelte";
```

## Use

Todo es del producto: `title` y `subtitle` son sus textos, y lo demás entra como snippet.

El enlace que va debajo del último campo (`t-link`, como «¿Olvidaste tu contraseña?») ocupa solo su texto y queda a 8 del campo. Los campos pueden ir dentro de un `<form>`, lo normal en una pantalla que envía datos: el formulario es la misma columna del contenido, con 20 entre bloques, y el enlace conserva su lugar.

Sin `textAction` su lugar de 48 se reserva, para que la principal no suba. Con `title`, la cabecera (`t-flow-head`) va primero en el contenido: el título arranca en la línea, en la letra de títulos (28/36), y `subtitle`, la frase, va 8 debajo, en gris (16/24); los campos siguen 20 debajo, sin hueco cuando no hay frase. Telar solo da su lugar y su letra: el texto lo pone el producto. Sin `title` no dibuja cabecera. Con `notice`, el aviso del producto (normalmente un `t-notice`) va dentro de la cabecera, en `t-flow-notice`, 8 debajo del título, o 8 debajo de la frase si la hay, y los campos siguen 20 debajo del aviso; el aviso conserva su propia letra. Sin `title` no se dibuja el aviso. Un producto que usa solo las clases escribe la misma cabecera con un `div.t-flow-head` con su `h1`, su `p` y su `div.t-flow-notice` con el aviso, y obtiene el mismo aspecto. Un estado usa `t-statehead` como primer elemento del contenido: su título queda en la línea y el icono 64 arriba.

Una pantalla de estado lleva en `t-statehead` el círculo con el símbolo y el tono del badge de su estado: `t-statehead--muted` en espera (el anillo sobre el velo del texto), `t-statehead--info` en curso, `t-statehead--warning` si requiere atención, `t-statehead--success` hecho y `t-statehead--danger` si falló. Así la persona sabe de un vistazo cómo salió. Entre estados solo cambian el círculo y sus textos: es una `FlowScreen`, nunca centrada, así que el título arranca en la misma línea y la acción principal sigue al pie.

Con el teclado abierto, el contenido sube a la línea 112, y la zona de abajo se queda en su lugar, con el pie y el lugar reservado, aunque el teclado la tape: nunca sube sobre el contenido. El teclado se detecta con `visualViewport`. La acción va al pie, 28 sobre el área segura de abajo, cuando el contenido cabe; si no cabe, va 20 debajo de él y se llega a ella desplazando: nunca lo tapa.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `line` | `'high' \| 'mid' \| 'short'` | `'high'` | la línea donde empieza el título, desde arriba de la pantalla: `high` 112 (por omisión), `mid` 176 o `short` 240. Es de la pantalla, no de la variante: cada pantalla toma la más baja en la que su variante más alta termina al menos 80 arriba de la acción principal |
| `title` | `string` | | texto del producto |
| `subtitle` | `string` | | texto del producto; solo con `title` |

## Snippets

| Snippet | |
|---|---|
| `back` | opcional; arriba a la izquierda |
| `help` | opcional; arriba a la derecha |
| `notice` | opcional; el aviso del producto bajo el título, solo con `title` |
| `children` | obligatorio; el contenido, anclado arriba y a la izquierda: los campos |
| `action` | obligatorio; la única acción principal, primaria y a todo el ancho; con dos respuestas, el par de decisiones `t-decide` con las dos, que va arriba de la zona sin aire extra y cuya primaria toma la elevación como la acción sola |
| `textAction` | opcional; un botón de texto bajo la principal, como salir |
| `foot` | opcional; el pie mínimo |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/FlowScreen.svelte.test.ts` | las zonas, la línea del título, la cabecera con título, frase y aviso, y el estado con teclado (jsdom) |
| `tests/FlowScreen.server.test.ts` | la cabecera con título y frase, solo con título, con aviso y sin título, dibujada en el servidor |
| `tests/FlowScreen.browser.test.ts` | las posiciones en pantalla, el enlace bajo el último campo a 8 y del ancho de su texto, con los campos sueltos o dentro de un `<form>`, la cabecera en la línea con su letra y sus medidas (también escrita con `t-flow-head` y `t-flow-notice`), el aviso 8 bajo el título o la frase con su propia letra, la acción al pie de una pantalla donde el contenido cabe y debajo de uno que no cabe, sin taparlo, y en su lugar cuando el teclado sube el contenido |
