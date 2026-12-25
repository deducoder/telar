# HeadPill

Las acciones de ícono de la cabecera de una página, dos o más, juntas en la pastilla (`t-headpill`), con el nombre accesible del grupo.

## Import

```js
import HeadPill from "telar/components/HeadPill.svelte";
```

## Use

Textos del producto: `label` y el `label` de cada acción ("Más opciones").

Va dentro de la cabecera (`t-pagehead`), a la derecha de su título, o en `actions` de `TabScreen`. Las opciones de una acción con `menu`, como el ⋮ de la página o un botón que crea una de varias cosas, son una hoja en teléfono y un menú desde 1024. Con una sola acción no se usa: el botón de ícono va solo, sin pastilla.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre accesible del grupo ("Acciones de la página") |
| `actions` | `{ label: string; icon: string; href?: string; onclick?: () => void; menu?: { title: string; closeLabel: string; actions: Action[]; onselect?: (value: string) => void }; disabled?: boolean }[]` | obligatorio | de izquierda a derecha, cada una con `label`, su nombre accesible; con `menu` abre sus opciones con `ActionSheet` (`actions` como las suyas) y `onselect` dice cuál se eligió; `icon` es el `d` de un trazo en el viewBox `0 -960 960 960`; con `onclick` es un botón que actúa ahí mismo; con `href` es un enlace, también sin JavaScript; con `disabled` es un botón deshabilitado, también con `href` |

## Internal pieces

- `ActionSheet`: las opciones de una acción con `menu`
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/HeadPill.svelte.test.ts` | el grupo con su nombre, el mismo marcado que la pastilla escrita a mano, el nombre y el ícono de cada acción, la acción al tocar un botón, el enlace con `href` y el botón deshabilitado, también con `href`, y la acción con `menu` que abre sus opciones y dice cuál se eligió (jsdom) |
| `tests/HeadPill.server.test.ts` | la pastilla que dibuja el servidor, con el enlace que lleva a su página sin JavaScript |
| `tests/HeadPill.browser.test.ts` | el mismo tamaño que la pastilla escrita a mano, y el de cada acción, también el de la que abre un menú, que dice la opción elegida |
