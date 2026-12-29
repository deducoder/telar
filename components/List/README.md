# List

Filas de lo mismo, una bajo otra: abren algo, dicen un dato o se encienden.

## Import

```js
import List from "@deducoder/telar/components/List.svelte";
```

## Use

```svelte
<List title="Mi espacio">
	<ListItem label="Perfil" detail="Nombre y foto" href="/perfil" />
	<ListItem label="Idioma" value="Español" href="/idioma" />
</List>
```

El producto pone el nombre de la lista y sus filas. Telar pone la caja, las líneas entre filas y lo que oye un lector de pantalla. Cada fila es un `ListItem`, un `Switch` o un `Popover` con `triggerClass="t-dl-row"`.

La fila que se señala, se presiona o recibe el foco oculta sus dos líneas, la de arriba y la de abajo.

### Name

Con `title`, el nombre se ve arriba y empieza donde empieza la caja. Si la pantalla ya lo dice, `label` lo da solo a un lector de pantalla. Lleva uno de los dos: sin ninguno, avisa en desarrollo.

### Without its box

Dentro de una hoja o de una tarjeta, que ya son una caja, va con `plain`: las mismas filas, sin fondo y con sus textos en la línea del título. La forma de la fila que se toca sale 8 a cada lado: deja al menos ese margen alrededor.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | | el título de arriba; también la nombra |
| `label` | `string` | | cómo la llama un lector de pantalla cuando no lleva `title` |
| `plain` | `boolean` | `false` | sin fondo, para dentro de una hoja o de una tarjeta |

## Snippets

| Snippet | Description |
|---|---|
| `children` | sus filas, una tras otra |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/in-list`: le dice a lo que va adentro que es una de sus filas
- `shared/deprecated`: avisa una sola vez, en desarrollo, que falta su nombre

## Tests

| File | Description |
|---|---|
| `tests/List.svelte.test.ts` | que avisa en desarrollo si le falta su nombre, y nunca en producción (jsdom) |
| `tests/List.lines.browser.test.ts` | que la fila que se señala, se presiona o recibe el foco oculta sus dos líneas, también junto a una que solo informa o a un `Popover`; y un `Popover` como fila, cerrado, abierto y en colores forzados |
| `tests/List.switch.browser.test.ts` | un `Switch` como fila: que mida lo mismo que las demás, también con su error, que se toque completo y que lleve la línea de cualquier fila |
| `tests/List.server.test.ts` | que dibujada en el servidor ya trae su nombre y sus filas y despierta con las mismas; y que dentro de una hoja o de un diálogo es una lista aparte |
| `tests/List.browser.test.ts` | su título, dónde empieza y qué letra lleva; que sin fondo sus filas son las mismas; y cómo la oye un lector de pantalla |
