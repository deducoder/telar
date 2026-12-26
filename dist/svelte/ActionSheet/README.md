# ActionSheet

**Deprecated.** Usa `Sheet`, que abre tu botón, y `Menu` donde quieras un menú. Se quita en v0.16.0.

Lista de acciones que en una pantalla chica sube como hoja desde abajo y desde 1024 de ancho es un menú anclado a su botón.

## Import

```js
import ActionSheet from "@deducoder/telar/components/ActionSheet.svelte";
```

## Use

Los textos son del producto: `title`, `closeLabel`, `label` y el `label` de cada acción en `actions`.

La opción se marca con el cursor encima y al presionarla, en rojo si es `danger`; la elegida sigue marcada mientras la hoja baja, sin que `onselect` espere. Con teclado se ve el anillo de la opción con el foco.

La hoja se arrastra hacia abajo con el dedo: soltada sin cerrarse, regresa con `--spring` en `--motion-slide` (con movimiento reducido, con `--ease-out` y sin rebote); hacia arriba no se mueve.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` | `Action[]` | obligatorio | las acciones, cada una con `value` y `label`, y con `danger`, `icon`, `off` y `reason` opcionales; las de `danger` van al final, separadas. Una acción con `off` es una opción que ahora no aplica: sigue la misma regla que en `Menu` |
| `title` | `string` | obligatorio | el título de la hoja; el menú desde 1024 no lo lleva |
| `closeLabel` | `string` | obligatorio | el nombre de la X de la hoja para un lector de pantalla |
| `label` | `string` | obligatorio | cómo llama un lector de pantalla al botón, a la hoja y al menú; no se ve |
| `triggerClass` | `string` | `''` | las clases del botón que la abre, como `t-iconbtn` |
| `open` | `boolean` | `false` | enlazable; si está abierta |

## Snippets

| Snippet | Description |
|---|---|
| `trigger` | obligatorio; lo que se ve dentro del botón que la abre |

## Events

| Event | Signature | Description |
|---|---|---|
| `onselect` | `(value: string) => void` | al elegir una acción que no está `off`; recibe su `value` |

## Internal props

No son API pública: las usa Telar.

| Prop | Description |
|---|---|
| `internalUse` | `HeadPill`: abre las opciones de una acción con `menu` y no le avisa al producto que `ActionSheet` se quita |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa y su velo en el teléfono
- `Menu`: el menú desde 1024
- `shared/sheet-drag`: decide qué pasa al soltar un arrastre
- `shared/deprecated`: avisa una vez en desarrollo que la pieza se quita

## Tests

| File | Description |
|---|---|
| `tests/ActionSheet.svelte.test.ts` | la hoja en el teléfono, el menú desde 1024, las opciones que no aplican y el aviso de que se quita (jsdom) |
| `tests/ActionSheet.browser.test.ts` | el gesto con el dedo y la marca de la opción elegida |
