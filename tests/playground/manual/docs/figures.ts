import type { Docs } from './types';

/** The page of Figures: a few numbers with their names. The canvas does not draw them apart; here they have their own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Figures"],
			blocks: [
				{ type: 'text', text: "Cada cifra lleva su nombre arriba y su valor abajo (<code>items</code>). Hasta tres van en una línea; cuatro van de dos en dos hasta que caben en una. No hay que decir cuántas columnas: se acomodan por el ancho de su lugar." },
				{ type: 'try', id: "try-figures", piece: "Figures" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde van, junto a otras piezas. Cuántas son y cómo cambian se prueba arriba." }]
		},
		{
			id: "over-a-list",
			level: 3,
			title: "Over a list",
			blocks: [
				{ type: 'text', text: "Bajo el valor puede ir cómo cambió (<code>change</code>), en gris; abajo, la lista de donde salen." },
				{ type: 'demo', id: "over-a-list", piece: "Figures" },
			]
		},
		{
			id: "in-a-card",
			level: 3,
			title: "In a card",
			blocks: [
				{ type: 'text', text: "En una tarjeta, una cifra que no cabe junto a las otras baja completa a la línea de abajo." },
				{ type: 'demo', id: "in-a-card", piece: "Figures" },
			]
		},
		{
			id: "with-a-meter",
			level: 3,
			title: "With a meter",
			blocks: [
				{ type: 'text', text: "Lo que no tiene total va como cifra; lo que sí lo tiene, como <code>Meter</code>." },
				{ type: 'demo', id: "with-a-meter", piece: "Figures" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Las cifras no responden al toque: se ven igual siempre, sin cambio y con él." },
				{ type: 'state-table', id: "try-figures", piece: "Figures" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Mostrar de una a cuatro cifras", "Figures"], ["Mostrar más de cuatro, o datos que no son cifras", "Description list"]] },
	rules: [
		"<b>Cuatro como tope.</b> Pon hasta cuatro. Con más, ninguna destaca y se lee mejor una lista.",
		"<b>Que se sepa de qué son.</b> Si no hay un título que diga de qué son, dilo en <code>label</code>: lo oye quien usa un lector de pantalla.",
		"<b>Nunca se cortan.</b> Una cifra que no cabe junto a las otras baja completa a la línea de abajo. Nunca se corta ni se hace más chica.",
		"<b>El formato lo pones tú.</b> El valor (<code>value</code>) sale tal como lo escribes, con sus comas y su signo: Telar no le da formato.",
		"<b>Cifras, no frases.</b> El valor es corto: un número, un monto, un porcentaje. Una frase no cabe en un teléfono y se sale de su lugar.",
		"<b>El cambio se explica.</b> Dilo con palabras, como «12 más que ayer». Una flecha, un color o un «+12» solos no dicen contra qué se compara."
	]
};
