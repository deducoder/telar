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

Un `Menu` lleva esas clases en `triggerClass` y un `Tooltip`, en `buttonClass`: su botón mide lo mismo que los demás. El `Menu` abre a cualquier ancho. Si en el teléfono prefieres una hoja, pon ahí un botón tuyo que abra tu `Sheet`, y escribe la `Sheet` fuera de `HeadPill`.

### Place

Va dentro de la cabecera (`t-pagehead`), a la derecha de su título, o en `actions` de `TabScreen`. Con un solo botón no se usa: el botón de ícono va solo, sin pastilla.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre accesible del grupo («Acciones de la página») |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; los botones de ícono, de izquierda a derecha |

## Deprecated

`actions` es la misma lista de botones escrita como datos, y nunca va junto con el contenido. Mientras tanto funciona igual y avisa una vez en desarrollo; en producción no avisa.

Su tipo es `{ label: string; icon: string; href?: string; onclick?: () => void; menu?: { title: string; closeLabel: string; actions: Action[]; onselect?: (value: string) => void }; disabled?: boolean }[]`, de izquierda a derecha. En cada acción:

- Su nombre accesible es `label`, e `icon`, el `d` de un trazo en el viewBox `0 -960 960 960`.
- Con `onclick` es un botón que actúa ahí mismo; con `href`, un enlace, también sin JavaScript; con `disabled`, un botón deshabilitado, también con `href`.
- Con `menu` abre sus opciones con `ActionSheet` (`actions` como las suyas), en una hoja en teléfono y en un menú desde 1024, y `onselect` dice cuál se eligió.

| Name | Use instead | Removed in |
|---|---|---|
| `actions` | `children`: escribe tus botones dentro de `HeadPill`, con un `<a>` para la que llevaba `href` y un `Menu`, o un botón que abre tu `Sheet`, para la que llevaba `menu` | v0.16.0 |

## Internal pieces

- `ActionSheet`: las opciones de una acción con `menu`
- `shared/deprecated`: avisa una vez en desarrollo que `actions` se quita
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/HeadPill.svelte.test.ts` | el grupo con su nombre, el mismo marcado que la pastilla escrita a mano, el nombre y el ícono de cada acción, la acción al tocar un botón, el enlace con `href` y el botón deshabilitado, también con `href`, y la acción con `menu` que abre sus opciones y dice cuál se eligió; los botones del producto en su orden, su `Menu` y su `Sheet`, y el aviso de que `actions` se quita (jsdom) |
| `tests/HeadPill.server.test.ts` | la pastilla que dibuja el servidor, con el enlace que lleva a su página sin JavaScript |
| `tests/HeadPill.browser.test.ts` | el mismo tamaño que la pastilla escrita a mano, y el de cada acción, también el de la que abre un menú, que dice la opción elegida; los botones del producto miden lo mismo, también dentro de un `Menu` o un `Tooltip`, en teléfono y en computadora |
| `tests/Own.test.svelte` | la pastilla con un enlace, un `Menu` y un botón que abre una `Sheet`, para `tests/HeadPill.svelte.test.ts` |
