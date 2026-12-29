# HeadPill

Los botones de ícono de la cabecera de una página, dos o más, juntos en la pastilla (`t-headpill`), con el nombre accesible del grupo.

## Import

```js
import HeadPill from "@deducoder/telar/components/HeadPill.svelte";
```

## Use

```svelte
<HeadPill label="Acciones de la página">
	<a class="t-iconbtn t-iconbtn--plain" href="/codigo" aria-label="Leer código">…</a>
	<Menu label="Más opciones" triggerClass="t-iconbtn t-iconbtn--plain" items={options} onselect={choose}>
		{#snippet trigger()}…{/snippet}
	</Menu>
</HeadPill>
```

El producto pone los botones, en el orden en que se ven, y decide qué abre cada uno. Telar pone la pastilla y mide sus botones; `HeadPill` no abre nada por su cuenta.

### Buttons

Cada botón lleva `t-iconbtn t-iconbtn--plain` y su `aria-label`; uno que lleva a otra página es un enlace (`<a>`) y funciona sin JavaScript.

Un `IconButton` va con `variant="text"` y un `Menu` lleva esas clases en `triggerClass`: su botón mide lo mismo que los demás. El `Menu` abre a cualquier ancho. Si en el teléfono prefieres una hoja, pon ahí un botón tuyo que abra tu `Sheet`, y escribe la `Sheet` fuera de `HeadPill`.

### Place

Va en `actions` de `AppBar` o de `TabScreen`, a la derecha del título. `AppBar` ya la dibuja si le das sus acciones como lista. Con un solo botón no se usa: el botón de ícono va solo, sin pastilla.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre accesible del grupo («Acciones de la página») |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; los botones de ícono, de izquierda a derecha |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/HeadPill.svelte.test.ts` | los botones del producto en su orden, en un grupo con su nombre y sin nada más dentro; su `Menu`, a cualquier ancho, y el botón que abre su `Sheet` (jsdom) |
| `tests/HeadPill.server.test.ts` | la pastilla que dibuja el servidor, con el enlace que lleva a su página sin JavaScript |
| `tests/HeadPill.browser.test.ts` | el mismo tamaño que la pastilla escrita a mano, y el de cada botón, también dentro de un `Menu` o un `IconButton`, en teléfono y en computadora; el `Menu` dice la opción elegida |
| `tests/Own.test.svelte` | la pastilla con un enlace, un `Menu` y un botón que abre una `Sheet`, para `tests/HeadPill.svelte.test.ts` y `tests/HeadPill.server.test.ts` |
