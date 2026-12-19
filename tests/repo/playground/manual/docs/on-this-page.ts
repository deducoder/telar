import type { Docs } from './types';

/** The page of OnThisPage, a piece of the board 10 Docs: the variant with progress is not on the canvas, so this is its source. */
export const docs: Docs = {
	import: "import OnThisPage from 'telar/components/OnThisPage.svelte';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "progress-bar",
			level: 2,
			title: "Bar with progress",
			blocks: [
				{ type: 'text', text: "La sección en pantalla, su posición entre el total y el avance, pegada bajo la barra de arriba. Se elige con <code>progress</code> y necesita <code>position</code>. En el teléfono toda la barra es un solo botón, sin flechas, que abre las secciones en una hoja. Con <code>rail</code>, junto al riel que ya las lista, el nombre no abre nada y quedan las flechas a la anterior y a la siguiente, nombradas con <code>previousLabel</code> y <code>nextLabel</code>. Con <code>where</code>, las migas de la página, y <code>title</code>, el <code>id</code> de su título, la barra dice las migas antes de la posición cuando el título pasa bajo la barra de arriba, como en este manual." },
				{ type: 'demo', id: "bar", piece: "OnThisPage", flush: true, caption: "Desplaza el recuadro o toca la barra para elegir una sección." },
			]
		},
		{
			id: "pills",
			level: 2,
			title: "Pills",
			blocks: [
				{ type: 'text', text: "La forma de «En esta página» para el teléfono, en una página larga con secciones: una fila de pastillas que se queda pegada arriba, marca sola la sección que llega arriba y lleva a la que se toca. La fila se desliza de lado hasta que la pastilla marcada se ve. Se elige con <code>pills</code>; una sección dentro de otra no tiene pastilla y marca la de la sección en la que está. Sin JavaScript ninguna se marca y cada una lleva a su sección." },
				{ type: 'demo', id: "pills", piece: "OnThisPage", flush: true, caption: "Desplaza el recuadro o toca una pastilla." },
			]
		},
		{
			id: "contents",
			level: 2,
			title: "Contents",
			blocks: [
				{ type: 'text', text: "La lista de contenido de un sitio de documentación, ayuda o legales largos, junto a la página: <code>Contents</code> con la pieza <code>t-contents</code>. No lleva caja, para no competir con lo que se lee. Cada sección pliega sus páginas, que cuelgan de una línea guía bajo la etiqueta de su familia, y sus encabezados siguen a la vista mientras la lista se desplaza. La página abierta va en una píldora del acento y su sección está abierta. Una sección con su propia página lleva a ella con su nombre y se pliega con su flecha. No es la navegación de una app: para eso está la navegación lateral de Desktop." },
				{ type: 'demo', id: "contents", piece: "Contents", caption: "Desplaza la lista, pliega una sección o abre Instalar con su flecha." },
			]
		},
		{
			id: "drawer",
			level: 2,
			title: "Drawer",
			blocks: [
				{ type: 'text', text: "En el teléfono la lista de contenido va detrás de la página: <code>Drawer</code>. El botón de menú hace a un lado la página entera, con su barra de arriba, como se estaba leyendo, y deja 64 de ella a la vista con las esquinas de un bloque y su sombra, sin velo. Así no se confunde con la hoja de las secciones de la barra. Mientras está abierto la página no responde ni se desplaza; se cierra tocando su orilla, con Escape o al elegir una página. Cerrado, la página es la página: la barra de Safari se ve igual que sin cajón. Abre el menú de este manual en un teléfono para verlo: ocupa toda la pantalla, así que no cabe en un recuadro." },
			]
		},
		{
			id: "rail-and-row",
			level: 2,
			title: "Rail and row",
			blocks: [
				{ type: 'text', text: "Sin <code>progress</code> es el riel de las pantallas anchas: este manual lo muestra a la derecha desde 1024, con la barra de <code>progress</code> y <code>rail</code> en la columna de la página. Con <code>compact</code> es una fila que dice la sección y abre la lista en una hoja." },
			]
		},
	],
	which: { head: ["Necesidad", "Uso"], rows: [["Una columna libre junto a la página", "El riel, sin más opciones"], ["Una pantalla angosta donde importa avanzar de sección en sección", "La barra: progress"], ["Una pantalla angosta donde la lista se consulta poco", "La fila: compact"], ["Un teléfono con una página larga de pocas secciones que se recorren de lado", "Las pastillas: pills"], ["Las páginas de todo el sitio, junto a la página", "La lista de contenido: Contents"], ["Las páginas de todo el sitio, en un teléfono", "Contents detrás de la página: Drawer"]] },
	rules: [
		"La lista sale de los encabezados de la página, nunca se escribe a mano. Las subsecciones también cuentan en la posición y en el avance.",
		"La barra no se queda fija por sí sola: el producto la pega bajo su barra superior con <code>position: sticky</code> y da a cada encabezado un <code>scroll-margin-top</code> que sume las dos alturas.",
		"Las pastillas sí se quedan arriba solas, en <code>top: 0</code>: el producto pone la fila en el flujo de la página, no dentro de otra caja, y las secciones después de ella. Al elegir una pastilla, el título de su sección queda justo debajo de la fila sin que el producto haga nada: lo que sigue a la fila ya lleva su <code>scroll-margin-top</code> de 60. Solo si tiene una barra superior, el producto ajusta <code>top</code> y da a cada encabezado un <code>scroll-margin-top</code> que sume lo que queda encima.",
		"Junto al riel, en la primera sección la flecha de anterior está deshabilitada, y en la última la de siguiente.",
		"La hoja se cierra al elegir una sección, con su botón de cerrar o con Escape, y el foco vuelve a la barra.",
		"Un nombre largo pasa a dos líneas y no se corta.",
		"Con una sola sección queda solo su nombre; sin secciones, la barra no se dibuja.",
		"Una variante por pantalla: riel, fila, barra o pastillas, nunca dos a la vez.",
		"La lista de contenido va junto a la página en una columna que se desplaza, o detrás de la página en el teléfono (<code>Drawer</code>), donde sus filas miden 44; junto a la página miden 36.",
		"El cajón no se abre deslizando desde la orilla de la pantalla, y una app con barra de pestañas sigue navegando con ella.",
		"Una sola sección abierta a la vez: abrir una cierra la otra."
	]
};
