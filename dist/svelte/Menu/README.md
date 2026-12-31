# Menu

Menú anclado al botón que lo abre, con acciones y enlaces.

## Import

```js
import Menu from "@deducoder/telar/components/Menu.svelte";
```

## Use

```svelte
<Menu
	label="Opciones de Elemento uno"
	triggerClass="t-btn t-btn--secondary"
	items={[
		{ value: "edit", label: "Editar" },
		{ value: "remove", label: "Eliminar", danger: true, separated: true }
	]}
	onselect={choose}
>
	{#snippet trigger()}Opciones{/snippet}
</Menu>
```

Los textos son del producto: `label` y el `label` de cada elemento en `items`. El botón que lo abre es el del snippet `trigger`.

### Items

Cada elemento lleva `value` y `label`, y si hace falta:

- `danger`: una acción que quita algo, en rojo.
- `separated`: una línea antes de él.
- `icon`: el trazo de un icono de 960 unidades.
- `off`: una opción que ahora no aplica, con ícono y texto en muted, sin rojo aunque sea `danger`, sin hover ni presionado. Tocarla no hace nada. Sigue enfocable y se anuncia como deshabilitada (`aria-disabled`, no `disabled`).
- `reason`: por qué no aplica. Va en una segunda línea de 13/18 muted, puede ocupar dos renglones y el menú crece hasta 296 como máximo, enlazada con `aria-describedby`.

Una opción que nunca aplica a ese elemento no se muestra.

### One choice

Un menú que es una elección, como por qué columna ordenar, lleva `checked` en todas sus opciones: la elegida va en color de acento con su marca al final, y un lector de pantalla dice cuál es. `mark` es el trazo de esa marca; sin él, una palomita.

### Links

`href` y `target` hacen del elemento un enlace (`<a role="menuitem">`): tocarlo o Enter lo sigue y cierra el menú. Con `target="_blank"` lleva `rel="noopener noreferrer"`, y un enlace `off` se queda como opción deshabilitada. `hold` dice qué hace al mantenerlo presionado, igual que `triggerHold` en el botón.

Un enlace con apariencia de botón se logra con `triggerClass`.

### Keyboard and closing

Las flechas, Inicio, Fin y la primera letra mueven el foco entre las opciones; Enter o espacio elige y Tab cierra el menú.

Escape con el menú abierto, con el foco en su botón o dentro de él, cierra solo el menú; dentro de una hoja o de un diálogo, el siguiente Escape es el que los cierra. Lo mismo al tocar el velo: el primer toque cierra solo el menú.

### Trigger

Mientras está abierto, su botón lleva `aria-expanded="true"` y se ve presionado (`.t-btn--primary`, `--secondary`, `--destructive`, `--text`, `.t-iconbtn` y sus variantes); al cerrarse vuelve a su estado normal.

En la cabeza de una tarjeta (`t-card-head`), después del título, el botón con `triggerClass="t-iconbtn"` es el chico, de 40, o 32 en una computadora, y se desplaza como un `t-iconbtn` de la cabeza (la mitad de lo que le sobra a 28 de alto y a 20 de ancho: `margin:-6px -10px 0 0` cuando mide 40 y `-2px -6px 0 0` cuando mide 32), y el título es solo el primer `div`.

### Position

Se pega al borde derecho de su botón. `t-menu-wrap--start` lo pega al margen izquierdo de la pantalla, 16, cuando desde ese borde cruzaría el margen; `t-menu-wrap--center` lo centra.

Se abre hacia arriba (`t-menu-wrap--up`) si su alto más 8 no cabe debajo de su botón antes del borde de la pantalla o de una barra fija (`t-tabbar`, `t-sumbar-wrap`); conserva esa dirección mientras está abierto.

### When it does not fit

Si no cabe ni abajo ni arriba, abre abajo y la página sube sola lo justo para verlo entero, con 16 debajo. Su botón queda siempre a la vista, a 8 de la barra de arriba o de la orilla. Ese movimiento no lo cierra, y con menos movimiento es de una vez. Al cerrar, la página se queda donde está.

Si ni así cabe, o la página no puede subir más, está bloqueada o acaba en otro lugar, toma el lugar que hay y sus opciones se desplazan por dentro (`is-tall`): termina a la mitad de una, para que se vea que hay más. Donde la página termina justo debajo de su botón, abre hacia arriba. Lo mismo si la ventana cambia mientras está abierto, como al girar el teléfono. También dentro de un contenedor que crece con la página y no se desplaza, aunque lleve `overflow-x: hidden`.

### Inside a box that scrolls

