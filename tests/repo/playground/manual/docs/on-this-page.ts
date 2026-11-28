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
				{ type: 'text', text: "Para un teléfono: la sección en pantalla, su posición entre el total y el avance. Las flechas van a la anterior y a la siguiente; tocar el nombre abre la lista ahí mismo, sin hoja. Se elige con <code>progress</code> y necesita <code>position</code>, <code>previousLabel</code> y <code>nextLabel</code>." },
				{ type: 'demo', id: "bar", piece: "OnThisPage", flush: true, caption: "Desplaza el recuadro, usa las flechas o toca el nombre." },
			]
		},
		{
			id: "rail-and-row",
			level: 2,
			title: "Rail and row",
			blocks: [
				{ type: 'text', text: "Sin <code>progress</code> es el riel de las pantallas anchas: este manual lo muestra a la derecha desde 1024. Con <code>compact</code> es una fila que dice la sección y abre la lista en una hoja." },
			]
		},
	],
	which: { head: ["Necesidad", "Uso"], rows: [["Una columna libre junto a la página", "El riel, sin más opciones"], ["Una pantalla angosta donde importa avanzar de sección en sección", "La barra: progress"], ["Una pantalla angosta donde la lista se consulta poco", "La fila: compact"]] },
	rules: [
		"La lista sale de los encabezados de la página, nunca se escribe a mano. Las subsecciones también cuentan en la posición y en el avance.",
		"La barra no se queda fija por sí sola: el producto la pega bajo su barra superior con <code>position: sticky</code> y da a cada encabezado un <code>scroll-margin-top</code> que sume las dos alturas.",
		"En la primera sección la flecha de anterior está deshabilitada, y en la última la de siguiente.",
		"La lista se cierra al elegir, al tocar otra vez el nombre, al tocar fuera o con Escape.",
		"Un nombre largo pasa a dos líneas y no se corta.",
		"Con una sola sección queda solo su nombre; sin secciones, la barra no se dibuja.",
		"Una variante por pantalla: riel, fila o barra, nunca dos a la vez."
	]
};
