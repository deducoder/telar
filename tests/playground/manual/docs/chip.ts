import type { Docs } from './types';

/** The page of Chip and ChipGroup: a word that filters or that is removed, alone or with others. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Chip"],
			blocks: [
				{ type: 'text', text: "Es una cosa o la otra. Sin más opciones es un filtro que se enciende y se apaga; con <code>onremove</code> es algo que ya está puesto, y solo se toca su X." },
				{ type: 'try', id: "try-chip", piece: "Chip" },
			]
		},
		{
			id: "several-chips",
			level: 3,
			title: "Several chips",
			components: ["ChipGroup"],
			blocks: [
				{ type: 'text', text: "Con <code>ChipGroup</code> van juntos. Al quitar uno, los demás cierran el hueco y el foco pasa a la siguiente X." },
				{ type: 'try', id: "try-chip-group", piece: "ChipGroup" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Lo que hace en cada caso, junto a otras piezas." }]
		},
		{
			id: "filter-a-list",
			level: 3,
			title: "Filter a list",
			blocks: [
				{ type: 'text', text: "Se aplican al tocarlos y pueden ir varios a la vez. <code>count</code> dice cuántos hay antes de tocar." },
				{ type: 'demo', id: "filter-a-list", piece: "ChipGroup" },
			]
		},
		{
			id: "with-a-symbol",
			level: 3,
			title: "With a symbol",
			blocks: [
				{ type: 'text', text: "Al encenderlo, la palomita toma el lugar del símbolo: ni el texto ni lo de al lado se mueven." },
				{ type: 'demo', id: "with-a-symbol", piece: "Chip" },
			]
		},
		{
			id: "people",
			level: 3,
			title: "People",
			blocks: [
				{ type: 'text', text: "A quiénes ya elegiste, cada quien con su <code>Avatar</code>. El producto quita a la persona de su lista cuando llega <code>onremove</code>." },
				{ type: 'demo', id: "people", piece: "Chip" },
			]
		},
		{
			id: "small",
			level: 3,
			title: "Small, in one line",
			blocks: [
				{ type: 'text', text: "Con <code>scroll</code> la fila se desplaza de lado y llega a los bordes del margen: para muchos filtros en un teléfono." },
				{ type: 'demo', id: "small", piece: "ChipGroup" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "El que se quita solo responde en su X, que es lo único que se toca." },
				{ type: 'state-table', id: "try-chip", piece: "Chip" }
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Filtrar por una o varias cosas", "Chip"], ["Quitar algo que ya está puesto", "Chip con onremove"], ["Elegir una sola entre pocas", "OptionGroup"], ["Decir en qué estado está algo", "Badge"], ["Hacer una acción", "Button"]] },
	rules: [
		"<b>Filtra o se quita.</b> Nunca las dos: con la X al lado de algo que también se toca, el dedo se equivoca.",
		"<b>Los filtros se aplican al tocarlos.</b> Sin botón de «Aplicar».",
		"<b>No es una insignia.</b> Si solo informa, va <code>Badge</code>: lo que parece botón debe poder tocarse.",
		"<b>Una o dos palabras.</b> Lo largo se corta con «…»."
	]
};
