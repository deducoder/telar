# Table

Datos en filas y columnas, para comparar varios datos de cada cosa.

## Import

```js
import Table from "@deducoder/telar/components/Table.svelte";
```

## Use

```svelte
<Table
	title="Productos"
	count="2 en total"
	columns={[
		{ key: "name", label: "Producto" },
		{ key: "kind", label: "Categoría" },
		{ key: "price", label: "Precio", type: "number", format: (value) => `$${value}` }
	]}
	rows={[
		{ id: "taza", name: "Taza de barro", kind: "Cocina", price: 180 },
		{ id: "libreta", name: "Libreta cosida", kind: "Papelería", price: 120 }
	]}
/>
```

El producto da sus datos como los tiene, cada uno con su `id`, y dice en `columns` cuáles se ven y en qué orden. La primera columna es el nombre de cada fila.

### Two kinds

`kind` se elige por lo que son los datos, no por cómo se ven:

- `rows`: lo que existe por sí solo y buscarías por su nombre, como productos o personas. Cada fila va en su superficie y arriba dice cuántas hay (`count`).
- `group`: registros de una misma cosa, como las ventas de un día. Comparten una superficie, en filas de 48 con una línea delgada en medio, y su suma es la última fila (`total`).

Solo hay una altura para cada una: no hay versión apretada ni filas de dos colores.

### Columns

Un número va a la derecha con `type: "number"`. Un estado va con `type: "status"` y su valor es `{ status, label }`, con los estados de `Badge`. `format` escribe el valor, como «$1,450».

### Rows that open their detail

Con `href`, la fila entera se toca y lleva su flecha al final; el enlace se llama como la primera columna. Una fila para la que `href` no da nada no abre nada, no lleva flecha y no responde.

```svelte
<Table title="Productos" {columns} {rows} href={(row) => `/productos/${row.id}`} current={openId} />
```

`onopen` abre la fila sin salir de la pantalla, como en un `SidePanel`, y `current` marca cuál está abierta. Con las dos, el enlace sigue sirviendo para abrirla en otra pestaña.

El estado de una fila que se abre es solo su símbolo, como en una lista, y su nombre se oye. En una tabla que solo se lee lleva su nombre a la vista.

### Sorting

Cada encabezado ordena la tabla por su columna, y otro toque la invierte. Los números y las fechas van por lo que valen, no por cómo los escribe `format`; un estado, por su nombre. Lo que no tiene valor queda al final en los dos sentidos.

Sin `sort`, las filas salen en el orden del producto hasta que alguien toca un encabezado. Con `bind:sort` el producto dice cómo empieza y se entera del cambio:

```svelte
<script>
	let sort = $state({ by: "price", down: true });
</script>

<Table title="Productos" {columns} {rows} bind:sort />
```

### Filtering

