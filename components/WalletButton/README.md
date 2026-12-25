# WalletButton

Enlace con el botón oficial de Google para agregar una tarjeta a Google Wallet. Deprecado: se quita en v0.16.0 y nada lo reemplaza. Mientras tanto funciona igual.

## Import

```js
import WalletButton from "@deducoder/telar/components/WalletButton.svelte";
```

## Use

Texto del producto: `label`.

Ofrece "Agregar a Google Wallet" bajo la tarjeta con el botón oficial de Google, tal cual: nunca redibujado, nunca un `t-btn` y nunca en el acento. Telar no incluye archivos de Google: el producto pasa la imagen oficial en `images`, por idioma y con `light` y `dark` (`{ es: { light, dark } }`), el idioma activo en `language` (si no está en `images`, usa el primero) y el enlace en `href`. El componente elige la imagen por el `data-theme` del ancestro más cercano y la cambia si el tema cambia. Es un enlace de 48 de alto, con el ancho de la imagen, centrado 16 debajo de la caja del Code display.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `href` | `string` | obligatorio | |
| `label` | `string` | obligatorio | el texto del botón de Google en el idioma activo; es el nombre accesible del enlace |
| `images` | `Record<string, Image>` | obligatorio | |
| `language` | `string` | obligatorio | |
| `enabled` | `boolean` | `true` | con `enabled` en `false` (por ejemplo, hasta que Google verifique la función) no pinta nada y no deja hueco |
| `hold` | `'menu' \| 'none'` | | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/WalletButton.svelte.test.ts` | el enlace, la imagen por tema e idioma y el estado apagado, y el aviso de que se quita (jsdom) |
| `tests/WalletButton.browser.test.ts` | sus medidas y su posición |
