# Meter

Cuánto hay de un total, como el espacio que se ha usado. No termina: lleno es un límite, no un éxito.

## Import

```js
import Meter from "@deducoder/telar/components/Meter.svelte";
```

## Use

```svelte
<Meter label="Espacio usado" value={32} max={50} valueLabel="32 de 50" />
```

Textos del producto: `label` y `valueLabel`.

Cuánto hay (`value`) de un total (`max`), con el mismo dibujo de `t-meter`. No termina: cuando se llena llegó a un límite, así que su barra conserva el acento y nunca va en verde; su número sale más fuerte. Lo que avanza hacia un final es un `Progress`.

Varios juntos van dentro de un `t-meters`. Un lector de pantalla lo oye como un medidor, con su nombre y su `valueLabel`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | qué se mide |
| `value` | `number` | obligatorio | cuánto hay |
| `max` | `number` | obligatorio | de cuánto. Si no es un número mayor que 0 cuenta como 0, y la barra queda vacía |
| `valueLabel` | `string` | obligatorio | cuánto hay, como se lee: «32 de 50». Sale tal como lo escribe el producto |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Meter.svelte.test.ts` | su nombre, su valor como lo escribe el producto y su barra; cómo se lo dice a un lector de pantalla; cuándo está lleno; que queda vacío con un total que no es un número mayor que 0, y que la barra no se sale con un valor fuera de lugar (jsdom) |
| `tests/Meter.browser.test.ts` | que se dibuja igual que `t-meter` escrito a mano, suelto y en `t-meters`; que lleno conserva el acento, y que se oye una sola vez, como un medidor |