Dentro de algo que se desplaza o que lo cortaría, como el contenido de un `SidePanel`, el de una hoja o la cabecera de un `Dialog` en una ventana baja, se dibuja encima de esa caja, en el mismo lugar junto a su botón, y se ve entero: si no cabe ni abajo ni arriba, se recorre lo necesario dentro de la ventana, aunque tape su botón. Si es más alto que la ventana, deja 16 arriba y abajo y sus opciones se desplazan por dentro.

Si lo que lo contiene se mueve sin que nadie lo desplace, sigue a su botón, cambia de lado solo si deja de caber, y se cierra cuando el botón deja de verse. En un navegador sin capa superior (`popover`) se queda dentro de su caja, que se desplaza hasta él.

### Scrolling

Se cierra cuando una persona desplaza la página, o la caja en la que está su botón, con el dedo, la rueda o el teclado. Se va del lado en el que estaba, sin elegir nada, y el foco regresa a su botón sin mover la página. También se cierra si al girar el teléfono su botón queda fuera de la ventana. No lo cierran sus propias opciones al desplazarse, arrastrar la hoja que lo contiene ni lo que mueven el navegador o el producto.

### Motion

Aparece como un diálogo: llega entero, nunca cortado por un borde, bajando 8 px desde su botón en 200 ms con `--ease-out`, con su sombra desde el principio, y el texto nunca se escala. Al cerrar se va por el mismo camino, más rápido: sube 8 px y se desvanece en 150 ms con `--ease-in`. Si abrió hacia arriba, llega subiendo y se va bajando. Con menos movimiento solo aparece y desaparece en 120 ms.

Está siempre en la página: `t-menu-wrap` con su sombra `t-menu-shadow` y el menú `t-menu` con su relleno `t-menu-fill`, y `is-closed` mientras está cerrado.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `Item[]` | obligatorio | las opciones, en el orden en que se ven |
| `label` | `string` | obligatorio | cómo llama un lector de pantalla al botón y al menú; no se ve |
| `triggerClass` | `string` | `''` | las clases del botón que lo abre, como `t-iconbtn`; sin ellas no toma ningún estilo de Telar |
| `triggerHref` | `string` | | hace del botón un enlace (`<a>`) que lleva a esa dirección (como `?opciones`) y funciona sin script; con script, tocarlo abre el menú y no navega |
| `center` | `boolean` | `false` | lo abre centrado bajo su botón |
| `open` | `boolean` | `false` | enlazable; si está abierto |
| `triggerHold` | `'menu' \| 'none'` | | con `triggerHref`, qué pasa al mantener presionado el botón: `menu` deja que se abra el menú del navegador y `none` no; sin él tampoco se abre |

## Snippets

| Snippet | Description |
|---|---|
| `trigger` | obligatorio; lo que se ve dentro del botón que lo abre: un ícono o un texto |

## Events

| Event | Signature | Description |
|---|---|---|
| `onselect` | `(value: string) => void` | al elegir una opción que no está `off`, también un enlace; recibe su `value` |

## Internal pieces

- `Divider`: la línea antes de una opción con `separated`
- `shared/anchored`: coloca el menú a 8 de su botón, pegado a su borde derecho o al margen izquierdo de la pantalla y hacia donde hay lugar, y lo cierra con un toque afuera, con Escape o al desplazar la página; si una caja lo cortaría, lo dibuja encima de ella
- `shared/menu`: mueve el foco entre las opciones con las flechas, Inicio, Fin y la primera letra, igual en los dos menús
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Menu.svelte.test.ts` | la apertura, los iconos, la opción elegida, las opciones que no aplican, los enlaces y el disparador enlace (jsdom) |
| `tests/Menu.browser.test.ts` | dónde se coloca, la opción que no aplica y Escape dentro de una hoja |
| `tests/Menu.boxes.browser.test.ts` | que se vea entero dentro de lo que se desplaza, en el lugar que ya tenía, que siga a su botón, que uno más alto que la ventana se desplace por dentro y que la capa de abajo no cambie |
| `tests/Menu.scroll.browser.test.ts` | que se cierre cuando una persona desplaza la página o lo que contiene su botón, sin cambiar de lado ni mover nada, y siga abierto cuando se desplazan sus opciones |
| `tests/Menu.page.browser.test.ts` | que uno que no cabe ni abajo ni arriba se vea entero con su botón: cuánto sube la página, qué la detiene, cuándo se desplaza por dentro y que la página no regrese |
| `tests/Menu.outside.browser.test.ts` | tocar fuera cierra el menú y llega a lo que se toca, sin mover la página |
| `tests/Menu.up.browser.test.ts` | hacia dónde abre, cómo se pliega y su disparador mientras está abierto |
