# ListItem

Una fila de `List`: abre algo o dice un dato.

## Import

```js
import ListItem from "@deducoder/telar/components/ListItem.svelte";
```

## Use

```svelte
<List label="Cuenta">
	<ListItem label="Perfil" detail="Nombre y foto" href="/perfil" />
	<ListItem label="Folio" value="A-1042" />
</List>
```

Va siempre dentro de `List`. El producto pone lo que dice; Telar pone la flecha y la línea. Mide 48 de alto, o 68 con `detail`. Un texto largo baja de renglón y nunca se corta.

### What it does

Con `href` toda la fila es un enlace y con `onclick`, un botón que abre algo, como una hoja. Las dos llevan su flecha al final. Sin ninguno, la fila solo informa: no cambia al señalarla ni al presionarla.

Una fila que no se puede abrir todavía lleva `disabled`: se ve apagada y no se toca, tampoco con el teclado.

### What goes in it

`start` lleva lo que ayuda a reconocer la fila: un símbolo o un `Avatar` con `decorative`, porque su nombre ya está escrito. Con `detail`, el `Avatar` mide 48; sin él, 32 (`size="small"`). Todas las filas de una lista empiezan igual: o todas llevan símbolo, o ninguna.

`end` dice cómo está, con un `Badge`. En una fila que no abre nada también puede llevar un `Select` suelto (`compact`) o un botón, como el que la quita. Una fila tiene una sola acción: si abre algo, no lleva otro control.

```svelte
<ListItem label="Resumen" detail="Llega a tu correo">
	{#snippet end()}<Select compact label="Resumen" options={options} bind:value={often} />{/snippet}
</ListItem>
```

### Error

Si lo elegido en la fila no se pudo guardar, `error` lo dice debajo del nombre, o de `detail`, y un lector de pantalla lo oye. Dáselo también al `Select`, que marca su orilla.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre de la fila |
| `detail` | `string` | | una segunda línea, más chica |
| `value` | `string` | | el dato, al final |
| `href` | `string` | | a dónde lleva; toda la fila es un enlace, con su flecha |
| `error` | `string` | | lo que no se pudo guardar; sale debajo del nombre y quitarlo lo retira. Mientras alguien presiona, espera a que suelte |
| `disabled` | `boolean` | `false` | se ve apagada y no se toca; solo en una fila que abre algo |

## Snippets

| Snippet | Description |
|---|---|
| `start` | al inicio: un símbolo o un `Avatar` |
| `end` | al final: un `Badge` o, si la fila no abre nada, un `Select` suelto o un botón |

## Events

| Event | Signature | Description |
|---|---|---|
| `onclick` | `(event: MouseEvent) => void` | al tocar la fila; sin `href`, la hace un botón, con su flecha |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/line-error`: abre y cierra el renglón del error, y espera a que se suelte lo que se presiona
- `shared/status`: el símbolo del error
- `shared/in-list`: que lo que va dentro de la fila no se tome por otra fila de la lista

## Tests

| File | Description |
|---|---|
| `tests/ListItem.parts.browser.test.ts` | un símbolo o un `Avatar` al inicio; un `Badge`, un botón o un `Select` suelto al final, que no hacen más alta la fila; que el valor del `Select` termine donde termina un interruptor; y un nombre largo junto a ellos |
| `tests/ListItem.error.browser.test.ts` | el error: que salga debajo del nombre, se oiga y se retire, que se vea como el de `Switch` y que espere a que se suelte lo que se presiona |
| `tests/ListItem.browser.test.ts` | cuánto mide; que la que abre algo se toca completa, también con el teclado, y lleva su flecha; que la que solo informa no cambia; la línea entre dos, también en colores forzados; la desactivada; y un texto largo sin espacios |
