import type { Docs } from './types';

/** The page of Meter: how much there is of a total. The canvas draws it inside its board of feedback; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Meter"],
			blocks: [
				{ type: 'text', text: "Dice qué se mide (<code>label</code>), cuánto hay (<code>value</code>) de cuánto (<code>max</code>) y cómo se lee (<code>valueLabel</code>). Sube y baja: no avanza hacia un final." },
				{ type: 'try', id: "try-meter", piece: "Meter" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde va, junto a otras piezas." }]
		},
		{
			id: "with-buttons",
			level: 3,
			title: "With buttons",
			blocks: [
				{ type: 'text', text: "Llénalo y mira que no cambia de color." },
				{ type: 'demo', id: "meter", piece: "Meter" },
			]
		},
		{
			id: "several-together",
			level: 3,
			title: "Several together",
			blocks: [
				{ type: 'text', text: "Varios medidores de una misma cosa, como los límites de un plan, van dentro de un <code>t-meters</code>, que les da su espacio." },
				{ type: 'demo', id: "several-together", piece: "Meter" },
			]
		},
		{
			id: "in-a-card",
			level: 3,
			title: "In a card",
			blocks: [
				{ type: 'text', text: "Junto a un medidor lleno va lo que la persona puede hacer." },
				{ type: 'demo', id: "in-a-card", piece: "Meter" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Vacío, a la mitad y lleno. El medidor no responde al toque, y lleno conserva su color." },
				{ type: 'state-table', id: "try-meter", piece: "Meter" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Decir cuánto hay de un total que no termina", "Meter"], ["Decir cuánto falta para que algo termine", "Progress"], ["Mostrar cifras que no tienen un total", "Figures"]] },
	rules: [
		"<b>Lleno es un límite.</b> No un éxito: la barra conserva su color y nunca va en verde. Lo que cambia es su número, que sale más fuerte.",
		"<b>Di cómo tener más.</b> Si la persona necesita más espacio, dile qué puede hacer junto al medidor: quitar algo o cambiar de plan.",
		"<b>La barra necesita su número.</b> El valor se lee completo, con su total: «32 de 50». La barra sola no dice cuánto.",
		"<b>Que se lea que está lleno.</b> Cuando se llena, dilo también con palabras: «50 de 50 · lleno»."
	]
};
