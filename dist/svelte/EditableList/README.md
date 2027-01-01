# EditableList

Lista de filas de campos que se agregan, se quitan y se ordenan: un nombre y, si se pide, un monto.

## Import

```js
import EditableList from "@deducoder/telar/components/EditableList.svelte";
```

## Use

```svelte
<EditableList
	bind:rows
	nameLabel="Nombre"
	moveLabel="Mover"
	removeLabel="Quitar"
	addLabel="Agregar"
	addName="Agregar elemento"
	help="Hasta 6."
	max={6}
	announce={(row, position, total) => `${row.name}, posición ${position} de ${total}`}
/>
```

Textos del producto: `nameLabel`, `amountLabel` (opcional), `moveLabel`, `removeLabel`, `addLabel`, `addName`, `prefix`, `help`, `announce` y el `text` del error de cada fila.

Es una lista de filas de campos en un solo nivel: asa, nombre que crece, monto de 96 con su prefijo y quitar. El producto valida cuando recibe `onvalidate(row)` (al salir de un campo) y al guardar.

### Add and remove

El botón de agregar es el de Telar (`AddButton`), centrado bajo la lista. Agregar mete una fila al final con el foco en su nombre (`onadd`).

Quitar es al instante, sin diálogo: `onremove(row, index)` para que el producto ponga `RemovedPlace` en su lugar y, si se pide, la vuelva a poner en `index`.

Sin filas nunca quedan solos los encabezados ni el botón de agregar: hay una fila en blanco lista para escribir, que se puede quitar.

### Order

Se ordena con el puntero o el teclado (ver `Grip`) y `onreorder` recibe la lista nueva. Con una sola fila no hay asa.

La fila que se arrastra se levanta como un marco redondeado de 8 alrededor de sus campos (`.is-lifted`): fondo de la página, contorno de 1 px en `--line` y radio de 24, con la sombra de `--elevation` en claro y solo el contorno en oscuro. Los campos conservan su propio relleno, así que se distinguen en los dos modos; el marco no mueve a las demás filas y, si la fila tiene un error, lo envuelve también.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `rows` | `Row[]` | obligatorio | enlazable; cada fila es `{ id, name, amount?, error? }` (`amount` solo si hay monto), y `error` es `{ field: "name" \| "amount", text }` para que el campo tome el borde de peligro y el texto salga bajo su fila |
| `nameLabel` | `string` | obligatorio | el nombre del campo de nombre: lo que oye un lector de pantalla y lo que se ve en el campo vacío; con `headers`, también su encabezado |
| `amountLabel` | `string` | | sin `amountLabel` la lista es solo de nombres: no hay campo de monto y el nombre crece hasta el botón de quitar; todo lo demás funciona igual |
| `moveLabel` | `string` | obligatorio | el nombre del asa de cada fila para un lector de pantalla, como "Mover" |
| `removeLabel` | `string` | obligatorio | el nombre del botón de quitar de cada fila, que solo muestra su ícono, para un lector de pantalla |
| `addLabel` | `string` | obligatorio | lo que dice el botón de agregar |
| `addName` | `string` | | lo que oye un lector de pantalla del botón de agregar cuando `addLabel` dice solo la acción: "Agregar tamaño" para "Agregar" |
| `prefix` | `string` | `''` | lo que va antes del monto, como "+$" |
| `help` | `string` | obligatorio | la ayuda bajo la lista, donde el producto dice el máximo |
| `announce` | `(row: Row, position: number, total: number) => string` | obligatorio | una función que recibe la fila, su posición y el total y arma la frase que se lee tras moverla |
| `max` | `number` | `Infinity` | deshabilita Agregar al llegar |
| `names` | `{ name: string; amount?: string }` | | con `names` (`{ name, amount? }`) cada campo de cada fila viaja con su formulario, también sin JavaScript |
| `headers` | `boolean` | `false` | con `headers`, la lista lleva encabezados de columna con `nameLabel` y `amountLabel`, alineados con sus campos |
| `errorLine` | `(position: number, text: string) => string` | | una función que recibe la posición y el texto del error y arma la línea bajo una fila con error para que diga cuál fila y por qué |

## Events

| Event | Signature | Description |
|---|---|---|
| `onadd` | `(row: Row) => void` | al agregar una fila; recibe la nueva, en blanco |
| `onremove` | `(row: Row, index: number) => void` | al quitar una fila; recibe la que salió y el lugar que tenía |
| `onreorder` | `(rows: Row[]) => void` | al soltar una fila (con el puntero, solo si cambió de lugar) y al devolverla con Escape; recibe la lista en su orden |
| `onvalidate` | `(row: Row) => void` | al salir de un campo; recibe su fila |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Grip`: el asa para ordenar
- `AddButton`: el botón de agregar, centrado bajo la lista
- `shared/drag-bounds`: mantiene la fila arrastrada dentro de su lista

## Tests

| File | Description |
|---|---|
| `tests/EditableList.svelte.test.ts` | las filas, agregar, quitar, ordenar, la variante sin monto y sus encabezados, la lista sin filas, la línea que dice cuál fila tiene error y el envío con su formulario (jsdom) |
| `tests/EditableList.server.test.ts` | dibujada en el servidor, cada campo con su nombre y su valor, para enviarse sin JavaScript, y la fila en blanco de una lista sin filas |
| `tests/EditableList.browser.test.ts` | los encabezados alineados con sus campos, el botón de agregar centrado bajo la lista, el arrastre y qué pasa si la lista desaparece durante uno |
