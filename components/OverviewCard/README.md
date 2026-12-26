# OverviewCard

**Deprecated.** Usa `Card` y `Figures`. Se quita en v0.16.0.

Tarjeta de resumen de algo que la persona tiene funcionando: su nombre, su estado y su regla en la cabeza, sus ajustes al final de ella y tres cifras de cómo va.

## Import

```js
import OverviewCard from "@deducoder/telar/components/OverviewCard.svelte";
```

## Use

Textos del producto: `title`, `rule`, el `label` y el `value` de cada una de las `figures`, `note` y `settingsLabel`.

La tarjeta de resumen (`t-card--overview`) dice cómo va algo que la persona tiene funcionando. En la cabeza va el nombre (`title`) y, en su línea de detalle, el estado que da el producto en el snippet `status` (`<Badge plain …>`, símbolo y nombre sin relleno) seguido de «· `rule`».

Abajo van sus cifras (`figures`, tres, cada una con su etiqueta, en `t-figs`); una cosa en pausa o terminada las conserva y su estado lo dice.

### Settings

Con `onsettings`, el único botón de ícono de la tarjeta, los ajustes de esa cosa, va al final de la cabeza como terciaria de solo ícono. Va en la tarjeta desde la primera, también cuando la página muestra una sola, para que nada cambie de lugar cuando llega la segunda.

La cabecera de la página es para lo de la página. Un nombre largo baja a dos líneas sin chocar con los ajustes.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | obligatorio | el nombre de lo que resume; uno largo baja a dos líneas |
| `rule` | `string` | | va después del estado, separada por «·»; una larga ocupa las líneas que necesita junto al estado. Un «·» dentro de tu texto es tuyo: pégalo a la palabra anterior con un espacio que no se parte si no debe abrir una línea |
| `figures` | `Figure[]` | | cómo va: tres cifras, cada una con su `label` y su `value`, bajo la cabeza |
| `note` | `string` | | la línea que va en lugar de las cifras cuando no hay, como cuándo empieza una cosa programada |
| `settingsLabel` | `string` | `'Ajustes'` | el nombre de los ajustes para un lector de pantalla: solo se ve su ícono |
| `settingsHref` | `string` | | la página de los ajustes: con ella son un enlace, que abre también sin JavaScript, en lugar del botón |

## Snippets

| Snippet | Description |
|---|---|
| `status` | opcional; el estado, primero en la línea de detalle: `<Badge plain …>` |

## Events

| Event | Signature | Description |
|---|---|---|
| `onsettings` | `(event: MouseEvent) => void` | al tocar los ajustes; con `settingsHref` oye el clic del enlace, que sigue a su página salvo que lo canceles con `event.preventDefault()` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| File | Description |
|---|---|
| `tests/OverviewCard.svelte.test.ts` | la cabeza con el nombre, el estado y la regla, las cifras con su etiqueta o la línea de cuándo empieza, y su único botón, los ajustes, o su enlace cuando el producto da su página, con `onsettings` que oye su clic, y el aviso de que se quita (jsdom) |
| `tests/OverviewCard.server.test.ts` | los ajustes como enlace en el HTML del servidor, el botón con solo `onsettings` y nada sin ninguno |
| `tests/OverviewCard.browser.test.ts` | el nombre largo en dos líneas antes de los ajustes, que quedan en el mismo lugar en cada estado, los ajustes como enlace del tamaño y en el lugar del botón, que abre su página y avisa del clic al producto, que puede cancelarlo, los tres valores a la misma altura cuando una etiqueta ocupa dos líneas, y una regla larga que sigue en la línea del estado y ocupa ahí las líneas que necesita, sin que su separador abra una |
