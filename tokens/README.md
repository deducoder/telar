# tokens

Los colores, las letras, los espacios y los tiempos de Telar. `npm run build` los toma de `tokens/tokens.json` y los escribe en `dist/tokens.css`.

## Accent, type pair and mode

Todo vive bajo un elemento con la clase `telar`, que lleva tres atributos:

```html
<body class="telar" data-accent="jade" data-theme="dark">
  <main class="telar" data-accent="jade" data-type="outfit" data-theme="dark">…</main>
```

- `data-accent`: el acento del cliente, que aplica en todo el producto, público e interno. Valores: `anil`, `encino`, `teja`, `jade`, `cacao`, `grana`, `ciruela`, `ambar`, `lana`. Sin `data-accent` se usa Añil.
- `data-type`: el par tipográfico del cliente, solo en su contenido (página pública, documentos): ponlo en el contenedor de ese contenido, no en la raíz, para que la interfaz interna conserve el par base. Ese contenedor lleva la clase `telar` y repite `data-accent`, porque cada `.telar` vuelve a los valores por defecto; el modo no hace falta repetirlo, lo toma del ancestro. Valores: `fraunces`, `playfair`, `bitter`, `outfit`, `nunito`. Sin `data-type` se usa Sobria (IBM Plex).
- `data-theme`: `light` o `dark`. Un `.telar` sin `data-theme` toma el modo del ancestro más cercano que lo tenga (un `.telar` o cualquier otro elemento, como `html`) y, si ninguno lo tiene, sigue al sistema con `prefers-color-scheme`. Con `data-theme` propio usa su modo. Solo se distingue un nivel de un claro dentro de un oscuro.

Los tres cambian solo variables, así que se pueden alternar en caliente desde JavaScript sobre el mismo elemento.

Todos los componentes se pueden usar con los tres atributos de la raíz (`data-accent`, `data-type` y `data-theme`), y son útiles dentro de `Theme`.
