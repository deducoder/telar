import type { Docs } from './types';

/** The page of Meter: how much there is of a total. The canvas draws it inside its board of feedback; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "meter",
			level: 2,
			title: "Meter",
			components: ["Meter"],
			blocks: [
				{ type: 'text', text: "Dice qué se mide (<code>label</code>), cuánto hay (<code>value</code>) de cuánto (<code>max</code>) y cómo se lee (<code>valueLabel</code>). Sube y baja: no avanza hacia un final." },
				{ type: 'demo', id: "meter", piece: "Meter", caption: "Llénalo y mira que no cambia de color." },
				{ type: 'rules', items: [
					"<b>La barra necesita su número.</b> El valor se lee completo, con su total: «32 de 50». La barra sola no dice cuánto.",
					"<b>Que se lea que está lleno.</b> Cuando se llena, dilo también con palabras: «50 de 50 · lleno»."
				] },
			]
		},
		{
			id: "several-together",
			level: 2,
			title: "Several together",
			blocks: [
				{ type: 'text', text: "Varios medidores de una misma cosa, como los límites de un plan, van dentro de un <code>t-meters</code>, que les da su espacio." },
				{ type: 'demo', id: "several-together", piece: "Meter" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Decir cuánto hay de un total que no termina", "Meter"], ["Decir cuánto falta para que algo termine", "Progress"], ["Mostrar cifras que no tienen un total", "Figures"]] },
	rules: [
		"<b>Lleno es un límite.</b> No un éxito: la barra conserva su color y nunca va en verde. Lo que cambia es su número, que sale más fuerte.",
		"<b>Di cómo tener más.</b> Si la persona necesita más espacio, dile qué puede hacer junto al medidor: quitar algo o cambiar de plan."
	]
};
