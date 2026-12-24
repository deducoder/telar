# Steps

Los pasos de un proceso que avanza solo, cada uno con el símbolo y el tono de su estado.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `steps` | `{ name: string; detail?: string; status: Status }[]` | obligatorio | |
| `layout` | `'vertical' \| 'horizontal'` | `'vertical'` | en horizontal, un solo paso se dibuja como vertical |
| `label` | `string` | | de qué son los pasos, para un lector de pantalla, si no hay un título junto que lo diga |
| `statusLabels` | `Partial<Record<Status, string>>` | hecho, en curso, pendiente, programado, en pausa, con error, con aviso y deshabilitado | las palabras de cada estado, que se leen después del nombre del paso |
| `heldLabel` | `string` | `'En pausa'` | el detalle de los pasos que faltan mientras otro detiene el proceso |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/status`: guarda los ocho estados con su tono y su trazado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Steps.svelte.test.ts` | el símbolo y el tono de cada paso según los estados de todos, cuál es el actual, cómo se detiene y se reanuda todo el proceso, y su nombre, su estado en palabras y su detalle (jsdom) |
| `tests/Steps.browser.test.ts` | el tamaño y el color de los símbolos, los nombres y la línea, y en horizontal la barra y el lugar del símbolo junto a su nombre |
