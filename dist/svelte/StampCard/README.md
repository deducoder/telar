# StampCard

Tarjeta de recompensa sin código: una caja con su título, su línea de avance y sus sellos, para leer cómo va una tarjeta, o cómo será antes de tenerla, donde no hay nada que escanear. La misma caja que `CodeDisplay` dibuja con el QR y el código debajo. Deprecado: se quita en v0.16.0 y nada lo reemplaza. Mientras tanto funciona igual.

## Import

```js
import StampCard from "telar/components/StampCard.svelte";
```

## Use

Textos del producto: `title`, `progress`, `stamps.label` y `logo.alt`.

Una sola caja sobre `--surface-alt` con el título, la línea de avance y los sellos, igual que la de `CodeDisplay` con `title`, sin QR, sin código y sin botón de copiar; la caja cierra a 24 de los sellos. Donde la persona muestra su código para que se lo escaneen, va `CodeDisplay` con `title`, no las dos piezas juntas.

Con `logo` (`{ src, alt }`), el logotipo del negocio va arriba del título, centrado, en un círculo de 48 que llena (`t-code-logo`): lo que sobra se recorta y, donde es transparente, se ve el fondo de la página (`--surface`), así el círculo se lee sobre la tarjeta. A 24 del borde de arriba y a 12 del título. Sin `logo`, la tarjeta va igual.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `progress` | `string` | | la línea de avance bajo el título, como «4 de 10 · te faltan 6» |
| `paused` | `boolean` | `false` | la tarjeta está en pausa: la línea de avance lo dice en el color del texto |
| `stamps` | `{ total: number; earned: number; label: string }` | | lleva `total`, `earned` y `label`: `total` cuenta el último sello, que es el regalo; `label` es lo que oye un lector de pantalla por todo el grupo |
| `logo` | `{ src: string; alt: string }` | | el logotipo del negocio, arriba del título en un círculo de 48 que llena; `alt` es el nombre del negocio para un lector de pantalla |

## Snippets

| Snippet | |
|---|---|
| `children` | opcional; lo que va bajo los sellos dentro de la misma caja |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/StampCard.svelte.test.ts` | la caja con su título, su avance y sus sellos, sin QR, código ni botón; el nombre del grupo de sellos; los sellos sin ganar con el regalo al final, la pausa, y el logotipo antes del título con su nombre, y el aviso de que se quita (jsdom) |
| `tests/StampCard.browser.test.ts` | que el título, el avance y cada sello se dibujan igual que en la tarjeta con código, que la caja cierra a 24 de los sellos, la pausa, los sellos sin ganar y el logotipo: 48, centrado, a 24 de arriba y 12 del título, llenando su círculo sobre el fondo de la página |
