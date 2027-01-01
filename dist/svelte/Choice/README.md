# Choice

Elegir una o varias opciones de una lista, con filas de un grupo que llevan su nombre a la izquierda y su círculo o su cuadro a la derecha, y el nombre y la ayuda de un campo.

## Import

```js
import Choice from "@deducoder/telar/components/Choice.svelte";
```

## Use

```svelte
<Choice
	label="Vista"
	options={[
		{ value: 'lista', label: 'Lista' },
		{ value: 'cuadricula', label: 'Cuadrícula', detail: 'Con foto.' }
	]}
	bind:value
/>
```

Textos del producto: `label`, el `label` (y el `detail` y los campos, si los hay) de cada opción en `options` y, si hacen falta, `help`, `error` y `all`.

Las opciones son filas de un mismo grupo, con el nombre a la izquierda y, a la derecha, un círculo (`t-radio`) si se elige una o un cuadro (`t-check`) si se eligen varias; toda la fila responde. Una opción con `disabled` se ve apagada. El nombre, la ayuda y el error salen como en `Field`.

Con una, lo elegido no se puede quitar, solo cambiar.

### Mark all

Con `multiple`, la fila de `all` desmarca todas si ya lo están, y con unas sí y otras no queda a medias. Solo cuenta y cambia las opciones que se pueden tocar y, como necesita JavaScript, sin él no sale.

```svelte
<Choice label="Vistas" {options} multiple all="Todas" bind:value />
```

### Keyboard

Con una, las flechas cambian de opción; con varias, cada casilla se recorre con Tab y se marca con Espacio.

### Fields of an option

Los campos de una opción (`fields`, `t-line-fields`) se abren dentro del grupo, debajo de su línea, mientras está elegida; con `multiple`, los de cada una. Cerrados no se envían, ni los de una opción marcada y apagada. Sin JavaScript también se abren y se cierran, pero los cerrados se envían.

### More than six options

Para elegir una entre más de seis usa `Select`. Esta forma es para varias, con `multiple`.

Con más de seis opciones, y si ninguna lleva `fields`, es una fila que dice lo elegido y abre todas: en un teléfono, en una hoja, y desde 600 de ancho, en un diálogo; la fila que marca todas no cuenta. En un teléfono, esa hoja se cierra con una X; dentro de una `Sheet` es una sección de ella y lleva la flecha de regresar. Ahí, sin JavaScript, viaja el valor con el que llegó, pero no se puede cambiar.

### In a form

Con seis opciones o menos, sin `name` y sin `multiple`, los círculos llevan un nombre generado, para que solo uno quede elegido: dentro de un formulario, la opción elegida viaja con ese nombre.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | lo que se puede elegir, en el orden en que se ve |
| `multiple` | `boolean` | `false` | se pueden elegir varias: cambia el círculo por el cuadro, y `value` pasa de un texto a una lista |
| `value` | `string \| null`; con `multiple`, `string[]` | | enlazable; sin elegir es `null`, o una lista vacía, y puede empezar en `undefined`; el `value` elegido o, con `multiple`, la lista de los elegidos en el orden de `options` |
| `label` | `string` | obligatorio | el nombre del grupo |
| `all` | `string` | | solo con `multiple`: el texto de una primera fila que marca todas, como «Todos»; no es una opción ni se envía |
| `help` | `string` | | la ayuda, debajo del grupo; el error toma su lugar |
| `error` | `string` | | es del grupo: sale debajo al salir de él o al enviar su formulario, y se quita al elegir |
| `submitted` | `boolean` | `false` | con él sale el error; el producto lo activa al enviar |
| `name` | `string` | | con él viaja lo elegido en su formulario, también sin JavaScript; dentro de un formulario, escríbelo siempre |
| `placeholder` | `string` | `'Elige una'` | con más de seis opciones, lo que dice la fila mientras no hay nada elegido |
| `summary` | `(chosen: Option[]) => string` | sus nombres con comas | con más de seis y `multiple`, la primera línea de la fila |
| `count` | `(chosen: number, total: number) => string` | `'2 de 9'` | con más de seis y `multiple`, la segunda línea de la fila |
| `doneLabel` | `string` | `'Listo'` | el botón que termina de elegir: el check de la hoja o el botón del diálogo |
| `closeLabel` | `string` | `'Cerrar'` | el nombre de la X, en la hoja y en el diálogo; dentro de una `Sheet` lleva una flecha, «Regresar» |

Cada opción de `options` lleva `value`, `label` y, si aplica, `detail` (una segunda línea: qué hace, o por qué no se puede elegir), `disabled` y `fields` (un snippet con los campos que pide esa opción).

## Events

| Event | Signature | Description |
|---|---|---|
| `onchange` | `(value: string) => void` | al cambiar lo elegido; recibe el valor nuevo. Con `multiple`, `(value: string[]) => void` |

## Deprecated

| Name | Use instead | Removed in |
|---|---|---|
| la fila que abre más de seis opciones para elegir una | `Select`, con las mismas opciones | v0.17.0 |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa en desarrollo de la forma que se quita
- `shared/form`: avisa que el formulario se envía o se reinicia
- `shared/in-sheet`: si está dentro de una hoja, para llevar la flecha de regresar en lugar de la X
- `shared/leave`: dice que se salió del grupo al soltar lo que se presiona, para que el error no mueva un botón antes de su clic
- `FieldFrame`: el nombre, la ayuda y el error
- `Button`: el botón del diálogo
- `Layer`: si el foco llegó con el teclado, para dibujar el anillo en la fila a la que llevan las flechas también en Safari
- `Sheet`: en un teléfono, la hoja donde se elige entre más de seis
- `Dialog`: desde 600 de ancho, el diálogo donde se elige entre más de seis

## Tests

| File | Description |
|---|---|
| `tests/Choice.svelte.test.ts` | sus filas y su control, el nombre, la segunda línea y la opción apagada, la ayuda, el valor que da, un texto o una lista, y la lista a la que regresa al reiniciar su formulario, la fila que marca todas, que no se envía y también regresa, y su error: cuándo sale, cuándo se quita y cómo se lee; con más de seis, lo que dice su fila; los campos de una opción (jsdom) |
| `tests/Choice.browser.test.ts` | el teclado, con una y con varias, y el anillo de la fila; lo que su formulario envía, también sin JavaScript, y a qué regresa al reiniciarlo; la fila que marca todas, que no sale sin JavaScript; el error al salir del grupo, que no le quita el clic a un botón; con más de seis, su hoja en un teléfono y su diálogo desde 600, qué lleva cada uno, el cambio de uno a otro con la ventana, dentro de otra hoja o de otro diálogo, lo que envía y su error al cerrarlo; el lugar de su nombre, su grupo y su ayuda; los campos de una opción: cuándo se abren, qué se envía, también sin JavaScript, y a qué regresan al reiniciar su formulario |
| `tests/Choice.rows.browser.test.ts` | la fila de una y de varias opciones: su control a la derecha, la línea entre filas, su forma al tocarla, la segunda línea, la apagada y el anillo del teclado; con más de seis, su renglón, igual al de un enlace, y su sección dentro de una hoja: el marco, el tema, el foco al regresar y que no envía el formulario de abajo |
