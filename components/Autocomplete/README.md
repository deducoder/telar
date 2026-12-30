# Autocomplete

El campo para elegir una opción entre decenas o cientos: sugiere las que tienen lo que se escribe, sin recorrer toda la lista.

## Import

```js
import Autocomplete from "@deducoder/telar/components/Autocomplete.svelte";
```

## Use

```svelte
<Autocomplete
	label="Ciudad"
	options={[
		{ value: 'comitan', label: 'Comitán' },
		{ value: 'oaxaca', label: 'Oaxaca' },
		{ value: 'puebla', label: 'Puebla' }
	]}
	emptyLabel={(text) => `No hay ciudades con «${text}».`}
	countLabel={(count) => (count === 1 ? '1 ciudad' : `${count} ciudades`)}
	clearLabel="Borrar"
	bind:value
/>
```

Textos del producto: `label`, `emptyLabel`, `countLabel`, `clearLabel` y, si los lleva, `help`, `optional`, `error`, `checking` y `success`, que se ven y funcionan como en `Field`.

Busca sin fijarse en acentos ni mayúsculas, y marca en cada opción la parte escrita. Mientras se escribe, `value` no cambia.

### List

La lista aparece encima del contenido, a 8 del campo y con su mismo ancho, sin empujar lo demás; si abajo no cabe, va arriba. Muestra cinco opciones enteras y las demás se alcanzan deslizando. Un nombre que no cabe termina en «…».

Al volver a un campo que ya tiene algo elegido salen todas, y lo escrito toma el lugar de lo anterior.

En un teléfono, la lista queda entera entre el campo y el teclado, con menos opciones a la vista si no caben cinco.

### Scrolling

La lista se cierra cuando una persona desplaza la página, o la caja donde está el campo, con el dedo, la rueda o el teclado. No elige nada: lo escrito y el foco se quedan en el campo, y la siguiente letra la vuelve a abrir. Desplazar la lista no la cierra, tampoco al llegar a su fin, ni el teclado de un teléfono que sale o se va.

### Keyboard

Las flechas pasan de una opción a otra y Enter elige la que está marcada; la primera ya lo está al escribir. Escape cierra la lista sin salir del campo.

### Text that is not an option

Lo escrito que no es una opción no se queda: al salir, el campo vuelve a lo elegido. Si es el nombre completo de una sola, la elige. Si se borra todo, `value` queda en `null`.

### From a server

Con `onsearch`, las opciones llegan de un servidor y la pieza no las filtra. El producto decide cuánto esperar entre una búsqueda y otra, y descarta la respuesta que llega tarde para un texto anterior: la lista muestra lo último que recibe.

### In a form

Con `name` lo envía su formulario: viaja el `value` de la opción, nunca lo escrito. Si el producto envía el formulario con `requestSubmit()` mientras alguien escribe en un campo con `required`, el navegador revisa lo que se ve escrito.

### Without JavaScript

Es la lista del navegador, con las mismas opciones, en un campo con la flecha de Telar.

### Attributes

Además acepta los atributos de `<input>`, menos `value`, `type`, `class` y `list`. Si le pasas un evento que la pieza también usa, corren los dos: primero el suyo y luego el tuyo.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | `{ value: string; label: string }[]` | obligatorio | lo que se puede elegir, cada opción con su `value` y su `label`, en el orden del producto; con `onsearch`, lo que encontró |
| `value` | `string \| null` | | el `value` de la opción elegida; enlazable, y sin ninguna es `null` |
| `label` | `string` | obligatorio | el nombre del campo y de su lista |
| `emptyLabel` | `(text: string) => string` | obligatorio | lo que dice la lista cuando ninguna opción tiene lo escrito, que recibe |
| `countLabel` | `(count: number) => string` | obligatorio | cuántas opciones hay, para un lector de pantalla: `4 ciudades` |
| `clearLabel` | `string` | obligatorio | el nombre del botón que deja el campo vacío |
| `searching` | `string` | | lo que dice la lista mientras el producto busca y todavía no hay nada que mostrar |
| `valueLabel` | `string` | | el nombre de lo elegido, cuando no está en `options` |
| `small` | `boolean` | `false` | mide 32 en una computadora con ratón, para una barra de herramientas o los filtros de una tabla; en una pantalla que se toca mide lo de siempre |
| `help` | `string` | | la ayuda, debajo del campo; lo que el campo responde toma su lugar |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `checking` | `string` | | lo que dice mientras el producto revisa lo elegido; el producto lo quita al terminar |
| `success` | `string` | | lo que el producto comprobó; se quita al volver a escribir |
| `submitted` | `boolean` | `false` | con él sale el error; el producto lo activa al enviar |

## Events

| Event | Signature | Description |
|---|---|---|
| `onsearch` | `(text: string) => void` | recibe lo escrito en cada cambio, y vacío cuando se quiere ver todo; con él, la lista muestra `options` tal como llegan |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/anchored`: la lista sobre el contenido, junto a su campo: dónde va, cuándo se ve y qué la cierra
- `shared/answers`: dice lo que está mal al salir del campo o al enviar su formulario, como `Field`
- `shared/form`: toma o deja lo escrito antes de enviar su formulario, y vuelve al inicio cuando se reinicia
- `shared/motion`: lee la duración y la curva con que cambia el alto de la lista
- `shared/search`: compara un texto sin acentos ni mayúsculas y dice qué parte de un nombre se marca
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| File | Description |
|---|---|
| `tests/Autocomplete.server.test.ts` | que sin JavaScript funcione con el `select` del navegador |
| `tests/Autocomplete.svelte.test.ts` | qué opciones salen con lo escrito, cómo se elige y qué queda en el campo y en su formulario (jsdom) |
| `tests/Autocomplete.browser.test.ts` | dónde aparece la lista, también sobre una hoja, un panel lateral y un diálogo, y cómo se abre y se cierra |
| `tests/Autocomplete.motion.browser.test.ts` | cómo llega y se va la lista, y cómo cambia de alto |
| `tests/Autocomplete.keyboard.browser.test.ts` | que la lista quede entera sobre el teclado de un teléfono |
| `tests/Autocomplete.scroll.browser.test.ts` | que la lista se cierre cuando una persona desplaza la página o lo que contiene el campo, sin cambiar de lado y con lo escrito como estaba, y siga abierta al desplazarla y con el teclado de un teléfono que sale o se va |
