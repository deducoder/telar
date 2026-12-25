# ActionSheet

Lista de acciones que en una pantalla chica sube como hoja desde abajo y desde 1024 de ancho es un menú anclado a su botón. Deprecado: usa `Sheet`, que abre tu botón, y `Menu` donde quieras un menú; se quita en v0.16.0. Mientras tanto funciona igual y avisa una vez en desarrollo.

## Import

```js
import ActionSheet from "@deducoder/telar/components/ActionSheet.svelte";
```

## Use

Textos del producto: `title`, `closeLabel`, `label` y el `label` de cada acción en `actions`.

La opción se marca con el cursor encima y al presionarla, en rojo si es `danger`; la elegida sigue marcada mientras la hoja baja, sin que `onselect` espere. Se arrastra hacia abajo con el dedo: soltada sin cerrarse, regresa con `--spring` en `--motion-slide`, como la hoja (con movimiento reducido, con `--ease-out` y sin rebote); hacia arriba no se mueve. Con teclado se ve el anillo de la opción con el foco.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `actions` | `Action[]` | obligatorio | cada acción lleva `value`, `label`, `danger`, `icon`, `off` y `reason` opcionales. Una acción con `off` es una opción que ahora no aplica: sigue la misma regla que en Menu |
| `title` | `string` | obligatorio | |
| `closeLabel` | `string` | obligatorio | |
| `label` | `string` | obligatorio | |
| `triggerClass` | `string` | `''` | |
| `open` | `boolean` | `false` | enlazable |

## Snippets

| Snippet | |
|---|---|
| `trigger` | obligatorio; el elemento que lo abre |

## Events

| Evento | Firma |
|---|---|
| `onselect` | `(value: string) => void`: recibe el `value` |

## Internal props

No son API pública: las usa Telar.

| Prop | |
|---|---|
| `internalUse` | `HeadPill`: abre las opciones de una acción con `menu` y no le avisa al producto que `ActionSheet` se quita |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa y su velo en el teléfono
- `Menu`: el menú desde 1024
- `shared/sheet-drag`: decide qué pasa al soltar un arrastre
- `shared/deprecated`: avisa una vez en desarrollo que la pieza se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/ActionSheet.svelte.test.ts` | la hoja en el teléfono, el menú desde 1024, las opciones que no aplican y el aviso de que se quita (jsdom) |
| `tests/ActionSheet.browser.test.ts` | el gesto con el dedo y la marca de la opción elegida |
