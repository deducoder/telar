import type { Docs } from './types';

/** The page of Figures: a few numbers with their names. The canvas draws them only inside the overview card; here they have their own page. */
export const docs: Docs = {
	sections: [
		{
			id: "figures",
			level: 2,
			title: "Figures",
			components: ["Figures"],
			blocks: [
				{ type: 'text', text: "Cada cifra lleva su nombre arriba y su valor abajo (<code>items</code>). Hasta tres van en una línea; cuatro van de dos en dos hasta que caben en una. No hay que decir cuántas columnas: se acomodan por el ancho de su lugar." },
				{ type: 'demo', id: "figures", piece: "Figures", caption: "Cambia cuántas son, alarga sus valores o muestra cómo cambiaron." },
				{ type: 'rules', items: [
					"<b>Cuatro como tope.</b> Pon hasta cuatro. Con más, ninguna destaca y se lee mejor una lista.",
					"<b>Que se sepa de qué son.</b> Si no hay un título que diga de qué son, dilo en <code>label</code>: lo oye quien usa un lector de pantalla."
				] },
			]
		},
		{
			id: "long-values",
			level: 2,
			title: "Long values",
			blocks: [
				{ type: 'text', text: "Una cifra que no cabe junto a las otras baja completa a la línea de abajo. Nunca se corta ni se hace más chica." },
				{ type: 'demo', id: "long-values", piece: "Figures" },
				{ type: 'rules', items: [
					"<b>El formato lo pones tú.</b> El valor (<code>value</code>) sale tal como lo escribes, con sus comas y su signo: Telar no le da formato.",
					"<b>Cifras, no frases.</b> El valor es corto: un número, un monto, un porcentaje. Una frase no cabe en un teléfono y se sale de su lugar."
				] },
			]
		},
		{
			id: "change",
			level: 2,
			title: "Change",
			blocks: [
				{ type: 'text', text: "Bajo el valor puede ir cómo cambió (<code>change</code>), en gris." },
				{ type: 'demo', id: "change", piece: "Figures" },
				{ type: 'rules', items: [
					"<b>El cambio se explica.</b> Dilo con palabras, como «12 más que ayer». Una flecha, un color o un «+12» solos no dicen contra qué se compara."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Mostrar de una a cuatro cifras", "Figures"], ["Mostrar más de cuatro, o datos que no son cifras", "Description list"]] }
};
