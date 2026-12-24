# WalletButton

Enlace con el botón oficial de Google para agregar una tarjeta a Google Wallet. Deprecado: se quita en v0.16.0 y nada lo reemplaza.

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
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/WalletButton.svelte.test.ts` | el enlace, la imagen por tema e idioma y el estado apagado, y el aviso de que se quita (jsdom) |
| `tests/WalletButton.browser.test.ts` | sus medidas y su posición |
