import type { Docs } from './types';

/** The page of ActionBar: what can be done with several things that are chosen, at the foot of their screen. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["ActionBar"],
			blocks: [
				{ type: 'text', text: "Desplaza las fotos: al bajar se encoge y deja ver más; al subir un poco, vuelve. Quita las dos elegidas y se va sola." },
				{ type: 'try', id: "try-action-bar", piece: "ActionBar" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Lo que hace en cada caso, junto a otras piezas." }]
		},
		{
			id: "in-a-screen-with-tabs",
			level: 3,
			title: "In a screen with tabs",
			blocks: [
				{ type: 'text', text: "Elige un documento: las pestañas se van y llega la barra, en el mismo lugar. Al terminar, regresan." },
				{ type: 'demo', id: "in-a-screen-with-tabs", piece: "ActionBar", flush: true },
			]
		},
		{
			id: "more-than-three",
			level: 3,
			title: "More than three",
			blocks: [
				{ type: 'text', text: "Quedan las dos primeras, y el botón de <code>moreLabel</code> abre las demás en un menú." },
				{ type: 'demo', id: "more-than-three", piece: "ActionBar", flush: true },
			]
		},
		{
			id: "ask-before-deleting",
			level: 3,
			title: "Ask before deleting",
			blocks: [
				{ type: 'text', text: "Lo que no se puede deshacer pregunta antes con <code>Dialog</code>. Al cerrarlo, el foco regresa a la barra o, si ya no está, a la lista." },
				{ type: 'demo', id: "ask-before-deleting", piece: "ActionBar", flush: true },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Su tamaño lo decide sola con el desplazamiento. En los dos están todas las acciones, con su nombre." },
				{ type: 'state-table', id: "try-action-bar", piece: "ActionBar" }
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Varias acciones sobre lo elegido", "ActionBar"], ["La acción principal de una pantalla", "BottomAction"], ["Un resumen de lo elegido y un solo paso siguiente", "SummaryBar"], ["Ir de un lugar a otro de la app", "TabBar"], ["Acciones sobre una sola cosa", "Menu"]] },
	rules: [
		"<b>Aparece con lo primero elegido.</b> Y se va cuando no queda nada.",
		"<b>No lleva la cuenta.</b> Ni «Elegir todo»: van arriba, junto a la lista, donde se sabe cuántas hay.",
		"<b>En lugar de las pestañas.</b> Ocupa el sitio de la barra de pestañas mientras se elige: nunca van las dos.",
		"<b>Un verbo por acción.</b> «Exportar», no «Exportar seleccionados»: ya se ve qué está elegido.",
		"<b>Eliminar va al final.</b> Si no se puede deshacer, pregunta antes con <code>Dialog</code>."
	]
};
