# Toast

Aviso breve que confirma lo que la persona acaba de hacer y se va solo a los 4 s, sin acción.

## Import

```js
import Toast from "@deducoder/telar/components/Toast.svelte";
```

## Use

```svelte
<Toast {toast} ondismiss={() => (toast = null)} />
<Button onclick={() => (toast = { id: Date.now(), tone: "success", text: "Cambios guardados" })}>Guardar</Button>
```

El texto es del producto: el `text` de `toast`. Solo confirma lo que la persona acaba de hacer: no lleva acción. Lo que se quita de una lista se deshace en su lugar, con `RemovedPlace`.

El producto tiene un solo `toast` a la vez, o `null`. Se cierra solo a los 4 s, siempre, y se pausa con el puntero encima.

### Look and place

Es una píldora de 48 de alto, del ancho de su texto y centrada, sobre la superficie elevada con su línea de 1; el tono va en el ícono y en la letra.

Va arriba, a 16 del área segura; en una app instalada en la pantalla de inicio (`display-mode: standalone`, o `navigator.standalone` en un iPhone, con o sin manifest), a 40, fuera de la franja que iOS desenfoca arriba de la página, bajo la barra de estado.

### Motion

Nace de su ícono y se abre hacia su texto; al irse solo se cierra en su ícono y se desvanece, y al deslizarlo hacia arriba se aclara y se desvanece, sin encogerse.

### Hold

En el teléfono se maneja con el dedo. Mantener presionado el toast detiene su tiempo y muestra el estado presionado (`is-held`); al soltarlo vuelve a contar lo que le quedaba, con un mínimo de 2 s.

En escritorio no hay gestos con el mouse: se detiene con el puntero encima, como siempre.

### Swipe up

Deslizarlo hacia arriba lo quita: el gesto empieza tras 8 px de movimiento, así que un toque con un poco de temblor solo lo detiene. Luego sube la mitad de lo que sube el dedo y hacia abajo se resiste (avanza un tercio, 12 px como máximo).

Se quita si sube 32 px o si se suelta a más de 0.5 px/ms hacia arriba: sube 8 más y se desvanece acelerando, en `--motion-base` con `--ease-in`; mientras sube no se encoge, ni su texto: solo se aclara, hasta 50 % cuando el dedo subió 96. Quitarlo con el gesto llama a `ondismiss`, igual que dejar que se acabe el tiempo.

Si no llega, regresa a su lugar con `--spring`, y lo que se aclaró vuelve aparte, con `--ease-out` y sin rebote, y vuelve a contar, con un mínimo de 2 s; se puede volver a tomar mientras regresa.

### Reduced motion

Con movimiento reducido sigue al dedo, porque lo mueve la persona. Al quitarse solo se desvanece donde se soltó, con `--motion-exit` y `--ease-exit` (120 ms), y al regresar no rebota.

### Status bar of an iPhone

Mientras el dedo lo tiene, regresa o se va, el toast no es `position:fixed`: queda en el mismo punto de la pantalla, colocado en lo que lo contiene (la página o una caja del producto), y vuelve a ser fijo al quedar en su lugar. Así Safari del iPhone no pinta su barra de estado con el color del toast al llegar arriba.

### Screen readers

El gesto es un atajo: el lector de pantalla lo anuncia con `role="status"` (`alert` si es de error), y como no tiene nada que tocar, el foco no pasa por él.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `toast` | `Message \| null` | obligatorio | el aviso a la vista, o `null` si no hay: un objeto con `id`, distinto en cada aviso, `text` y `tone`: `success`, `info`, `warning` o `danger` |

## Events

| Event | Signature | Description |
|---|---|---|
| `ondismiss` | `(id: Message['id']) => void` | cuando se acaba su tiempo o la persona lo desliza hacia arriba; recibe el `id` del toast, y ahí el producto lo quita |

## Deprecated

Los nombres de antes de dos tonos, que van en el `tone` de `toast`. Mientras tanto se ven igual y avisan una vez en desarrollo.

| Name | Use instead | Removed in |
|---|---|---|
| `tone="ok"` | `success`, o sea `tone: 'success'` en el mensaje | v0.16.0 |
| `tone="error"` | `danger`, o sea `tone: 'danger'` en el mensaje | v0.16.0 |

## Internal pieces

- `shared/deprecated`: avisa una vez, solo en desarrollo, de los nombres que se quitan en la versión siguiente
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: lee las duraciones y los tokens de movimiento
- `shared/status`: guarda el símbolo de success, warning y danger, el mismo del badge de hecho, requiere atención y falló
- `toast-drag`: decide si un toast arrastrado se va o regresa, cómo se dibuja cerrado hacia su ícono y cuánto se aclara al deslizarlo

## Tests

| File | Description |
|---|---|
| `tests/Toast.svelte.test.ts` | los tonos, el aviso de los nombres que se quitan, que no tiene botón y dura 4 s siempre, la pausa y el reemplazo (jsdom) |
| `tests/toast-drag.test.ts` | cuándo se va un toast arrastrado, cómo se cierra hacia su ícono y cuánto se aclara |
| `tests/Toast.browser.test.ts` | su ancho, el de su texto y centrado, hasta la pantalla menos 16 de cada lado (432 en escritorio), su lugar en reposo (a 40 del área segura en una app instalada y a 16 en el navegador), su línea de 1 px sin nada que suba hacia la barra de estado (en sus cuatro tonos y en claro y oscuro) y su nivel entre las capas |
| `tests/Toast.motion.browser.test.ts` | que nace de su ícono, se cierra en él al irse, se aclara sin encogerse al deslizarlo hacia arriba, su movimiento al soltarlo y que nada alrededor se mueve |
| `tests/Toast.touch.browser.test.ts` | los gestos con el dedo |
| `tests/Toast.drag.browser.test.ts` | que no sea fijo mientras el dedo lo tiene, en el mismo punto de la pantalla |
