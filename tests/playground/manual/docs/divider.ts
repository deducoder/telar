import type { Docs } from './types';

/** The page of Divider: the line between two groups. The canvas does not draw it apart; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Divider"],
			blocks: [
				{ type: 'text', text: "Una línea entre dos grupos, a todo lo ancho de donde está. No tiene nada que elegir ni trae margen: el espacio lo pone lo que la contiene." },
				{ type: 'try', id: "try-divider", piece: "Divider" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde se usa, junto a otras piezas." }]
		},
		{
			id: "in-a-card",
			level: 3,
			title: "In a card",
			blocks: [
				{ type: 'text', text: "Entre dos grupos de datos de una tarjeta, cuando el espacio solo no dice dónde termina uno." },
				{ type: 'demo', id: "in-a-card", piece: "Divider" },
			]
		},
		{
			id: "in-a-form",
			level: 3,
			title: "In a form",
			blocks: [
				{ type: 'text', text: "Separa lo que describe algo de lo que solo sirve para avisar." },
				{ type: 'demo', id: "in-a-form", piece: "Divider" },
			]
		},
		{
			id: "between-parts",
			level: 3,
			title: "Between parts",
			blocks: [
				{ type: 'text', text: "Entre partes de una página que no llevan título, con más espacio a los lados que dentro de cada parte." },
				{ type: 'demo', id: "between-parts", piece: "Divider" },
			]
		},
		{
			id: "in-a-menu",
			level: 3,
			title: "In a menu",
			blocks: [
				{ type: 'text', text: "<code>Menu</code> la pone sola, antes de la opción que lleva <code>separated</code>." },
				{ type: 'demo', id: "in-a-menu", piece: "Divider", drawn: 260 },
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Separar dos grupos que el espacio solo no distingue", "Divider"], ["Separar lo que ya se distingue por el espacio", "Solo espacio"], ["Separar partes y decir qué es cada una", "Section head"], ["Juntar lo que va junto", "Card"], ["Separar una opción de un menú", "Menu con separated"]] },
	rules: [
		"<b>Primero, el espacio.</b> Si al dejar más aire ya se ve que son dos grupos, no pongas línea.",
		"<b>No es adorno.</b> Va entre dos grupos: ni bajo un título, ni al principio o al final, ni alrededor de algo.",
		"<b>Entre grupos, no entre cada cosa.</b> Las filas y las listas ya traen su separación.",
		"<b>El espacio es de quien la contiene.</b> No trae margen: pon el mismo arriba y abajo.",
		"<b>Se oye.</b> Un lector de pantalla la dice como separador, así que no la pongas donde no separa nada."
	]
};
