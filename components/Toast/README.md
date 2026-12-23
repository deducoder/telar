# Toast

Aviso breve que confirma lo que la persona acaba de hacer y se va solo a los 4 s, sin acción. Nace de su ícono y se abre hacia su texto; al irse solo se cierra en su ícono y se desvanece, y al deslizarlo hacia arriba se encoge completo y se desvanece.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `toast` | `Message \| null` | obligatorio | un objeto con `id`, `text` y `tone`: `success`, `info`, `warning` o `danger`. `ok` y `error` son los nombres de antes de success y danger: se ven igual, avisan una vez en desarrollo y se quitan en v0.16.0 |

## Events

| Evento | Firma |
|---|---|
| `ondismiss` | `(id: Message['id']) => void` |

## Internal pieces

- `shared/deprecated`: avisa una vez, solo en desarrollo, de los nombres que se quitan en la versión siguiente
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: lee las duraciones y los tokens de movimiento
- `shared/status`: guarda el símbolo de success, warning y danger, el mismo del badge de hecho, requiere atención y falló
- `toast-drag`: decide si un toast arrastrado se va o regresa, cómo se dibuja cerrado hacia su ícono y cómo se encoge al deslizarlo

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Toast.svelte.test.ts` | los tonos, el aviso de los nombres que se quitan, que no tiene botón y dura 4 s siempre, la pausa y el reemplazo (jsdom) |
| `tests/toast-drag.test.ts` | cuándo se va un toast arrastrado, cómo se cierra hacia su ícono y cómo se encoge |
| `tests/Toast.browser.test.ts` | su ancho, el de su texto y centrado, hasta la pantalla menos 16 de cada lado (432 en escritorio), su lugar en reposo (a 40 del área segura en una app instalada y a 16 en el navegador), su línea de 1 px sin nada que suba hacia la barra de estado (en sus cuatro tonos y en claro y oscuro) y su nivel entre las capas |
| `tests/Toast.motion.browser.test.ts` | que nace de su ícono, se cierra en él al irse, se encoge al deslizarlo hacia arriba, su movimiento al soltarlo y que nada alrededor se mueve |
| `tests/Toast.touch.browser.test.ts` | los gestos con el dedo |
| `tests/Toast.drag.browser.test.ts` | que no sea fijo mientras el dedo lo tiene, en el mismo punto de la pantalla |
