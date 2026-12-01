# WalletButton

Enlace con el botón oficial de Google para agregar una tarjeta a Google Wallet.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `href` | `string` | obligatorio | |
| `label` | `string` | obligatorio | |
| `images` | `Record<string, Image>` | obligatorio | |
| `language` | `string` | obligatorio | |
| `enabled` | `boolean` | `true` | |
| `hold` | `'menu' \| 'none'` | | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/WalletButton.svelte.test.ts` | el enlace, la imagen por tema e idioma y el estado apagado (jsdom) |
| `tests/WalletButton.browser.test.ts` | sus medidas y su posición |
