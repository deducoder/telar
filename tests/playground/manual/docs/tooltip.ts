import type { Docs } from './types';

/** The page of Tooltip: a text that explains any control. The canvas draws only the name of an icon button; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Tooltip"],
			blocks: [
				{ type: 'text', text: "Un texto que aparece junto al control que lleva adentro, con una flecha que lo señala. Pasa el puntero, usa el tabulador o mantén el dedo sobre el botón." },
				{ type: 'try', id: "try-tooltip", piece: "Tooltip" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde se usa, junto a otras piezas. El control de adentro siempre es del producto." }]
		},
		{
			id: "on-a-button",
			level: 3,
			title: "On a button",
			blocks: [
				{ type: 'text', text: "Dice qué va a pasar, no repite lo que el botón ya dice." },
				{ type: 'demo', id: "on-a-button", piece: "Tooltip" },
			]
		},
		{
			id: "on-an-icon-button",
			level: 3,
			title: "On an icon button",
			blocks: [
				{ type: 'text', text: "Un <code>IconButton</code> ya muestra su nombre. Dentro de un <code>Tooltip</code> aparece solo este texto, y su nombre se sigue oyendo." },
				{ type: 'demo', id: "on-an-icon-button", piece: "Tooltip" },
			]
		},
		{
			id: "on-a-link",
			level: 3,
			title: "On a link",
			blocks: [
				{ type: 'text', text: "El enlace se queda en su renglón: el texto no mueve nada." },
				{ type: 'demo', id: "on-a-link", piece: "Tooltip" },
			]
		},
		{
			id: "when-it-shows",
			level: 2,
			title: "When it shows",
			blocks: [
				{ type: 'table', head: ["Con", "Aparece", "Se va"], rows: [
					["El puntero", "A los 500 ms de quedarse encima", "100 ms después de salir; puede pasar sobre el texto"],
					["El teclado", "Al recibir el foco", "Al perder el foco"],
					["El dedo", "Al mantenerlo 500 ms", "1.5 s después de soltar"],
					["Escape", "No aplica", "Al instante; no cierra la hoja ni el diálogo donde está"]
				] },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Cerrado y abierto, con un texto corto y con uno que usa más renglones." },
				{ type: 'state-table', id: "try-tooltip", piece: "Tooltip" }
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Decir algo más de un control que ya se entiende", "Tooltip"], ["El nombre de un botón que solo lleva un ícono", "IconButton, que ya lo muestra"], ["Decir por qué no se puede usar un botón a todo el ancho", "Button con disabledReason"], ["Ayuda para llenar un campo", "Field con help"], ["Avisar que algo pasó", "Toast"]] },
	rules: [
		"<b>Nada indispensable.</b> Quien usa un teléfono casi nunca lo ve: lo que se necesita para decidir va escrito en la página.",
		"<b>No repite el nombre.</b> Si dice lo mismo que el control, sobra.",
		"<b>Una frase corta.</b> Si no cabe en la pantalla usa más renglones, pero ya es mucho texto.",
		"<b>Solo texto.</b> Nunca un enlace ni un botón adentro.",
		"<b>También se oye.</b> Un lector de pantalla lo dice después del nombre del control.",
		"<b>Un solo control.</b> Si adentro hay varios, describe al primero, o a todos si son un grupo.",
		"<b>Con un toque, actúa.</b> En el teléfono un toque hace lo que hace el control; el texto sale solo al mantener el dedo."
	]
};
