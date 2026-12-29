import type { Docs } from './types';

/** The page of Slider: a value, or a range, that is chosen by where it is and not by its exact number. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Slider"],
			blocks: [
				{ type: 'text', text: "El producto elige cómo salta y qué enseña. Se mueve con el dedo, el ratón o las flechas del teclado." },
				{ type: 'try', id: "try-slider", piece: "Slider" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Lo que hace en cada caso, junto a otras piezas." }]
		},
		{
			id: "a-list-with-names",
			level: 3,
			title: "A list with names",
			blocks: [
				{ type: 'text', text: "Con <code>values</code> pasa solo por los que existen, a la misma distancia aunque los números no lo estén. El producto recibe el valor y la persona lee su nombre." },
				{ type: 'demo', id: "a-list-with-names", piece: "Slider" },
			]
		},
		{
			id: "filter-by-price",
			level: 3,
			title: "Filter by price",
			blocks: [
				{ type: 'text', text: "Con <code>range</code> los dos círculos nunca se cruzan, y <code>minGap</code> los mantiene separados. La lista cambia mientras se mueven." },
				{ type: 'demo', id: "filter-by-price", piece: "Slider" },
			]
		},
		{
			id: "little-by-little",
			level: 3,
			title: "Little by little",
			blocks: [
				{ type: 'text', text: "Los botones avanzan un salto y siguen al mantenerlos. <code>onchange</code> avisa al soltar, para guardar una sola vez." },
				{ type: 'demo', id: "little-by-little", piece: "Slider" },
			]
		},
		{
			id: "more-and-less",
			level: 3,
			title: "More and less",
			blocks: [
				{ type: 'text', text: "Con <code>origin</code> el color sale de un valor y no del inicio." },
				{ type: 'demo', id: "more-and-less", piece: "Slider" },
			]
		},
		{
			id: "small",
			level: 3,
			title: "Small",
			blocks: [
				{ type: 'text', text: "Para lugares apretados: el dedo sigue teniendo 44, también en sus botones." },
				{ type: 'demo', id: "small", piece: "Slider" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Al presionarlo el círculo crece, y con el teclado lleva el anillo del foco." },
				{ type: 'state-table', id: "try-slider", piece: "Slider" }
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Elegir un valor por sentido, sin importar el número exacto", "Slider"], ["Elegir así un inicio y un fin", "Slider con range"], ["Ajustar una cantidad chica de uno en uno", "Stepper"], ["Pedir un inicio y un fin exactos", "RangeField"], ["Escribir un solo número", "Field"], ["Elegir una sola entre pocas", "OptionGroup"], ["Enseñar cuánto va, sin moverlo", "Meter"]] },
	rules: [
		"<b>Para valores que se eligen por sentido.</b> Si el número exacto importa, va <code>Stepper</code> o <code>Field</code>.",
		"<b>El valor siempre a la vista.</b> Junto al nombre; sobre el círculo solo cuando no hay nombre arriba.",
		"<b>Uno o dos círculos.</b> Con tres nadie entiende cuál mueve qué.",
		"<b>Una lista, no una escala rara.</b> 1, 5, 10, 50 y 100 se entiende; una escala que crece sola, no."
	]
};
