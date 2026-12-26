# QrCode

Un texto o un enlace como un QR, para escanearlo con cualquier cámara. Solo dibuja el QR, en el navegador y sin red: el código escrito, el botón de copiar y los sellos van aparte.

## Import

```js
import QrCode from "@deducoder/telar/components/QrCode.svelte";
```

## Use

```svelte
<QrCode value="https://ejemplo.com/uno" label="Código QR que abre la página del elemento uno" />
```

Textos del producto: `value` y `label`.

Lo dibuja en el navegador y sin red, oscuro sobre una placa blanca (`t-qrtile`) en los dos modos y en alto contraste, para que cualquier cámara lo lea. Lee bien los acentos, la ñ y los emojis.

Un `value` que no cabe avisa una vez en la consola, solo en desarrollo, y qué decirle a la persona es del producto. El código escrito, el botón de copiar y la leyenda van aparte: los pone el producto.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | obligatorio | el texto o el enlace que lee la cámara, también con acentos; vacío, o más largo de lo que cabe en un QR, no dibuja nada |
| `label` | `string` | obligatorio | lo que oye un lector de pantalla: a dónde lleva el QR o para qué es, como «Código QR que abre la página del evento» |
| `correction` | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` | cuánto del QR puede estar rayado o tapado sin dejar de leerse, de `L` a `H`; con más, sus cuadritos son más chicos |
| `size` | `'normal' \| 'small'` | `'normal'` | 200 por fuera, o 160 con `small` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: dice si es desarrollo, donde avisa una vez de un valor que no cabe
- `shared/qr`: arma los cuadritos del QR de un texto

## Tests

| File | Description |
|---|---|
| `tests/QrCode.svelte.test.ts` | que solo dibuja el QR, y con la corrección que se le da; nada con un valor vacío o que no cabe, y su aviso (jsdom) |
| `tests/QrCode.browser.test.ts` | que la pantalla se lee como su valor, con acentos y otras escrituras; el QR oscuro sobre blanco en los dos modos y en alto contraste, sus dos tamaños y su nombre para un lector de pantalla |
