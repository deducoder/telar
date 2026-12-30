# CopyButton

Botón que copia un texto con un toque y dice si se copió.

Además acepta los atributos de `<button>`, menos `class`, `disabled`, `children`, `value`, `onclick`, `oncopy`, `aria-label`.

## Import

```js
import CopyButton from "@deducoder/telar/components/CopyButton.svelte";
```

## Use

```svelte
<CopyButton value={link} label="Copiar enlace" />
```

Textos del producto: `label`.

Al copiar, el ícono pasa a una palomita y, si no pudo, a un tache; un lector de pantalla oye la respuesta. Después vuelve solo, y copiar otra vez antes empieza los 2 s de nuevo. `oncopy` y `oncopyerror` avisan con el texto.

Un `value` vacío no se copia, para no borrar lo que la persona tenía en el portapapeles. Donde el navegador no da el portapapeles copia con la orden antigua, como `CodeBlock`.

Es un `Button` por fuera, de 48. En el de solo ícono, `label` dice qué copia ("Copiar correo") y la respuesta se ve en el ícono.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | obligatorio | el texto que se copia |
| `label` | `string` | obligatorio | lo que dice el botón, como "Copiar", y el nombre que oye un lector de pantalla |
| `copiedLabel` | `string` | `'Copiado'` | lo que dice durante 2 segundos después de copiar |
| `errorLabel` | `string` | `'No se copió'` | lo que dice durante 2 segundos cuando no pudo copiar, o cuando `value` está vacío |
| `iconOnly` | `boolean` | `false` | solo el ícono, junto a lo que copia: `label` y lo que responde se oyen, no se ven |
| `variant` | `'primary' \| 'tonal' \| 'secondary' \| 'text'` | `'tonal'`; con `iconOnly`, `'text'` | la jerarquía; `text` va sin relleno |
| `small` | `boolean` | `false` | mide 40, también el de solo ícono; en una computadora, 32 |

## Events

| Event | Signature | Description |
|---|---|---|
| `oncopy` | `(value: string) => void` | cuando el texto ya se copió; recibe ese texto |
| `oncopyerror` | `(value: string) => void` | cuando no se pudo copiar, o `value` está vacío; recibe el texto que no se copió |

Corre uno de los dos por cada toque, también si el botón ya no está cuando el navegador contesta.

## Internal pieces

- `Button`: dibuja el botón con su jerarquía y su tamaño
- `shared/clipboard`: copia un texto con el portapapeles y, si el navegador no lo deja, con el comando viejo
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/CopyButton.svelte.test.ts` | qué copia y con qué botón, qué dice después y por cuánto tiempo, y lo que oye un lector de pantalla (jsdom) |
| `tests/CopyButton.browser.test.ts` | que el texto queda en el portapapeles, también sin él y dentro de un diálogo; que un ícono sale antes de que entre el otro y el texto solo se desvanece; que el ancho no cambia; que en el pie de una tarjeta y al final de una hoja ocupa lo mismo que un botón, y el tamaño del botón de solo ícono |
