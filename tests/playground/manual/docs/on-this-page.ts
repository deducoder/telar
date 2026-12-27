import type { Docs } from './types';

/** The page of OnThisPage, a piece of the board 10 Docs: the variant with progress is not on the canvas, so this is its source. */
export const docs: Docs = {
	sections: [
		{
			id: "progress-bar",
			level: 2,
			title: "Bar with progress",
			components: ["OnThisPage"],
			blocks: [
				{ type: 'text', text: "La sección en pantalla, su posición entre el total y el avance, pegada bajo la barra de arriba." },
				{ type: 'rules', items: [
					"<b>El avance pide la posición.</b> Se elige con <code>progress</code> y necesita <code>position</code>.",
					"<b>No es un botón.</b> Solo dice dónde va la página: no abre lista ni hoja y no lleva flechas; las secciones se eligen en el riel o en la fila.",
					"<b>También dice la ruta.</b> Con <code>breadcrumbs</code>, los niveles de la página, <code>breadcrumbsLabel</code>, el nombre de esa ruta para un lector de pantalla, y <code>title</code>, el <code>id</code> de su título, la barra dice la ruta antes de la posición cuando el título pasa bajo la barra de arriba, como en este manual.",
					"<b>Enlaces solo en pantalla ancha.</b> Desde 1024 cada nivel de arriba es un enlace; en un teléfono la ruta es texto."
				] },
				{ type: 'demo', id: "bar", piece: "OnThisPage", flush: true, caption: "Desplaza el recuadro: la barra dice en qué sección vas." },
			]
		},
		{
			id: "pills",
			level: 2,
			title: "Pills",
			blocks: [
				{ type: 'text', text: "La forma de «En esta página» para el teléfono, en una página larga con secciones: una fila de pastillas que se queda pegada arriba, marca sola la sección que llega arriba y lleva a la que se toca." },
				{ type: 'rules', items: [
					"<b>La marcada siempre se ve.</b> La fila se desliza de lado hasta que la pastilla marcada se ve.",
					"<b>Una subsección no tiene pastilla.</b> Se elige con <code>pills</code>; una sección dentro de otra no tiene pastilla y marca la de la sección en la que está.",
					"<b>También sin JavaScript.</b> Sin JavaScript ninguna se marca y cada una lleva a su sección."
				] },
				{ type: 'demo', id: "pills", piece: "OnThisPage", flush: true, caption: "Desplaza el recuadro o toca una pastilla." },
			]
		},
		{
			id: "contents",
			level: 2,
			title: "Contents",
			components: ["Contents"],
			blocks: [
				{ type: 'text', text: "La lista de contenido de un sitio de documentación, ayuda o legales largos, junto a la página: <code>Contents</code> con la pieza <code>t-contents</code>." },
				{ type: 'rules', items: [
					"<b>No compite con la lectura.</b> No lleva caja, para no competir con lo que se lee.",
					"<b>Todos los grupos de un vistazo.</b> El nombre de una sección queda fijo y cada uno de sus grupos es una fila que se abre y se cierra. Una sección cuyos grupos no tienen nombre se pliega ella misma.",
					"<b>La página abierta se marca.</b> La página abierta va en un bloque del acento y solo su grupo está abierto.",
					"<b>El nombre lleva, la flecha pliega.</b> Una sección con su propia página lleva a ella con su nombre y se pliega con su flecha.",
					"<b>No es para una app.</b> No es la navegación de una app: para eso está la navegación lateral de Desktop."
				] },
				{ type: 'demo', id: "contents", piece: "Contents", caption: "Abre un grupo de Guías, pliega Referencia o abre Instalar con su flecha." },
			]
		},
		{
			id: "rail-and-row",
			level: 2,
			title: "Rail and row",
			blocks: [
				{ type: 'text', text: "Sin <code>progress</code> es el riel de las pantallas anchas. Con <code>compact</code> es una fila que dice la sección y abre la lista: en una hoja en un teléfono y en un diálogo en una tableta o una computadora." },
				{ type: 'rules', items: [
					"<b>El riel, a la derecha.</b> Este manual lo muestra desde 1024, con la barra de <code>progress</code> en la columna de la página."
				] },
			]
		},
	],
	which: { head: ["Necesidad", "Uso"], rows: [["Una columna libre junto a la página", "El riel, sin más opciones"], ["Decir en qué sección va la página, en cualquier tamaño", "La barra: progress"], ["Una pantalla angosta donde la lista se consulta poco", "La fila: compact"], ["Un teléfono con una página larga de pocas secciones que se recorren de lado", "Las pastillas: pills"], ["Las páginas de todo el sitio, junto a la página", "La lista de contenido: Contents"]] },
	rules: [
		"<b>Sale sola de la página.</b> La lista sale de los encabezados de la página, nunca se escribe a mano. Las subsecciones también cuentan en la posición y en el avance.",
		"<b>La barra la pega el producto.</b> La barra no se queda fija por sí sola: el producto la pega bajo su barra superior con <code>position: sticky</code> y da a cada encabezado un <code>scroll-margin-top</code> que sume las dos alturas.",
		"<b>Las pastillas se pegan solas.</b> Las pastillas sí se quedan arriba solas, en <code>top: 0</code>: el producto pone la fila en el flujo de la página, no dentro de otra caja, y las secciones después de ella.",
		"<b>El título queda a la vista.</b> Al elegir una pastilla, el título de su sección queda justo debajo de la fila sin que el producto haga nada: lo que sigue a la fila ya lleva su <code>scroll-margin-top</code> de 56.",
		"<b>Con barra superior, ajústala.</b> Solo si tiene una barra superior, el producto ajusta <code>top</code> y da a cada encabezado un <code>scroll-margin-top</code> que sume lo que queda encima.",
		"<b>Al cerrar, regresa el foco.</b> La lista de la fila se cierra al elegir una sección, con su botón de cerrar o con Escape, y el foco vuelve a la fila.",
		"<b>Un nombre largo pasa a dos líneas.</b> No se corta.",
		"<b>Sin secciones, no hay barra.</b> Con una sola sección queda solo su nombre; sin secciones, la barra no se dibuja.",
		"<b>Una forma por pantalla.</b> La barra puede ir junto al riel, que es donde se eligen las secciones; fuera de eso, una variante por pantalla: riel, fila, barra o pastillas, nunca dos a la vez.",
		"<b>Más alta en el teléfono.</b> La lista de contenido va junto a la página en una columna que se desplaza, o en una hoja en el teléfono, donde sus filas miden 44; junto a la página miden 36.",
		"<b>Una sola sección abierta a la vez.</b> Abrir una cierra la otra."
	]
};
