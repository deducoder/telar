# CopyButton

Botón que copia un texto con un toque y dice si se copió.

Además acepta los atributos de `<button>`, menos `class`, `disabled`, `children`, `value`, `onclick`, `oncopy`, `aria-label`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | obligatorio | el texto que se copia |
| `label` | `string` | obligatorio | lo que dice el botón y el nombre que oye un lector de pantalla |
| `copiedLabel` | `string` | `'Copiado'` | lo que dice durante 2 segundos después de copiar |
| `errorLabel` | `string` | `'No se copió'` | lo que dice durante 2 segundos cuando no pudo copiar, o cuando `value` está vacío |
| `iconOnly` | `boolean` | `false` | solo el ícono, junto a lo que copia: `label` y lo que responde se oyen, no se ven |
| `variant` | `'primary' \| 'tonal' \| 'secondary' \| 'text'` | `'tonal'`; con `iconOnly`, `'text'` | |
| `small` | `boolean` | `false` | el de texto mide 40; el de solo ícono siempre mide 44 |

## Events

| Evento | Firma |
|---|---|
| `oncopy` | `(value: string) => void` |
| `oncopyerror` | `(value: string) => void` |

Corre uno de los dos por cada toque, también si el botón ya no está cuando el navegador contesta.

## Internal pieces

- `Button`: dibuja el botón con su jerarquía y su tamaño
- `shared/clipboard`: copia un texto con el portapapeles y, si el navegador no lo deja, con el comando viejo
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CopyButton.svelte.test.ts` | qué copia y con qué botón, qué dice después y por cuánto tiempo, y lo que oye un lector de pantalla (jsdom) |
| `tests/CopyButton.browser.test.ts` | que el texto queda en el portapapeles, también sin él y dentro de un diálogo; que un ícono sale antes de que entre el otro y el texto solo se desvanece; que el ancho no cambia; que en el pie de una tarjeta y al final de una hoja ocupa lo mismo que un botón, y el tamaño del botón de solo ícono |