`filters` dice por qué se filtra y `chosen`, lo elegido en cada filtro. Son los mismos de [`Toolbar`](../Toolbar/README.md#filters): en una computadora dáselos a las dos, y la tabla deja solo las filas que cumplen.

```svelte
<script>
	let chosen = $state({});
	const filters = [
		{ key: "kind", label: "Categoría", all: "Todas las categorías", options: kinds },
		{ key: "stock", label: "Existencias", all: "Con o sin existencias", options: stocks, of: (row) => (row.left ? "some" : "none") }
	];
</script>

<Toolbar searchLabel="Buscar producto" {filters} bind:chosen />
<Table title="Productos" count="5 en total" {columns} {rows} {filters} bind:chosen />
```

El `value` de cada opción se compara con el dato de la fila que se llama como la `key` del filtro; el de un estado es su `label`. Si no está tal cual en la fila, `of` lo da.

En un teléfono no hace falta la `Toolbar`: un símbolo junto al título abre un menú con las opciones de todos los filtros, cada uno con su `all` primero, y va en el color de acento mientras hay alguno puesto. Lo decide el ancho de la tabla: desde 600 el símbolo no está, así que ahí muestra los filtros de la `Toolbar`.

### What the filters leave

Con un filtro puesto, la cuenta dice cuántas quedan del total, «2 de 5», también en un grupo. Ahí da la suma como función, para que sea la de las filas que se ven:

```svelte
<Table
	kind="group"
	title="Ventas de hoy"
	{columns}
	{rows}
	{filters}
	bind:chosen
	total={{ label: "Cobrado", value: (left) => `$${left.reduce((sum, row) => sum + row.price, 0)}` }}
/>
```

Si no queda ninguna, la tabla dice «Nada con estos filtros» y ofrece quitarlos todos. `empty` es para cuando no hay filas que filtrar: ahí, y mientras llegan, se lee tu `count`.

Las filas elegidas que un filtro deja fuera siguen elegidas y se cuentan, como con una búsqueda.

### Acting on a row

`rowActions` recibe la fila y dice qué se puede hacer con ella sin abrirla. Cada acción es su ícono al final de la fila, con su nombre al señalarlo; un lector de pantalla oye también el nombre de la fila.

```svelte
<Table
	title="Productos"
	{columns}
	{rows}
	rowActions={(row) => [
		{ label: "Editar", icon: EDIT, onclick: () => edit(row) },
		{ label: "Pausar", icon: PAUSE, disabled: row.paused, onclick: () => pause(row) },
		{ label: "Quitar", icon: DELETE, danger: true, onclick: () => remove(row) }
	]}
/>
```

### When row actions are seen

- Cada ícono se toca en 44 y tiene su propio lugar, sin tocar el dato ni el borde de la fila.
- La que no aplica a una fila va con `disabled`, no se quita: así cada acción queda siempre en el mismo lugar.
- Con `quiet` se ven solo en la fila que se señala, o en la que está el teclado. En una pantalla táctil se ven siempre, porque ahí no hay con qué señalar.
- En un teléfono se juntan en un ⋮ que las abre con su nombre, y no se ven mientras se eligen filas.
- Quedan en el lugar de la flecha en una fila que se abre, que se sigue abriendo al tocarla.
- Si una quita su fila, el foco pasa a la misma acción de la fila que toma su lugar; si se apaga, a otra de la misma fila.

### Menus or sheets on a phone

En un teléfono, ordenar, filtrar y lo que se hace con una fila se abren en un menú junto a su botón. Con `menus="sheet"`, toda la tabla los abre en una hoja desde abajo; úsala si en tu producto lo demás también se abre así, y no mezcles las dos. En una computadora siempre es un menú, también en una tabla angosta.

En el menú, cada filtro se aplica al tocarlo. En la hoja se marcan varios y se aplican juntos: su botón dice antes cuántas filas quedan, «Ver 4 filas», y si no queda ninguna lo dice y no se puede tocar. Un filtro de hasta cinco opciones las muestra todas; con más, se elige de un `Select`.

### Choosing rows

Con `bind:selected` cada fila lleva su casilla y el producto recibe los `id` elegidos. Al elegir, la línea del título cambia por la cuenta, con una X para no dejar ninguna, y la casilla del encabezado elige o quita todas las que están a la vista. Si una búsqueda deja fuera filas elegidas, siguen elegidas y se cuentan, porque lo que hagas con `selected` también las toma. Cuando una fila deja de existir, quita su `id` de `selected`.

```svelte
<script>
	let selected = $state([]);
</script>

<Table title="Productos" {columns} {rows} bind:selected />
```

En un teléfono las casillas no están a la vista: las trae un símbolo junto al título. Mientras se elige, tocar una fila la elige en lugar de abrirla, y «Listo» termina. Si el producto deja `selected` vacío, el título regresa.

### Acting on what is chosen

`actions` es lo que se puede hacer con lo elegido, igual que en `ActionBar`: `label`, `icon`, `onclick` y `disabled` para lo que no aplica a lo elegido. Cuando hay lugar van en la línea del título; en un teléfono, en un `ActionBar` abajo. Nunca en los dos.

```svelte
<Table
	title="Productos"
	{columns}
	{rows}
	bind:selected
	actions={[
		{ label: "Exportar", icon: download, onclick: () => save(selected) },
		{ label: "Archivar", icon: archive, onclick: () => remove(selected) }
	]}
/>
```

Hasta tres quedan a la vista. Con cuatro o más, las dos primeras, y «Más» abre las otras.

### While its data arrives

Con `loading` y sin filas, la tabla muestra su encabezado y cuatro filas de `Skeleton` con el lugar de lo que va a llegar: al llegar, nada se mueve. No se puede elegir todavía ni se ve la suma. Si ya tiene filas y las vuelves a pedir, se quedan.

La tabla lleva `aria-busy`. Que está cargando lo dice tu producto, en una región que se anuncia, como en [`Skeleton`](../Skeleton/README.md#screen-readers).

### With no rows

Sin filas y sin `loading`, los encabezados son solo nombres: no se ordena ni se elige. En `empty` di por qué está vacía y qué hacer, con la clase `t-empty`:

```svelte
<Table title="Productos" {columns} rows={[]}>
	{#snippet empty()}
		<div class="t-empty">
			<h4>Aún no hay productos</h4>
			<p>Agrega el primero para empezar a vender.</p>
		</div>
	{/snippet}
</Table>
```

Va en la superficie que tendrían las filas y recibe el foco si se quita lo último que estaba elegido.

### On a phone

Con menos de 600 de ancho cada fila se acomoda en renglones y nada se desliza de lado: el nombre arriba, los demás datos debajo y la última columna de números a la vista. Lo decide el ancho de la tabla, no el de la ventana: en una columna angosta de una computadora se ve igual. Un lector de pantalla sigue oyendo cada dato con su encabezado.

Ahí no hay encabezados que tocar: un símbolo junto al título abre un menú con las columnas y marca por cuál está ordenada. Elegir la misma la invierte.

### While the list scrolls

En un teléfono el título se va con la lista. Conforme se va, su lugar arriba lo toman dos pastillas: «↑ Productos», que regresa al inicio de la tabla, y los símbolos para ordenar y elegir. Siguen al dedo en los dos sentidos, y se van con la última fila. También dentro de una caja que se desplaza.

Si la pantalla lleva un `AppBar` con `sticky`, el título lo empuja hacia arriba al llegar y toma su lugar completo mientras la tabla está arriba o se eligen filas. Regresa después. Si la tabla es solo una columna de una pantalla más ancha, `AppBar` se queda y el título se va con su lista.

### In a place of its own height

En una computadora, si la tabla es toda la pantalla, `fill` hace que ocupe el alto de su lugar y que solo se desplace la lista: el título, las acciones y los encabezados no se mueven. Si las filas caben, mide lo que ellas.

```svelte
<div style="height: 480px">
	<Table title="Productos" {columns} {rows} fill />
</div>
```

El lugar necesita un alto: una caja que lo tenga o una columna flexible que lo reparta. Con más contenido debajo de la tabla no uses `fill`, porque habría dos cosas que se desplazan. En un teléfono la tabla sigue yendo con la página, igual que en una ventana muy baja.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` | `{ key: string; label: string; type?: 'text' \| 'number' \| 'status'; format?: (value, row) => string }[]` | obligatorio | las columnas en su orden: `key`, el dato de cada fila; `label`, su encabezado; `type`, qué es, y `format`, cómo se escribe. La primera es el nombre |
| `rows` | `{ id: string, … }[]` | obligatorio | los datos del producto, cada uno con su `id` |
| `kind` | `'rows' \| 'group'` | `'rows'` | filas sueltas, o un grupo en una sola superficie |
| `title` | `string` | | el título de arriba, que también nombra la tabla |
| `label` | `string` | | cómo la llama un lector de pantalla si no lleva `title`; en desarrollo, la consola avisa si faltan los dos |
| `count` | `string` | | cuántas hay, como «5 en total»; solo en `rows` |
| `total` | `{ label: string; value: string \| ((rows) => string) }` | | el nombre de la suma y su valor, bajo la última columna de números; con filtros, `value` es una función que recibe las filas que quedan; solo en `group` |
| `filters` | `{ key: string; label: string; all: string; options; of?: (row) => string }[]` | `[]` | por qué se filtra, como en `Toolbar`; `of` da el `value` de una fila cuando no está en su `key` |
| `chosen` | `Record<string, string \| null>` | `{}` | lo elegido en cada filtro, por su `key`; `null`, o sin ella, no filtra; enlazable |
| `href` | `(row) => string \| undefined` | | a dónde lleva cada fila |
| `current` | `string` | | el `id` de la fila que está abierta |
| `sort` | `{ by: string; down?: boolean }` | | por la `key` de cuál columna se ordena y, con `down`, de la última a la primera; enlazable |
| `selected` | `string[]` | | los `id` de las filas elegidas; con él, cada fila lleva su casilla; enlazable |
| `actions` | `{ label: string; icon: string; onclick?: () => void; disabled?: boolean }[]` | `[]` | lo que se puede hacer con lo elegido, en el orden en que se ve |
| `loading` | `boolean` | `false` | sus datos vienen en camino: sin filas todavía, muestra la forma de cuatro |
| `empty` | `Snippet` | | lo que se ve cuando no hay filas |
| `rowActions` | `(row) => { label: string; icon: string; onclick?: () => void; disabled?: boolean; danger?: boolean }[]` | | lo que se puede hacer con cada fila sin abrirla; `danger` lo pone en rojo |
| `menus` | `'menu' \| 'sheet'` | `'menu'` | cómo se abre en un teléfono lo que tienen sus botones: un menú o una hoja |
| `quiet` | `boolean` | `false` | con ratón, lo que se puede hacer con una fila se ve solo al señalarla o al llegar con el teclado |
| `fill` | `boolean` | `false` | ocupa el alto de su lugar y solo se desplaza la lista, con el título y los encabezados quietos |
| `texts` | `{ sort?, pick?, all?, done?, stop?, actions?, more?, filter?, filtering?, nothing?, clear?, does?: string; act?: (name) => string; close?: string; see?: (count) => string; one?, top?: (name) => string; chosen?, left?: (count, of) => string }` | en español | sus propios textos, cada uno aparte: `sort`, «Ordenar»; `pick`, «Elegir varias»; `all`, «Elegir todo»; `one`, «Elegir» y el nombre de la fila; `chosen`, «2 de 5 elegidos»; `done`, «Listo»; `stop`, «Dejar de elegir»; `actions`, «Con lo elegido»; `more`, «Más»; `top`, «Ir al inicio de» y el título; `left`, «2 de 5» con un filtro puesto; `filter`, «Filtrar»; `filtering`, «Filtrar, con filtros puestos»; `nothing`, «Nada con estos filtros», `clear`, «Quitar filtros», y `does`, «Acciones», el encabezado que solo se oye; `act`, «Acciones de» y el nombre de la fila; `close`, «Cerrar», la X de una hoja; `see`, «Ver 4 filas», el botón que aplica sus filtros |

## Events

| Event | Signature | Description |
|---|---|---|
| `onopen` | `(row) => void` | al tocar una fila, en lugar de seguir su enlace; sin `href`, cada fila es un botón |

## Internal pieces

- `shared/hold`: hace que el iPhone muestre el estado presionado
- `Skeleton`: las filas que vienen en camino
- `shared/deprecated`: el aviso en desarrollo
- `shared/reach`: deja llegar con el teclado a una lista que se desplaza y no tiene nada que tocar
- `shared/focusable`: quién recibe el foco de una acción que ya no está
- `shared/scroller`: lo que se desplaza con la tabla dentro
- `shared/top-line`: el lugar de `AppBar`, que la tabla toma
- `shared/status`: los estados de una columna
- `ActionBar`: las acciones de lo elegido, en un teléfono
- `Badge`: el estado de una fila
- `Button`: «Listo», las acciones de lo elegido cuando hay lugar y el que quita los filtros si no dejan nada
- `IconButton`: lo que se hace con cada fila, el símbolo que trae las casillas y la X que no deja ninguna elegida
- `Choice`: las opciones de cada filtro en una hoja
- `Select`: lo mismo, cuando son más de las que caben a la vista
- `Menu`: las columnas por las que se ordena, los filtros y lo que se hace con cada fila en un teléfono, y las acciones que no están a la vista
- `Sheet`: lo mismo que `Menu` en un teléfono, con `menus="sheet"`
- `aside`: mueve a un lado lo que hay en las filas cuando llegan las casillas
- `filter`: las filas que dejan los filtros
- `follow`: sigue el título mientras la lista se desplaza
- `order`: el orden de las filas por una de sus columnas

## Tests

| File | Description |
|---|---|
| `tests/Table.svelte.test.ts` | el orden al tocar un encabezado y al empezar, con lo que no tiene valor al final; sin casillas si el producto no las pide, y la cuenta con las filas que deja fuera una búsqueda; las filas que vienen en camino, que un lector de pantalla no cuenta, ni se suman, ni quitan las que ya están; y que el motivo de estar vacía espera a los datos (jsdom) |
| `tests/Table.browser.test.ts` | sus dos formas, con cuántas hay o con su suma; el nombre primero y los números a la derecha; y que un lector de pantalla la oye como tabla |
| `tests/Table.open.browser.test.ts` | la fila que se toca entera, su flecha, sus estados y la línea que se oculta junto a ella; `onopen`, la que está abierta y el estado como símbolo |
| `tests/Table.sort.browser.test.ts` | el orden desde los encabezados y desde el título en un teléfono, en los dos sentidos y con el teclado; horas y estados en su orden |
| `tests/Table.phone.browser.test.ts` | cada fila en renglones a 390 y 320, sin nada de lado; la suma bajo sus números, lo que oye un lector de pantalla y la forma según el ancho de la tabla |
| `tests/Table.filter.browser.test.ts` | las filas que dejan los filtros, con cuántas quedan y su suma en un grupo, y los mismos filtros en la `Toolbar` de una computadora; en un teléfono, el símbolo, su menú y su color; y los que no dejan ninguna fila |
| `tests/Table.row-actions.browser.test.ts` | lo que se hace con cada fila: su ícono y su nombre, el que no aplica, su lugar y los 44 en que se toca; con `quiet`, cuándo se ven; en un teléfono, el menú que las junta; y a dónde va el foco cuando una quita su fila o se apaga |
| `tests/Table.sheet.browser.test.ts` | lo que se abre en una hoja en un teléfono: el orden, lo que se hace con una fila y los filtros, con cuántas filas dejan antes de aplicarlos; y el menú en una computadora |
| `tests/Table.choose.browser.test.ts` | las filas elegidas: la cuenta, «Elegir todo», su superficie, a dónde va el foco y lo que decide el producto; en un teléfono, el símbolo, tocar la fila y «Listo» |
| `tests/Table.actions.browser.test.ts` | las acciones de lo elegido: en la línea del título o en el `ActionBar`, nunca en los dos; las que van en «Más» y el foco cuando no queda nada elegido |
| `tests/Table.title.browser.test.ts` | el título que se va con la lista en un teléfono, las pastillas que toman su lugar y el regreso al inicio; también en una caja y con menos movimiento |
| `tests/Table.appbar.browser.test.ts` | el lugar que le da `AppBar` en un teléfono: cuándo se va, sin foco ni voz, dónde quedan las pastillas y cuándo regresa |
| `tests/Table.loading.browser.test.ts` | las filas que vienen en camino, en los dos anchos y las dos formas: que al llegar nada se mueve y que no se elige todavía |
| `tests/Table.fill.browser.test.ts` | la lista que se desplaza en su propia caja: lo que se queda quieto, su alto, el teclado, un grupo y un lugar angosto; y que no parte sus palabras |
| `tests/Table.empty.browser.test.ts` | la tabla sin filas: por qué está vacía, sin ordenar ni elegir, en los dos anchos y en un grupo, y a dónde va el foco |
