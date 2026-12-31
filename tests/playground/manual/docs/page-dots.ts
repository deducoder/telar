import type { Docs } from './types';

/** The page of PageDots: the position dots under a row that slides one card at a time. The canvas drew them among the photo cards, which left in v0.16.0; here they have their own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["PageDots"],
			blocks: [
				{ type: 'text', text: "Solo en una fila que se desliza de una en una a todo el ancho: una fila así no deja ver cuántas hay ni en cuál se está. La fila es del producto; Telar pone los puntos." },
				{ type: 'try', id: "try-page-dots", piece: "PageDots" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Filas de varias pantallas, junto a otras piezas. Desliza cada una." }]
		},
		{
			id: "cards-with-an-action",
			level: 3,
			title: "Cards with an action",
			blocks: [
				{ type: 'text', text: "Cada tarjeta con su botón; los puntos van debajo, centrados." },
				{ type: 'demo', id: "cards-with-an-action", piece: "PageDots" },
			]
		},
		{
			id: "photos-of-one-thing",
			level: 3,
			title: "Photos of one thing",
			blocks: [
				{ type: 'text', text: "Varias fotos de lo mismo, una a la vez." },
				{ type: 'demo', id: "photos-of-one-thing", piece: "PageDots" },
			]
		},
		{
			id: "figures-by-day",
			level: 3,
			title: "Figures by day",
			blocks: [
				{ type: 'text', text: "Las cifras de cada día, en su propia tarjeta." },
				{ type: 'demo', id: "figures-by-day", piece: "PageDots" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Con varias tarjetas hay un punto por cada una; con una sola no hay puntos. Los puntos no responden al toque." },
				{ type: 'state-table', id: "try-page-dots", piece: "PageDots" },
			]
		},
		{
			id: "first-and-last",
			level: 2,
			title: "First and last",
			blocks: [
				{ type: 'text', text: "El punto largo sigue a la tarjeta en pantalla." },
				{ type: 'states', id: "position-dots-states", piece: "PageDots", states: [
					{ id: "position-dots-first", name: "Primera", text: "En la primera tarjeta, el punto largo es el primero." },
					{ id: "position-dots-last", name: "Última", text: "En la última tarjeta, el punto largo es el último." },
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Saber en cuál se está de una fila que se desliza de una en una", "PageDots"], ["Una fila donde asoma la siguiente", "Sin puntos"]] },
	rules: [
		"<b>El punto actual cambia de forma.</b> Nunca el punto actual del mismo tamaño, solo más oscuro: depende solo del color y casi no se nota el movimiento.",
		"<b>Se mueve quien la desliza.</b> Ninguna fila avanza sola.",
		"<b>El punto largo es el actual.</b> Debajo, centrados, van los puntos (PageDots): uno por tarjeta, y el de la tarjeta en pantalla es más largo y del color del texto.",
		"<b>Se cambia deslizando.</b> Los puntos siguen a la fila solos; no son botones.",
		"<b>Solo donde hacen falta.</b> Con una sola tarjeta no hay puntos, y una fila donde asoma la siguiente no los lleva."
	]
};
