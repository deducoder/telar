# LinkSelector

Selector de enlaces con su indicador incluido, para cambiar entre páginas.

## Import

```js
import LinkSelector from "@deducoder/telar/components/LinkSelector.svelte";
```

## Use

```svelte
<LinkSelector
	label="Secciones"
	current={0}
	links={[
		{ href: '/uno', label: 'Sección uno' },
		{ href: '/dos', label: 'Sección dos' }
	]}
/>
```

Textos del producto: `label` y el `label` de cada enlace en `links`.

Un control segmentado hecho de enlaces, para cambiar entre páginas hermanas sin escribir CSS. Dos enlaces pueden llevar a la misma dirección.

Si sus textos no caben, como en un teléfono de 320 px, cada texto se lee completo en una línea, el selector se desplaza de lado y el enlace marcado queda a la vista. Un producto que usa solo las clases envuelve el `t-seg` en un `<nav class="t-seg-scroll">`.

### Taps

Tocar el enlace marcado en su propia página (la misma ruta y la misma query; el hash no cuenta) sube al inicio (el de `scroller`, si el producto lo da); tocarlo desde una página por debajo de la suya vuelve a la página del enlace.

Con una tecla modificadora o con otro botón, el clic se deja al navegador: abre el enlace en otra pestaña y no se recuerda.

### Indicator

Cada página crea su propio selector y aun así, al elegir otro enlace con un toque o un clic simple, el indicador de la página nueva se desliza desde el enlace de la página anterior: el selector guarda en la sesión el enlace que deja. El deslizamiento entre páginas es el de la navegación del router del producto, dentro del mismo documento.

Con una carga completa que dibuja el servidor, el indicador ya viene pintado en su lugar y ahí se queda. Si se llega desde una página sin selector o se abre la página directamente, también aparece ya en su lugar.

Un selector que sigue en pantalla mientras cambia la página (un layout que lo conserva) desliza su indicador él mismo y olvida lo que había guardado. El indicador no lleva `view-transition-name`, así que con las transiciones entre páginas del navegador no se queda sobre una página sin selector.

### Without JavaScript

La página la dibuja el servidor y su enlace ya sale marcado. Cada enlace sigue llevando a su página.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `links` | `Link[]` | obligatorio | cada enlace lleva `href` y `label` |
| `current` | `number` | | el índice del enlace de la página que se ve: ese enlace lleva `aria-current="page"` y el indicador está sobre él. Sin `current`, en una página que no es de ninguno de sus enlaces, no hay indicador |
| `label` | `string` | obligatorio | el nombre del selector para un lector de pantalla, como «Secciones»; no se ve |
| `scroller` | `HTMLElement` | | el elemento que desplaza el contenido y que sube al tocar el enlace marcado; sin él, la ventana |
| `replace` | `boolean` | `false` | con `replace`, para las vistas de una misma página (como el formato de un código), elegir otra no suma un paso al historial y regresar sale de la página: cada enlace lleva `data-sveltekit-replacestate` para el router del producto y, si ningún router toma el clic, el selector abre la página con `location.replace` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/travel`: hacia dónde viaja la marca, para que su borde de adelante salga primero

## Tests

| File | Description |
|---|---|
| `tests/LinkSelector.svelte.test.ts` | los enlaces, el marcado de la página que se ve, su indicador, qué pasa al tocar el enlace marcado y que con una tecla el navegador abre el enlace en otra parte, también con `replace` (jsdom) |
| `tests/LinkSelector.server.test.ts` | sin JavaScript, el enlace de la página ya sale marcado con su indicador, y con `replace` cada enlace conserva su `href` |
| `tests/LinkSelector.browser.test.ts` | en un teléfono de 320 px, los textos completos, el desplazamiento de lado y el indicador sobre el enlace marcado a la vista |
| `tests/LinkSelector.pages.browser.test.ts` | entre páginas: el indicador se desliza desde el enlace anterior, o aparece en su lugar al abrir directo o al llegar de una página sin selector, y no se queda sobre una página sin él; con `replace`, elegir otra página no suma un paso al historial |
| `tests/LinkSelector.hydrate.svelte.test.ts` | al hidratar lo que dibujó el servidor, el indicador se queda en su lugar y se olvida el enlace de la página anterior (jsdom) |
