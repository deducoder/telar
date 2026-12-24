# QrCode

Un texto o un enlace como un QR, para escanearlo con cualquier cámara. Solo dibuja el QR, en el navegador y sin red: el código escrito, el botón de copiar y los sellos van aparte.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | obligatorio | el texto o el enlace que lee la cámara, también con acentos |
| `label` | `string` | obligatorio | lo que oye un lector de pantalla: a dónde lleva el QR o para qué es |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/QrCode.svelte.test.ts` | que solo dibuja el QR (jsdom) |
| `tests/QrCode.browser.test.ts` | que la pantalla se lee como su valor, con acentos y otras escrituras; el QR oscuro sobre blanco en los dos modos y en alto contraste, y su nombre para un lector de pantalla |
