# FlowScreen

Pantalla de un flujo (acceso, pasos) en tres zonas fijas, para que el título y la acción principal no se muevan entre variantes.

## Import

```js
import FlowScreen from "@deducoder/telar/components/FlowScreen.svelte";
```

## Use

```svelte
<FlowScreen title="Entra a tu cuenta" subtitle="Entra para seguir donde te quedaste.">
	<form id="acceso" onsubmit={enter}>
		<Field label="Correo" type="email" name="correo" bind:value={email} />
	</form>
	{#snippet action()}<Button block type="submit" form="acceso">Entrar</Button>{/snippet}
</FlowScreen>
```

Todo es del producto: `title` y `subtitle` son sus textos, y lo demás entra como snippet. Telar da a cada cosa su lugar y su letra.

### Head

Con `title`, la cabecera (`t-flow-head`) va primero en el contenido: el título arranca en la línea, en la letra de títulos (28/36), y `subtitle`, la frase, va 8 debajo, en gris (16/24). Los campos siguen 20 debajo, sin hueco cuando no hay frase. Sin `title` no dibuja cabecera.

Con `notice`, el aviso del producto (normalmente un `t-notice`) va dentro de la cabecera, en `t-flow-notice`, 8 debajo del título, o 8 debajo de la frase si la hay, y los campos siguen 20 debajo del aviso. El aviso conserva su propia letra. Sin `title` no se dibuja el aviso.

### With classes only

Un producto que usa solo las clases escribe la misma cabecera con un `div.t-flow-head` con su `h1`, su `p` y su `div.t-flow-notice` con el aviso, y obtiene el mismo aspecto.

### Fields and link

Los campos pueden ir dentro de un `<form>`, lo normal en una pantalla que envía datos: el formulario es la misma columna del contenido, con 20 entre bloques.

El enlace que va debajo del último campo (`Link`, o la clase `t-link`, como «¿Olvidaste tu contraseña?») ocupa solo su texto y queda a 8 del campo, también dentro del formulario.

### Action

La acción va al pie, 28 sobre el área segura de abajo, cuando el contenido cabe; si no cabe, va 20 debajo de él y se llega a ella desplazando: nunca lo tapa. Sin `textAction` su lugar de 48 se reserva, para que la principal no suba.

### State screen

Una pantalla de estado usa `t-statehead` como primer elemento del contenido, sin `title`: su título queda en la línea y el icono 64 arriba. Es una `FlowScreen`, nunca centrada, así que el título arranca en la misma línea y la acción principal sigue al pie. Entre estados solo cambian el círculo y sus textos.

`t-statehead` lleva el círculo con el símbolo y el tono del badge de su estado, para que la persona sepa de un vistazo cómo salió:

- `t-statehead--muted`: en espera (el anillo sobre el velo del texto).
- `t-statehead--info`: en curso.
- `t-statehead--warning`: requiere atención.
- `t-statehead--success`: hecho.
- `t-statehead--danger`: falló.

### Phone keyboard

Con el teclado abierto, el contenido sube a la línea 112, y la zona de abajo se queda en su lugar, con el pie y el lugar reservado, aunque el teclado la tape: nunca sube sobre el contenido. El teclado se detecta con `visualViewport`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `line` | `'high' \| 'mid' \| 'short'` | `'high'` | la línea donde empieza el título, desde arriba de la pantalla: `high` 112, `mid` 176 o `short` 240. Es de la pantalla, no de la variante: cada pantalla toma la más baja en la que su variante más alta termina al menos 80 arriba de la acción principal |
| `title` | `string` | | el título de la pantalla, el `h1` de la cabecera; sin él no hay cabecera |
| `subtitle` | `string` | | la frase bajo el título; solo con `title` |

## Snippets

| Snippet | Description |
|---|---|
| `back` | opcional; el botón de regresar, arriba a la izquierda |
| `help` | opcional; el botón o enlace de ayuda, arriba a la derecha |
| `notice` | opcional; el aviso del producto bajo el título, solo con `title` |
| `children` | obligatorio; el contenido, anclado arriba y a la izquierda: los campos |
| `action` | obligatorio; la única acción principal, primaria y a todo el ancho; con dos respuestas, el par de decisiones `t-decide` con las dos, que va arriba de la zona sin aire extra y cuya primaria toma la elevación como la acción sola |
| `textAction` | opcional; un botón de texto bajo la principal, como salir |
| `foot` | opcional; el pie mínimo, debajo de las acciones |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/FlowScreen.svelte.test.ts` | las zonas, la línea del título, la cabecera con título, frase y aviso, y el estado con teclado (jsdom) |
| `tests/FlowScreen.server.test.ts` | la cabecera con título y frase, solo con título, con aviso y sin título, dibujada en el servidor |
| `tests/FlowScreen.browser.test.ts` | las posiciones en pantalla, el enlace bajo el último campo a 8 y del ancho de su texto, con los campos sueltos o dentro de un `<form>`, la cabecera en la línea con su letra y sus medidas (también escrita con `t-flow-head` y `t-flow-notice`), el aviso 8 bajo el título o la frase con su propia letra, la acción al pie de una pantalla donde el contenido cabe y debajo de uno que no cabe, sin taparlo, y en su lugar cuando el teclado sube el contenido |
